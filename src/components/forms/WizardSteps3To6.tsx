"use client";

import React from "react";
import type { UseFormReturn } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Q2_5_PROJECT_STAGE_OPTIONS,
  Q2_6_DIFFICULTIES_OPTIONS,
  Q3_2_OPPORTUNITIES_OPTIONS,
  Q3_3_OBSTACLES_OPTIONS,
  Q4_3_MISSIONS_OPTIONS,
  Q5_1_WILLINGNESS_OPTIONS,
  Q5_2_CONTRIBUTION_AREAS_OPTIONS,
  Q5_3_FUNDRAISING_OPTIONS,
  Q5_5_WEEKLY_TIME_OPTIONS,
  Q5_6_ROLES_OPTIONS,
  QUESTION_LABELS,
} from "@/lib/form-options";
import type {
  LegacyFullApplicationFormValues,
  LegacyFullApplicationInput,
} from "@/lib/validation";
import {
  CheckboxGroupField,
  FieldWrapper,
  RadioGroupField,
} from "@/components/forms/FormFieldHelpers";
import { Collapsible } from "@/components/ui/Collapsible";

interface StepProps {
  form: UseFormReturn<
    LegacyFullApplicationFormValues,
    unknown,
    LegacyFullApplicationInput
  >;
}

export function Step3Experience({ form }: StepProps) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;
  const s2 = watch("section2");
  const s2Errors = errors.section2;

  return (
    <div className="space-y-6">
      <Collapsible
        label="À savoir sur cette étape"
        mobileOnly={false}
        triggerClassName="px-4 py-2 text-xs font-medium text-[#6B6577]"
      >
        <p className="mt-2 rounded-[12px] border border-[#E5DFF0] bg-[#F6F4FA] px-4 py-3 text-sm text-[#6B6577]">
          Section facultative : répondez aux questions utiles ou passez à
          l&apos;étape suivante.
        </p>
      </Collapsible>

      <RadioGroupField
        name="q2_1"
        label={QUESTION_LABELS.q2_1}
        options={["Oui", "Non"]}
        value={s2?.q2_1 ?? ""}
        onChange={(val) =>
          setValue("section2.q2_1", val as "Oui" | "Non", { shouldValidate: true })
        }
        error={s2Errors?.q2_1?.message}
      />

      {s2?.q2_1 === "Oui" && (
        <div className="space-y-6 rounded-[14px] border border-[#E5DFF0] bg-[#FBF9FE] p-4 sm:p-6">
          <FieldWrapper
            id="q2_2"
            label={QUESTION_LABELS.q2_2}
            charCount={{ current: (s2.q2_2 ?? "").length, max: 1000 }}
            error={s2Errors?.q2_2?.message}
          >
            <Textarea id="q2_2" {...register("section2.q2_2")} maxLength={1000} />
          </FieldWrapper>

          <FieldWrapper
            id="q2_3"
            label={QUESTION_LABELS.q2_3}
            charCount={{ current: (s2.q2_3 ?? "").length, max: 1000 }}
            error={s2Errors?.q2_3?.message}
          >
            <Textarea id="q2_3" {...register("section2.q2_3")} maxLength={1000} />
          </FieldWrapper>

          <FieldWrapper
            id="q2_4"
            label={QUESTION_LABELS.q2_4}
            charCount={{ current: (s2.q2_4 ?? "").length, max: 1000 }}
            error={s2Errors?.q2_4?.message}
          >
            <Textarea id="q2_4" {...register("section2.q2_4")} maxLength={1000} />
          </FieldWrapper>

          <RadioGroupField
            name="q2_5"
            label={QUESTION_LABELS.q2_5}
            options={Q2_5_PROJECT_STAGE_OPTIONS}
            value={s2.q2_5 ?? ""}
            onChange={(val) =>
              setValue(
                "section2.q2_5",
                val as (typeof Q2_5_PROJECT_STAGE_OPTIONS)[number],
                { shouldValidate: true }
              )
            }
            error={s2Errors?.q2_5?.message}
          />

          <CheckboxGroupField
            name="q2_6"
            label={QUESTION_LABELS.q2_6}
            options={Q2_6_DIFFICULTIES_OPTIONS}
            values={s2.q2_6 ?? []}
            onChange={(vals) =>
              setValue(
                "section2.q2_6",
                vals as (typeof Q2_6_DIFFICULTIES_OPTIONS)[number][],
                { shouldValidate: true }
              )
            }
            error={s2Errors?.q2_6?.message}
          />

          {(s2.q2_6 ?? []).includes("Autres") && (
            <FieldWrapper
              id="q2_6_other"
              label={QUESTION_LABELS.q2_6_other}
              charCount={{ current: (s2.q2_6_other ?? "").length, max: 300 }}
              error={s2Errors?.q2_6_other?.message}
            >
              <Input
                id="q2_6_other"
                {...register("section2.q2_6_other")}
                maxLength={300}
                placeholder="Précisez les autres difficultés rencontrées"
              />
            </FieldWrapper>
          )}

          <FieldWrapper
            id="q2_7"
            label={QUESTION_LABELS.q2_7}
            charCount={{ current: (s2.q2_7 ?? "").length, max: 1000 }}
            error={s2Errors?.q2_7?.message}
          >
            <Textarea id="q2_7" {...register("section2.q2_7")} maxLength={1000} />
          </FieldWrapper>
        </div>
      )}

      <RadioGroupField
        name="q2_8"
        label={QUESTION_LABELS.q2_8}
        options={["Oui", "Non"]}
        value={s2?.q2_8 ?? ""}
        onChange={(val) =>
          setValue("section2.q2_8", val as "Oui" | "Non", { shouldValidate: true })
        }
        error={s2Errors?.q2_8?.message}
      />

      {s2?.q2_8 === "Oui" && (
        <FieldWrapper
          id="q2_9"
          label={QUESTION_LABELS.q2_9}
          charCount={{ current: (s2.q2_9 ?? "").length, max: 1000 }}
          error={s2Errors?.q2_9?.message}
        >
          <Textarea id="q2_9" {...register("section2.q2_9")} maxLength={1000} />
        </FieldWrapper>
      )}
    </div>
  );
}

