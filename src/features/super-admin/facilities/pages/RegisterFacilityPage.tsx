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

const STEP_DESCRIPTIONS = [
  "The facility's official name, registration and contact details.",
  "The person who will run this facility on MediFlow.",
  "How the facility pays and where MediFlow runs.",
  "Which modules and departments the facility will use.",
  "Check everything, then save.",
];

/**
 * Register a facility in 5 steps:
 *   Details -> Administrator -> Plan -> Configuration -> Review
 * The plan comes first because it decides which modules can be chosen.
 * Each step is checked before moving on. Nothing is saved until the last step.
 */
export function RegisterFacilityPage() {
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
      setErrors(validateStep(step, nextForm));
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
    const stepErrors = validateStep(step, form);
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

  const backLink = { to: ROUTES.facilities, label: "All facilities" };

  if (result) {
    return (
      <>
        <title>Facility registered | MediFlow</title>
        <PageHeader title="Register a facility" backLink={backLink} />
        <RegistrationComplete result={result} onRegisterAnother={startOver} />
      </>
    );
  }

  return (
    <>
      <title>Register facility | MediFlow</title>
      <PageHeader
        title="Register a facility"
        description="Add a hospital or clinic to MediFlow and hand it over to its administrator."
        backLink={backLink}
      />

      <div className="mx-auto max-w-4xl space-y-6">
        <Stepper steps={REGISTRATION_STEPS} currentStep={step} />

        <Card
          title={`${step + 1}. ${REGISTRATION_STEPS[step]}`}
          description={STEP_DESCRIPTIONS[step]}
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
                {plansLoading && <LoadingState label="Loading plans…" />}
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
              Back
            </Button>

            {isLastStep ? (
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  onClick={() => save(false)}
                  isLoading={savingMode === "pending"}
                  disabled={savingMode !== null}
                >
                  Save as pending
                </Button>
                <Button
                  onClick={() => save(true)}
                  isLoading={savingMode === "active"}
                  disabled={savingMode !== null}
                >
                  <CirclePlay className="size-4" aria-hidden="true" />
                  Register and activate
                </Button>
              </div>
            ) : (
              <Button onClick={goNext}>
                Continue
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
