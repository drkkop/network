// frontend/components/Button.jsx
"use client";
import clsx from "clsx";

export default function Button({
  children,
  className,
  variant = "primary", // primary | outline | ghost
  size = "md",         // sm | md | lg
  loading = false,
  disabled = false,
  ...props
}) {
  const base =
    "rounded-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-violet/40 disabled:opacity-60 disabled:cursor-not-allowed";

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-3 text-base",
  };

  const variants = {
    primary:
      "bg-violet hover:bg-violet-light text-white shadow-glow hover:shadow-glow/80",
    outline:
      "border border-violet text-violet hover:bg-violet/15",
    ghost:
      "text-white hover:bg-white/10",
  };

  return (
    <button
      {...props}
      disabled={loading || disabled}
      className={clsx(base, sizes[size], variants[variant], className)}
    >
      {loading ? "…" : children}
    </button>
  );
}