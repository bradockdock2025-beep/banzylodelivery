import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// Campos de formulário do Delivery (só UI). Rótulo sempre visível, foco amarelo.

export const inputStyles =
  "w-full rounded-xl border border-line bg-white px-4 text-[15px] text-ink transition-[border-color,box-shadow] outline-none placeholder:text-ink/40 focus:border-ink focus:ring-4 focus:ring-brand/30 disabled:bg-surface-muted";

type FieldProps = { label: string; hint?: string; className?: string; children: (id: string) => ReactNode };

export function Field({ label, hint, className, children }: FieldProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>
      {children(id)}
      {hint && <p className="mt-1.5 text-[13px] text-muted-fg">{hint}</p>}
    </div>
  );
}

type Labelled = { label: string; hint?: string; wrapperClassName?: string };

export function TextInput({ label, hint, wrapperClassName, className, ...props }: ComponentProps<"input"> & Labelled) {
  return (
    <Field label={label} hint={hint} className={wrapperClassName}>
      {(id) => <input id={id} className={cn(inputStyles, "h-12", className)} {...props} />}
    </Field>
  );
}

export function TextArea({ label, hint, wrapperClassName, className, ...props }: ComponentProps<"textarea"> & Labelled) {
  return (
    <Field label={label} hint={hint} className={wrapperClassName}>
      {(id) => <textarea id={id} rows={4} className={cn(inputStyles, "resize-y py-3", className)} {...props} />}
    </Field>
  );
}

export function SelectInput({
  label,
  hint,
  wrapperClassName,
  className,
  options,
  ...props
}: ComponentProps<"select"> & Labelled & { options: string[] }) {
  return (
    <Field label={label} hint={hint} className={wrapperClassName}>
      {(id) => (
        <select id={id} className={cn(inputStyles, "h-12 appearance-none bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10", className)} style={{ backgroundImage: CHEVRON }} {...props}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )}
    </Field>
  );
}

const CHEVRON =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230b0f14' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";
