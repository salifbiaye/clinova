"use client";

import PhoneInput, { parsePhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";

/**
 * Les numéros enregistrés avant le passage à react-phone-number-input sont en format local
 * (ex. "776537899", sans indicatif) — la librairie exige du E.164 ("+221776537899") pour `value`
 * et lève une erreur sinon. On migre à la volée à l'affichage, sans toucher aux données en base.
 */
function toE164(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  if (raw.startsWith("+")) return raw;
  try {
    return parsePhoneNumber(raw, "SN")?.number;
  } catch {
    return undefined;
  }
}

export function PhoneField({
  value,
  onChange,
  placeholder,
}: {
  value: string | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <PhoneInput
      international
      defaultCountry="SN"
      value={toE164(value)}
      onChange={(v) => onChange(v ?? "")}
      placeholder={placeholder ?? "77 123 45 67"}
      className="phone-field"
    />
  );
}
