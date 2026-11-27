import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import Icon from "../components/Icon";
import styles from "./ui.module.scss";

type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: "primary" | "secondary" | "danger";
  loading?: boolean;
  loadingLabel?: string;
};

export function Button({ variant = "primary", loading = false, loadingLabel = "Loading", disabled, type = "button", children, className = "", ...props }: ButtonProps) {
  return (
    <button {...props} type={type} className={`${styles.button} ${className}`} data-variant={variant} disabled={disabled || loading} aria-busy={loading || undefined}>
      {loading ? <><span className={styles.spinner} aria-hidden="true" /><span>{loadingLabel}</span></> : children}
    </button>
  );
}

type IconButtonProps = Omit<ButtonProps, "children" | "aria-label"> & {
  icon: string;
  label: string;
};

export function IconButton({ icon, label, className = "", ...props }: IconButtonProps) {
  return <Button {...props} className={`${styles.iconButton} ${className}`} aria-label={label}><Icon name={icon} size={20} /></Button>;
}

type InputProps = Omit<ComponentPropsWithoutRef<"input">, "size"> & {
  label: string;
  error?: string;
  loading?: boolean;
  prefix?: ReactNode;
};

export function Input({ label, error, loading = false, prefix, disabled, id, className = "", "aria-describedby": describedBy, "aria-invalid": ariaInvalid, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const description = [describedBy, error ? errorId : undefined].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`${styles.field} ${className}`} aria-busy={loading || undefined}>
      <label className={styles.label} htmlFor={inputId}>{label}</label>
      <div className={styles.inputWrap} data-invalid={Boolean(error) || (ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== "false") || undefined}>
        {prefix && <span className={styles.inputPrefix} aria-hidden="true">{prefix}</span>}
        <input {...props} id={inputId} className={styles.input} disabled={disabled || loading} aria-invalid={error ? true : ariaInvalid} aria-describedby={description} />
      </div>
      {error && <span id={errorId} className={styles.fieldError}>{error}</span>}
    </div>
  );
}

type AmountInputProps = Omit<InputProps, "prefix" | "inputMode"> & { currencySymbol?: string };

export function AmountInput({ currencySymbol = "₹", type = "text", ...props }: AmountInputProps) {
  return <Input {...props} type={type} inputMode="decimal" prefix={currencySymbol} />;
}

type ChipProps = Omit<ButtonProps, "variant"> & { selected?: boolean };

export function Chip({ selected = false, className = "", ...props }: ChipProps) {
  return <Button {...props} variant="secondary" className={`${styles.chip} ${className}`} aria-pressed={selected} />;
}

type Segment = { value: string; label: string; disabled?: boolean };
type SegmentedControlProps = {
  label: string;
  value: string;
  options: readonly Segment[];
  onChange: (value: string) => void;
  disabled?: boolean;
  loading?: boolean;
};

export function SegmentedControl({ label, value, options, onChange, disabled = false, loading = false }: SegmentedControlProps) {
  const name = useId();
  return (
    <fieldset className={styles.segmented} disabled={disabled || loading} aria-busy={loading || undefined}>
      <legend className={styles.visuallyHidden}>{label}</legend>
      {options.map((option) => (
        <label key={option.value} className={styles.segment} data-disabled={option.disabled || undefined}>
          <input type="radio" name={name} value={option.value} checked={value === option.value} disabled={option.disabled} onChange={() => onChange(option.value)} />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
