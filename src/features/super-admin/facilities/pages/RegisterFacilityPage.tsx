import { useState } from "react";
import { ArrowLeft, ArrowRight, CirclePlay } from "lucide-react";
import {
  Alert,
  Button,
  Card,
  LoadingState,
  PageHeader,
  Stepper,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { getModulesOutsidePlan, usePlans } from "@/features/plans";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { hasErrors } from "@/lib/validation";
import { facilitiesApi } from "../api/facilitiesApi";
import { FacilityConfigFields } from "../components/FacilityConfigFields";
import { AdminStep } from "../components/registration/AdminStep";
import { DetailsStep } from "../components/registration/DetailsStep";
import { PlanStep } from "../components/registration/PlanStep";
import { RegistrationComplete } from "../components/registration/RegistrationComplete";
import { ReviewStep } from "../components/registration/ReviewStep";
import type {
  PlanValues,
  RegistrationForm,
  RegistrationResult,
} from "../types";
import {
  EMPTY_REGISTRATION_FORM,
  REGISTRATION_STEPS,
  STEP,
  validateStep,
} from "../utils/registrationForm";

/**
 * Register a facility in 5 steps:
 *   Details -> Administrator -> Plan -> Configuration -> Review
 * The plan comes first because it decides which modules can be chosen.
 * Each step is checked before moving on. Nothing is saved until the last step.
 */
export function RegisterFacilityPage() {
  const { t } = useTranslation();
  const {
    plans,
    getPlan,
    isLoading: plansLoading,
    error: plansError,
  } = usePlans();
  const [form, setForm] = useState<RegistrationForm>(EMPTY_REGISTRATION_FORM);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [saveError, setSaveError] = useState("");
  const [savingMode, setSavingMode] = useState<"pending" | "active" | null>(
    null,
  );
  const [result, setResult] = useState<RegistrationResult | null>(null);

  const isLastStep = step === REGISTRATION_STEPS.length - 1;

  /** Saves one part of the form. If errors are showing, re-check as the user fixes them. */
  function updateForm(changes: Partial<RegistrationForm>) {
    const nextForm = { ...form, ...changes };
    setForm(nextForm);
    if (hasErrors(errors)) {
      setErrors(validateStep(step, nextForm, t));
    }
  }

  /** A new plan also drops the chosen modules that plan doesn't include. */
  function changePlan(plan: PlanValues) {
    const newPlan = getPlan(plan.plan);
    const outside = newPlan
      ? getModulesOutsidePlan(form.configuration.modules, newPlan)
      : [];
    updateForm({
      plan,
      configuration: {
        ...form.configuration,
        modules: form.configuration.modules.filter(
          (module) => !outside.includes(module),
        ),
      },
    });
  }

  function goToStep(nextStep: number) {
    setErrors({});
    setSaveError("");
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goNext() {
    const stepErrors = validateStep(step, form, t);
    setErrors(stepErrors);
    if (!hasErrors(stepErrors)) {
      goToStep(step + 1);
    }
  }

  async function save(activate: boolean) {
    setSavingMode(activate ? "active" : "pending");
    setSaveError("");
    try {
      setResult(await facilitiesApi.registerFacility(form, activate));
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setSavingMode(null);
    }
  }

  function startOver() {
    setForm(EMPTY_REGISTRATION_FORM);
    setResult(null);
    goToStep(0);
  }

  const backLink = { to: ROUTES.facilities, label: t("nav.allFacilities") };
  const stepKey = REGISTRATION_STEPS[step];
  const stepNames = REGISTRATION_STEPS.map((key) =>
    t(`facilities.wizard.step.${key}`),
  );

  if (result) {
    return (
      <>
        <title>{`${t("facilities.wizard.donePageTitle")} | MediFlow`}</title>
        <PageHeader title={t("facilities.wizard.title")} backLink={backLink} />
        <RegistrationComplete result={result} onRegisterAnother={startOver} />
      </>
    );
  }

  return (
    <>
      <title>{`${t("facilities.wizard.pageTitle")} | MediFlow`}</title>
      <PageHeader
        title={t("facilities.wizard.title")}
        description={t("facilities.wizard.description")}
        backLink={backLink}
      />

      <div className="mx-auto max-w-4xl space-y-6">
        <Stepper steps={stepNames} currentStep={step} />

        <Card
          title={`${step + 1}. ${stepNames[step]}`}
          description={t(`facilities.wizard.hint.${stepKey}`)}
        >
          {/* `key` replays the fade-in animation on every step */}
          <div key={step} className="motion-safe:animate-fade-in">
            {step === STEP.details && (
              <DetailsStep
                values={form.details}
                errors={errors}
                onChange={(details) => updateForm({ details })}
              />
            )}
            {step === STEP.admin && (
              <AdminStep
                values={form.admin}
                errors={errors}
                onChange={(admin) => updateForm({ admin })}
              />
            )}
            {step === STEP.plan && (
              <>
                {plansLoading && (
                  <LoadingState label={t("facilities.wizard.loadingPlans")} />
                )}
                {plansError && <Alert variant="error">{plansError}</Alert>}
                <PlanStep
                  values={form.plan}
                  errors={errors}
                  onChange={changePlan}
                  plans={plans}
                />
              </>
            )}
            {step === STEP.configuration && (
              <FacilityConfigFields
                values={form.configuration}
                errors={errors}
                onChange={(configuration) => updateForm({ configuration })}
                plan={getPlan(form.plan.plan)}
              />
            )}
            {step === STEP.review && (
              <ReviewStep
                form={form}
                plan={getPlan(form.plan.plan)}
                onEdit={goToStep}
              />
            )}
          </div>

          {saveError && (
            <div className="mt-6">
              <Alert variant="error">{saveError}</Alert>
            </div>
          )}

          {/* Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <Button
              variant="ghost"
              onClick={() => goToStep(step - 1)}
              disabled={step === 0 || savingMode !== null}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {t("facilities.wizard.back")}
            </Button>

            {isLastStep ? (
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  onClick={() => save(false)}
                  isLoading={savingMode === "pending"}
                  disabled={savingMode !== null}
                >
                  {t("facilities.wizard.saveAsPending")}
                </Button>
                <Button
                  onClick={() => save(true)}
                  isLoading={savingMode === "active"}
                  disabled={savingMode !== null}
                >
                  <CirclePlay className="size-4" aria-hidden="true" />
                  {t("facilities.wizard.registerAndActivate")}
                </Button>
              </div>
            ) : (
              <Button onClick={goNext}>
                {t("facilities.wizard.continue")}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
