import type { ReactNode } from "react";
import { Banknote, Building2, ShieldPlus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  ChoiceCard,
  FilterTabs,
  RadioButtons,
  Select,
  TextArea,
  TextField,
} from "@/components/ui";
import { useTranslation } from "@/i18n";
import {
  ALLERGY_STATUSES,
  ID_TYPES,
  MARITAL_STATUSES,
  PAYER_CATEGORIES,
  RELATIONSHIPS,
  SEXES,
  TITLES,
} from "../constants";
import { isMinor, MAX_AGE_YEARS, NAME_MAX_LENGTH } from "../registrationRules";
import type { PayerCategory } from "../types";
import { getTodayText, yearsAgoText } from "../utils/age";
import {
  getSectionElementId,
  PATIENT_FORM_SECTIONS,
  toPatientInput,
} from "../utils/patientForm";
import type {
  PatientFormErrors,
  PatientFormSectionKey,
  PatientFormValues,
} from "../utils/patientForm";

interface PatientFormFieldsProps {
  values: PatientFormValues;
  errors: PatientFormErrors;
  onChange: (changes: Partial<PatientFormValues>) => void;
}

const PAYER_ICONS: Record<PayerCategory, LucideIcon> = {
  cash: Banknote,
  insurance: ShieldPlus,
  corporate: Building2,
};

/** One numbered part of the form, e.g. "4  Next of kin". */
function FormSection({
  sectionKey,
  isRequiredNow,
  children,
}: {
  sectionKey: PatientFormSectionKey;
  /** Overrides the usual "Optional", e.g. next of kin for a child. */
  isRequiredNow?: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const index = PATIENT_FORM_SECTIONS.findIndex(
    (section) => section.key === sectionKey,
  );
  const isRequired = isRequiredNow ?? PATIENT_FORM_SECTIONS[index].isRequired;
  const id = getSectionElementId(sectionKey);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-24 rounded-xl border border-line bg-surface shadow-sm"
    >
      <header className="flex items-start gap-3 border-b border-line px-5 py-4">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary tabular-nums">
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="text-base font-semibold text-fg">
            {t(`patients.section.${sectionKey}`)}
          </h2>
          <p className="mt-0.5 text-sm text-fg-muted">
            {t(`patients.section.${sectionKey}Hint`)}
          </p>
        </div>
        <span
          className={
            isRequired
              ? "text-xs font-medium text-primary"
              : "text-xs text-fg-subtle"
          }
        >
          {isRequired ? t("patients.required") : t("patients.optional")}
        </span>
      </header>
      <div className="grid grid-cols-1 gap-x-4 gap-y-5 p-5 sm:grid-cols-12">
        {children}
      </div>
    </section>
  );
}

/**
 * Every field of a patient, in the order a registration clerk asks for them.
 * Used by "Register patient" and "Edit demographics".
 * The rules behind the fields are in ../registrationRules.ts.
 */