export function Step4Diagnostic({ form }: StepProps) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;
  const s3 = watch("section3");
  const s3Errors = errors.section3;

  return (
    <div className="space-y-6">
      <Collapsible
        label="À savoir sur cette section"
        mobileOnly={false}
        triggerClassName="px-4 py-2 text-xs font-medium text-[#6B6577]"
      >
        <p className="mt-2 rounded-[12px] border border-[#E5DFF0] bg-[#F6F4FA] px-4 py-3 text-sm text-[#6B6577]">
          Section facultative : votre analyse aide CIG à identifier les besoins
          concrets dans les universités publiques.
        </p>
      </Collapsible>

      <FieldWrapper
        id="q3_1"
        label={QUESTION_LABELS.q3_1}
        charCount={{ current: (s3?.q3_1 ?? "").length, max: 1000 }}
        error={s3Errors?.q3_1?.message}
      >
        <Textarea id="q3_1" {...register("section3.q3_1")} maxLength={1000} />
      </FieldWrapper>

      <RadioGroupField
        name="q3_2"
        label={QUESTION_LABELS.q3_2}
        options={Q3_2_OPPORTUNITIES_OPTIONS}
        value={s3?.q3_2 ?? ""}
        onChange={(val) =>
          setValue(
            "section3.q3_2",
            val as (typeof Q3_2_OPPORTUNITIES_OPTIONS)[number],
            { shouldValidate: true }
          )
        }
        error={s3Errors?.q3_2?.message}
      />

      <CheckboxGroupField
        name="q3_3"
        label={QUESTION_LABELS.q3_3}
        options={Q3_3_OBSTACLES_OPTIONS}
        values={s3?.q3_3 ?? []}
        onChange={(vals) =>
          setValue(
            "section3.q3_3",
            vals as (typeof Q3_3_OBSTACLES_OPTIONS)[number][],
            { shouldValidate: true }
          )
        }
        error={s3Errors?.q3_3?.message}
      />

      {(s3?.q3_3 ?? []).includes("Autres") && (
        <FieldWrapper
          id="q3_3_other"
          label={QUESTION_LABELS.q3_3_other}
          charCount={{ current: (s3?.q3_3_other ?? "").length, max: 300 }}
          error={s3Errors?.q3_3_other?.message}
        >
          <Input
            id="q3_3_other"
            {...register("section3.q3_3_other")}
            maxLength={300}
            placeholder="Précisez les autres obstacles identifiés"
          />
        </FieldWrapper>
      )}

      <FieldWrapper
        id="q3_4"
        label={QUESTION_LABELS.q3_4}
        charCount={{ current: (s3?.q3_4 ?? "").length, max: 1000 }}
        error={s3Errors?.q3_4?.message}
      >
        <Textarea id="q3_4" {...register("section3.q3_4")} maxLength={1000} />
      </FieldWrapper>

      <FieldWrapper
        id="q3_5"
        label={QUESTION_LABELS.q3_5}
        charCount={{ current: (s3?.q3_5 ?? "").length, max: 1000 }}
        error={s3Errors?.q3_5?.message}
      >
        <Textarea id="q3_5" {...register("section3.q3_5")} maxLength={1000} />
      </FieldWrapper>

      <FieldWrapper
        id="q3_6"
        label={QUESTION_LABELS.q3_6}
        charCount={{ current: (s3?.q3_6 ?? "").length, max: 1000 }}
        error={s3Errors?.q3_6?.message}
      >
        <Textarea id="q3_6" {...register("section3.q3_6")} maxLength={1000} />
      </FieldWrapper>

      <FieldWrapper
        id="q3_7"
        label={QUESTION_LABELS.q3_7}
        charCount={{ current: (s3?.q3_7 ?? "").length, max: 1000 }}
        error={s3Errors?.q3_7?.message}
      >
        <Textarea id="q3_7" {...register("section3.q3_7")} maxLength={1000} />
      </FieldWrapper>
    </div>
  );
}

