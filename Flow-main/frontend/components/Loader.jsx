// frontend/components/Loader.jsx
"use client";

export default function Loader() {
  return (
    <div className="flex justify-center items-center h-48">
      <div className="relative">
        <div className="w-8 h-8 border-2 border-violet border-t-transparent rounded-full animate-spin"></div>
        <div className="absolute inset-0 w-8 h-8 rounded-full blur-md opacity-50 animate-pulse bg-violet"></div>
      </div>
    </div>
  );
}