export function PatientFormFields({
  values,
  errors,
  onChange,
}: PatientFormFieldsProps) {
  const { t } = useTranslation();
  const hasPayer = values.payerCategory !== "cash";
  // Only read when hasPayer: insurance or corporate.
  const payerCategory = values.payerCategory as "insurance" | "corporate";
  // BR-REG-08: a child needs a parent or guardian.
  const needsGuardian = isMinor(toPatientInput(values).dateOfBirth);

  /** The props every text field shares: id, value, change and error. */
  function fieldProps(field: keyof PatientFormValues) {
    return {
      id: field,
      value: String(values[field]),
      error: errors[field],
      onChange: (event: { target: { value: string } }) =>
        onChange({ [field]: event.target.value }),
    };
  }

  return (
    <div className="space-y-6">
      {/* 1. Identity: BR-REG-02 to 05 */}
      <FormSection sectionKey="identity">
        <Select
          {...fieldProps("title")}
          label={t("patients.field.title")}
          options={[
            { value: "", label: "—" },
            ...TITLES.map((title) => ({
              value: title,
              label: t(`patients.title.${title}`),
            })),
          ]}
          className="sm:col-span-2"
        />
        <TextField
          {...fieldProps("firstName")}
          label={t("patients.field.firstName")}
          isRequired
          maxLength={NAME_MAX_LENGTH}
          autoComplete="off"
          className="sm:col-span-4"
        />
        <TextField
          {...fieldProps("middleName")}
          label={t("patients.field.middleName")}
          maxLength={NAME_MAX_LENGTH}
          autoComplete="off"
          className="sm:col-span-3"
        />
        <TextField
          {...fieldProps("lastName")}
          label={t("patients.field.lastName")}
          isRequired
          maxLength={NAME_MAX_LENGTH}
          autoComplete="off"
          className="sm:col-span-3"
        />

        <RadioButtons
          id="sex"
          label={t("patients.field.sex")}
          isRequired
          options={SEXES.map((sex) => ({
            value: sex,
            label: t(`patients.sex.${sex}`),
          }))}
          value={values.sex}
          onChange={(sex) => onChange({ sex })}
          error={errors.sex}
          className="sm:col-span-4"
        />

        <div className="sm:col-span-5">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={values.birthMode === "date" ? "dateOfBirth" : "ageYears"}
              className="text-sm font-medium text-fg"
            >
              {values.birthMode === "date"
                ? t("patients.field.dateOfBirth")
                : t("patients.field.estimatedAge")}
              <span className="ml-0.5 text-danger" aria-hidden="true">
                *
              </span>
            </label>
            <FilterTabs
              label={t("patients.birthMode.label")}
              value={values.birthMode}
              onChange={(birthMode) => onChange({ birthMode })}
              tabs={[
                { value: "date", label: t("patients.birthMode.date") },
                { value: "age", label: t("patients.birthMode.age") },
              ]}
            />
          </div>
          {values.birthMode === "date" ? (
            <TextField
              {...fieldProps("dateOfBirth")}
              label={t("patients.field.dateOfBirth")}
              hideLabel
              type="date"
              min={yearsAgoText(MAX_AGE_YEARS)}
              max={getTodayText()}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <TextField
                {...fieldProps("ageYears")}
                label={t("patients.field.ageYears")}
                hideLabel
                type="number"
                inputMode="numeric"
                min={0}
                max={MAX_AGE_YEARS}
                placeholder={t("patients.field.ageYears")}
              />
              <TextField
                {...fieldProps("ageMonths")}
                label={t("patients.field.ageMonths")}
                hideLabel
                type="number"
                inputMode="numeric"
                min={0}
                max={11}
                placeholder={t("patients.field.ageMonths")}
              />
              <p className="col-span-2 text-xs text-fg-muted">
                {t("patients.field.ageHint")}
              </p>
            </div>
          )}
        </div>

        <Select
          {...fieldProps("maritalStatus")}
          label={t("patients.field.maritalStatus")}
          options={[
            { value: "", label: "—" },
            ...MARITAL_STATUSES.map((status) => ({
              value: status,
              label: t(`patients.marital.${status}`),
            })),
          ]}
          className="sm:col-span-3"
        />
      </FormSection>

      {/* 2. Identification: BR-REG-07 */}
      <FormSection sectionKey="identification">
        <Select
          {...fieldProps("idType")}
          label={t("patients.field.idType")}
          options={[
            { value: "", label: t("patients.idType.none") },
            ...ID_TYPES.map((type) => ({
              value: type,
              label: t(`patients.idType.${type}`),
            })),
          ]}
          className="sm:col-span-5"
        />
        <TextField
          {...fieldProps("idNumber")}
          label={t("patients.field.idNumber")}
          isRequired={values.idType !== ""}
          disabled={values.idType === "" && values.idNumber === ""}
          autoComplete="off"
          className="sm:col-span-7"
        />
        <TextField
          {...fieldProps("nationality")}
          label={t("patients.field.nationality")}
          placeholder={t("patients.field.nationalityPlaceholder")}
          className="sm:col-span-6"
        />
        <TextField
          {...fieldProps("occupation")}
          label={t("patients.field.occupation")}
          className="sm:col-span-6"
        />
      </FormSection>

      {/* 3. Contact and address: BR-REG-06 */}
      <FormSection sectionKey="contact">
        <TextField
          {...fieldProps("phone")}
          label={t("patients.field.phone")}
          type="tel"
          inputMode="tel"
          placeholder="0700 100 200"
          className="sm:col-span-4"
        />
        <TextField
          {...fieldProps("alternativePhone")}
          label={t("patients.field.alternativePhone")}
          type="tel"
          inputMode="tel"
          className="sm:col-span-4"
        />
        <TextField
          {...fieldProps("email")}
          label={t("patients.field.email")}
          type="email"
          className="sm:col-span-4"
        />
        <TextField
          {...fieldProps("village")}
          label={t("patients.field.village")}
          placeholder={t("patients.field.villagePlaceholder")}
          className="sm:col-span-6"
        />
        <TextField
          {...fieldProps("town")}
          label={t("patients.field.town")}
          className="sm:col-span-6"
        />
        <TextField
          {...fieldProps("district")}
          label={t("patients.field.district")}
          className="sm:col-span-6"
        />
        <TextField
          {...fieldProps("country")}
          label={t("patients.field.country")}
          className="sm:col-span-6"
        />
      </FormSection>

      {/* 4. Next of kin / guardian: BR-REG-08, 09 */}
      <FormSection
        sectionKey="nextOfKin"
        isRequiredNow={needsGuardian || undefined}
      >
        {needsGuardian && (
          <p className="rounded-lg bg-info-soft px-3 py-2 text-sm text-fg sm:col-span-12">
            {t("patients.guardianNotice")}
          </p>
        )}
        <TextField
          {...fieldProps("kinName")}
          label={t("patients.field.kinName")}
          isRequired={needsGuardian}
          maxLength={NAME_MAX_LENGTH}
          className="sm:col-span-5"
        />
        <Select
          {...fieldProps("kinRelationship")}
          label={t("patients.field.kinRelationship")}
          isRequired={needsGuardian}
          placeholder={t("patients.choose")}
          options={RELATIONSHIPS.map((relationship) => ({
            value: relationship,
            label: t(`patients.relationship.${relationship}`),
          }))}
          className="sm:col-span-3"
        />
        <TextField
          {...fieldProps("kinPhone")}
          label={t("patients.field.kinPhone")}
          isRequired={needsGuardian}
          type="tel"
          inputMode="tel"
          className="sm:col-span-4"
        />
      </FormSection>

      {/* 5. Payer: BR-REG-10 */}
      <FormSection sectionKey="payer">
        <div
          role="radiogroup"
          aria-label={t("patients.section.payer")}
          className="grid gap-3 sm:col-span-12 sm:grid-cols-3"
        >
          {PAYER_CATEGORIES.map((category) => (
            <ChoiceCard
              key={category}
              type="radio"
              name="payerCategory"
              title={t(`patients.payer.${category}`)}
              description={t(`patients.payer.${category}Hint`)}
              icon={PAYER_ICONS[category]}
              checked={values.payerCategory === category}
              onChange={() => onChange({ payerCategory: category })}
            />
          ))}
        </div>
        {hasPayer && (
          <>
            <TextField
              {...fieldProps("payerName")}
              label={t(`patients.field.payerName.${payerCategory}`)}
              placeholder={t(
                `patients.field.payerPlaceholder.${payerCategory}`,
              )}
              isRequired
              className="motion-safe:animate-fade-in sm:col-span-7"
            />
            <TextField
              {...fieldProps("memberNumber")}
              label={
                payerCategory === "insurance"
                  ? t("patients.field.memberNumber")
                  : t("patients.field.employeeNumber")
              }
              isRequired={payerCategory === "insurance"}
              className="motion-safe:animate-fade-in sm:col-span-5"
            />
          </>
        )}
      </FormSection>

      {/* 6. Allergies: BR-REG-11 */}
      <FormSection sectionKey="allergies">
        <RadioButtons
          id="allergyStatus"
          label={t("patients.field.allergyStatus")}
          options={ALLERGY_STATUSES.map((status) => ({
            value: status,
            label: t(`patients.allergyStatus.${status}`),
          }))}
          value={values.allergyStatus}
          onChange={(allergyStatus) => onChange({ allergyStatus })}
          className="sm:col-span-12"
        />
        {values.allergyStatus === "known" && (
          <TextArea
            {...fieldProps("allergies")}
            label={t("patients.field.allergies")}
            isRequired
            placeholder={t("patients.field.allergiesPlaceholder")}
            rows={2}
            className="motion-safe:animate-fade-in sm:col-span-12"
          />
        )}
      </FormSection>
    </div>
  );
}
