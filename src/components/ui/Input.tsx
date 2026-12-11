import { forwardRef, InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, error, className = "", ...rest }, ref) {
  return (
    <label className="block text-sm">
      {label && <span className="mb-1 block font-medium text-stone-700">{label}</span>}
      <input ref={ref} {...rest} className={`field ${className}`} />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
});

export default Input;
