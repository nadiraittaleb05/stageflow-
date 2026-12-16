import { cloneElement, useId } from "react";

export default function FormField({ label, children, error, hint, icon: Icon, labelAction }) {
  const generatedId = useId();
  const id = children.props.id || generatedId;
  const description = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  const control = cloneElement(children, {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": description || undefined,
  });

  return (
    <div className="uic-field">
      {labelAction ? <div className="auth-row"><label htmlFor={id}>{label}</label>{labelAction}</div> : <label htmlFor={id}>{label}</label>}
      {Icon ? <div className="input-wrap auth-input-wrap"><Icon size={18} />{control}</div> : control}
      {hint && <small className="uic-field-hint" id={`${id}-hint`}>{hint}</small>}
      {error && <small className="uic-field-error" id={`${id}-error`} role="alert">{error}</small>}
    </div>
  );
}