export function Step5Vision({ form }: StepProps) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;
  const s4 = watch("section4");
  const s4Errors = errors.section4;

  return (
    <div className="space-y-6">
      <Collapsible
        label="À savoir sur cette étape"
        mobileOnly={false}
        triggerClassName="px-4 py-2 text-xs font-medium text-[#6B6577]"
      >
        <p className="mt-2 rounded-[12px] border border-[#E5DFF0] bg-[#F6F4FA] px-4 py-3 text-sm text-[#6B6577]">
          Section facultative : partagez votre compréhension des priorités de
          Campus Innovation Group.
        </p>
      </Collapsible>

      <FieldWrapper
        id="q4_1"
        label={QUESTION_LABELS.q4_1}
        charCount={{ current: (s4?.q4_1 ?? "").length, max: 1000 }}
        error={s4Errors?.q4_1?.message}
      >
        <Textarea id="q4_1" {...register("section4.q4_1")} maxLength={1000} />
      </FieldWrapper>

      <FieldWrapper
        id="q4_2"
        label={QUESTION_LABELS.q4_2}
        charCount={{ current: (s4?.q4_2 ?? "").length, max: 1000 }}
        error={s4Errors?.q4_2?.message}
      >
        <Textarea id="q4_2" {...register("section4.q4_2")} maxLength={1000} />
      </FieldWrapper>

      <CheckboxGroupField
        name="q4_3"
        label={QUESTION_LABELS.q4_3}
        options={Q4_3_MISSIONS_OPTIONS}
        values={s4?.q4_3 ?? []}
        onChange={(vals) =>
          setValue("section4.q4_3", vals as (typeof Q4_3_MISSIONS_OPTIONS)[number][], {
            shouldValidate: true,
          })
        }
        error={s4Errors?.q4_3?.message}
      />

      <FieldWrapper
        id="q4_4"
        label={QUESTION_LABELS.q4_4}
        charCount={{ current: (s4?.q4_4 ?? "").length, max: 1000 }}
        error={s4Errors?.q4_4?.message}
      >
        <Textarea id="q4_4" {...register("section4.q4_4")} maxLength={1000} />
      </FieldWrapper>

      <FieldWrapper
        id="q4_5"
        label={QUESTION_LABELS.q4_5}
        charCount={{ current: (s4?.q4_5 ?? "").length, max: 1000 }}
        error={s4Errors?.q4_5?.message}
      >
        <Textarea id="q4_5" {...register("section4.q4_5")} maxLength={1000} />
      </FieldWrapper>
    </div>
  );
}

