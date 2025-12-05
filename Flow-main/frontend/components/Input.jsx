// frontend/components/Input.jsx
"use client";
import clsx from "clsx";

export default function Input({
  type = "text",
  value,
  onChange,
  placeholder,
  className = "",
  disabled = false,
  autoComplete = "off",
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      autoComplete={autoComplete}
      className={clsx(
        `
        w-full px-4 py-2.5
        bg-[#0B0E13]/70
        border border-[#262B36]
        rounded-lg
        text-white placeholder-gray-500
        focus:border-violet focus:ring-2 focus:ring-violet/40
        transition-all duration-300
        outline-none
        disabled:opacity-50 disabled:cursor-not-allowed
        backdrop-blur-sm
      `,
        className
      )}
    />
  );
}