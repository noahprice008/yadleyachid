import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";

export function FieldError({ id, message }: { id: string; message: string | undefined }) {
  return message ? (
    <p id={id} role="alert" className="mt-1.5 text-sm text-destructive">
      {message}
    </p>
  ) : null;
}

export function FormField({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error: string | undefined;
  children: ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={htmlFor}>{label}</Label>
      <div className="wizard-field mt-2">{children}</div>
      <FieldError id={`${htmlFor}-error`} message={error} />
    </div>
  );
}

export function BinaryChoice({
  label,
  name,
  value,
  onChange,
}: {
  label: string;
  name: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <fieldset>
      <legend className="text-sm font-medium">{label}</legend>
      <div className="mt-2 flex gap-2">
        {[true, false].map((option) => (
          <label
            key={String(option)}
            className={`flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 ${value === option ? "border-primary bg-secondary text-primary" : "bg-background"}`}
          >
            <input
              className="size-4 accent-primary"
              type="radio"
              name={name}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {t(option ? "yes" : "no")}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