export function Step6FellowsAmbition({ form }: StepProps) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;
  const s56 = watch("section5_6");
  const s56Errors = errors.section5_6;

  return (
    <div className="space-y-8">
      <Collapsible
        label="À savoir sur les CIG Innovation Fellows"
        mobileOnly={false}
        triggerClassName="px-4 py-2 text-xs font-medium text-[#6B6577]"
      >
        <p className="mt-2 rounded-[14px] border border-[#DDD2F2] bg-[#F6F4FA] p-4 text-sm leading-relaxed text-[#2A1650]">
          Participer au bootcamp et devenir Fellow sont deux engagements
          distincts : tu peux choisir l&apos;un, l&apos;autre ou les deux.
        </p>
      </Collapsible>

      <div className="space-y-6">
        <h3 className="font-serif text-lg font-semibold text-[#2A1650] border-b border-[#EFEAF7] pb-2">
          Engagement et volonté de contribuer (CIG Innovation Fellows)
        </h3>

        <RadioGroupField
          name="q5_1"
          label={QUESTION_LABELS.q5_1}
          options={Q5_1_WILLINGNESS_OPTIONS}
          value={s56?.q5_1 ?? ""}
          onChange={(val) =>
            setValue(
              "section5_6.q5_1",
              val as (typeof Q5_1_WILLINGNESS_OPTIONS)[number],
              { shouldValidate: true }
            )
          }
          error={s56Errors?.q5_1?.message}
        />

        <CheckboxGroupField
          name="q5_2"
          label={QUESTION_LABELS.q5_2}
          options={Q5_2_CONTRIBUTION_AREAS_OPTIONS}
          values={s56?.q5_2 ?? []}
          onChange={(vals) =>
            setValue(
              "section5_6.q5_2",
              vals as (typeof Q5_2_CONTRIBUTION_AREAS_OPTIONS)[number][],
              { shouldValidate: true }
            )
          }
          error={s56Errors?.q5_2?.message}
        />

        {(s56?.q5_2 ?? []).includes("Autres") && (
          <FieldWrapper
            id="q5_2_other"
            label={QUESTION_LABELS.q5_2_other}
            charCount={{ current: (s56?.q5_2_other ?? "").length, max: 300 }}
            error={s56Errors?.q5_2_other?.message}
          >
            <Input
              id="q5_2_other"
              {...register("section5_6.q5_2_other")}
              maxLength={300}
              placeholder="Précisez vos autres domaines de contribution"
            />
          </FieldWrapper>
        )}

        <RadioGroupField
          name="q5_3"
          label={QUESTION_LABELS.q5_3}
          options={Q5_3_FUNDRAISING_OPTIONS}
          value={s56?.q5_3 ?? ""}
          onChange={(val) =>
            setValue(
              "section5_6.q5_3",
              val as (typeof Q5_3_FUNDRAISING_OPTIONS)[number],
              { shouldValidate: true }
            )
          }
          error={s56Errors?.q5_3?.message}
        />

        <FieldWrapper
          id="q5_4"
          label={QUESTION_LABELS.q5_4}
          charCount={{ current: (s56?.q5_4 ?? "").length, max: 1000 }}
          error={s56Errors?.q5_4?.message}
        >
          <Textarea id="q5_4" {...register("section5_6.q5_4")} maxLength={1000} />
        </FieldWrapper>

        <RadioGroupField
          name="q5_5"
          label={QUESTION_LABELS.q5_5}
          options={Q5_5_WEEKLY_TIME_OPTIONS}
          value={s56?.q5_5 ?? ""}
          onChange={(val) =>
            setValue(
              "section5_6.q5_5",
              val as (typeof Q5_5_WEEKLY_TIME_OPTIONS)[number],
              { shouldValidate: true }
            )
          }
          error={s56Errors?.q5_5?.message}
        />

        <CheckboxGroupField
          name="q5_6"
          label={QUESTION_LABELS.q5_6}
          options={Q5_6_ROLES_OPTIONS}
          values={s56?.q5_6 ?? []}
          onChange={(vals) =>
            setValue(
              "section5_6.q5_6",
              vals as (typeof Q5_6_ROLES_OPTIONS)[number][],
              { shouldValidate: true }
            )
          }
          error={s56Errors?.q5_6?.message}
        />

        {(s56?.q5_6 ?? []).includes("Autre") && (
          <FieldWrapper
            id="q5_6_other"
            label={QUESTION_LABELS.q5_6_other}
            charCount={{ current: (s56?.q5_6_other ?? "").length, max: 300 }}
            error={s56Errors?.q5_6_other?.message}
          >
            <Input
              id="q5_6_other"
              {...register("section5_6.q5_6_other")}
              maxLength={300}
              placeholder="Précisez le rôle envisagé"
            />
          </FieldWrapper>
        )}
      </div>

      <div className="space-y-6">
        <h3 className="font-serif text-lg font-semibold text-[#2A1650] border-b border-[#EFEAF7] pb-2">
          Vision personnelle et ambition
        </h3>

        <FieldWrapper
          id="q6_1"
          label={QUESTION_LABELS.q6_1}
          charCount={{ current: (s56?.q6_1 ?? "").length, max: 1000 }}
          error={s56Errors?.q6_1?.message}
        >
          <Textarea id="q6_1" {...register("section5_6.q6_1")} maxLength={1000} />
        </FieldWrapper>

        <FieldWrapper
          id="q6_2"
          label={QUESTION_LABELS.q6_2}
          charCount={{ current: (s56?.q6_2 ?? "").length, max: 1000 }}
          error={s56Errors?.q6_2?.message}
        >
          <Textarea id="q6_2" {...register("section5_6.q6_2")} maxLength={1000} />
        </FieldWrapper>

        <FieldWrapper
          id="q6_3"
          label={QUESTION_LABELS.q6_3}
          charCount={{ current: (s56?.q6_3 ?? "").length, max: 1000 }}
          error={s56Errors?.q6_3?.message}
        >
          <Textarea id="q6_3" {...register("section5_6.q6_3")} maxLength={1000} />
        </FieldWrapper>

        <FieldWrapper
          id="q6_4"
          label={QUESTION_LABELS.q6_4}
          charCount={{ current: (s56?.q6_4 ?? "").length, max: 1000 }}
          error={s56Errors?.q6_4?.message}
        >
          <Textarea id="q6_4" {...register("section5_6.q6_4")} maxLength={1000} />
        </FieldWrapper>
      </div>
    </div>
  );
}
