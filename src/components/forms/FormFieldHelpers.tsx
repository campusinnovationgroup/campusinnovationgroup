"use client";

import React, { useId, useState } from "react";
import { HelpCircle } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

interface FieldWrapperProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  charCount?: { current: number; max: number };
  children: React.ReactNode;
}

export function FieldWrapper({
  id,
  label,
  required,
  hint,
  error,
  charCount,
  children,
}: FieldWrapperProps) {
  const [hintOpen, setHintOpen] = useState(false);
  const helpId = useId();

  return (
    <div
      className={cn(
        "group/field min-w-0 space-y-1.5",
        error && "cig-error-shake"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Label
            htmlFor={id}
            className="min-w-0 break-words leading-snug transition-[color,transform] duration-150 group-focus-within/field:-translate-y-0.5 group-focus-within/field:text-[#6F42B8]"
          >
            {label}
            {required ? (
              <span className="ml-1 text-[#B91C1C]" aria-hidden="true">
                *
              </span>
            ) : (
              <span className="ml-1.5 text-xs font-normal text-[#6B6577]">
                (facultatif)
              </span>
            )}
          </Label>
          {hint && (
            <button
              type="button"
              aria-expanded={hintOpen}
              aria-controls={helpId}
              aria-label={`Aide pour : ${label}`}
              onClick={() => setHintOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#6F42B8] hover:bg-[#F6F4FA] cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        {charCount && (
          <span
            className={cn(
              "text-xs tabular-nums shrink-0",
              charCount.current > charCount.max
                ? "font-semibold text-[#B91C1C]"
                : "text-[#6B6577]"
            )}
          >
            {charCount.current}/{charCount.max}
          </span>
        )}
      </div>
      {hint && hintOpen && (
        <p
          id={helpId}
          className="rounded-[10px] border border-[#E5DFF0] bg-[#FBF9FE] px-3 py-2 text-xs text-[#6B6577]"
        >
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-[#B91C1C]"
        >
          {error}
        </p>
      )}
    </div>
  );
}

interface RadioGroupFieldProps {
  name: string;
  label: string;
  required?: boolean;
  options: readonly { value: string; label: string }[] | readonly string[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function RadioGroupField({
  name,
  label,
  required,
  options,
  value,
  onChange,
  error,
}: RadioGroupFieldProps) {
  return (
    <fieldset className="min-w-0 space-y-2.5">
      <legend className="text-sm font-medium text-[#2A1650] leading-snug">
        {label}
        {required ? (
          <span className="ml-1 text-[#B91C1C]" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="ml-1.5 text-xs font-normal text-[#6B6577]">
            (facultatif)
          </span>
        )}
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((opt) => {
          const optVal = typeof opt === "string" ? opt : opt.value;
          const optLabel = typeof opt === "string" ? opt : opt.label;
          const checked = value === optVal;
          const inputId = `${name}-${optVal.replace(/[^a-zA-Z0-9]/g, "_")}`;

          return (
            <label
              key={optVal}
              htmlFor={inputId}
              className={cn(
                "flex min-h-[48px] min-w-0 items-center gap-3 rounded-[12px] border px-3.5 py-3 text-sm sm:text-[15px] cursor-pointer transition-colors",
                checked
                  ? "border-[#6F42B8] bg-[#F6F4FA] text-[#2A1650] font-medium"
                  : "border-[#E1D8F0] bg-white text-[#2A1650] hover:border-[#6F42B8]/50"
              )}
            >
              <input
                id={inputId}
                type="radio"
                name={name}
                value={optVal}
                checked={checked}
                onChange={() => onChange(optVal)}
                className="h-5 w-5 accent-[#6F42B8] shrink-0"
              />
              <span className="min-w-0 break-words leading-snug">{optLabel}</span>
            </label>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
          {error}
        </p>
      )}
    </fieldset>
  );
}

interface CheckboxGroupFieldProps {
  name: string;
  label: string;
  required?: boolean;
  hint?: string;
  options: readonly string[];
  values: string[];
  onChange: (nextValues: string[]) => void;
  error?: string;
}

export function CheckboxGroupField({
  name,
  label,
  required,
  hint,
  options,
  values,
  onChange,
  error,
}: CheckboxGroupFieldProps) {
  const toggleOption = (option: string) => {
    if (values.includes(option)) {
      onChange(values.filter((item) => item !== option));
    } else {
      onChange([...values, option]);
    }
  };

  return (
    <fieldset className="min-w-0 space-y-2.5">
      <legend className="text-sm font-medium text-[#2A1650] leading-snug">
        {label}
        {required ? (
          <span className="ml-1 text-[#B91C1C]" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="ml-1.5 text-xs font-normal text-[#6B6577]">
            (facultatif — plusieurs réponses possibles)
          </span>
        )}
      </legend>
      {hint && <p className="text-xs text-[#6B6577]">{hint}</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const checked = values.includes(option);
          const id = `${name}-${option.replace(/[^a-zA-Z0-9]/g, "_")}`;
          return (
            <label
              key={option}
              htmlFor={id}
              className={cn(
                "flex min-h-[48px] min-w-0 items-start gap-3 rounded-[12px] border px-3.5 py-3 text-sm sm:text-[15px] cursor-pointer transition-colors",
                checked
                  ? "border-[#6F42B8] bg-[#F6F4FA] text-[#2A1650]"
                  : "border-[#E1D8F0] bg-white text-[#2A1650] hover:border-[#6F42B8]/50"
              )}
            >
              <Checkbox
                id={id}
                checked={checked}
                onCheckedChange={() => toggleOption(option)}
                className="mt-0.5"
              />
              <span className="min-w-0 break-words leading-snug">{option}</span>
            </label>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
          {error}
        </p>
      )}
    </fieldset>
  );
}
