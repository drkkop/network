// frontend/components/Modal.jsx
"use client";

export default function Modal({ open, onClose, children }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-[#11141A] border border-[#262B36] rounded-xl shadow-glow p-6 w-full max-w-md relative">
        
        <button 
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-white"
        >
          ✕
        </button>
        
        {children}
      </div>
    </div>
  );
}