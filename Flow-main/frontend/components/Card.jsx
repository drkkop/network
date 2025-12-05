// frontend/components/Card.jsx
"use client";
import { motion } from "framer-motion";
import clsx from "clsx";

export default function Card({ title, value, icon, className }) {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
      className={clsx(
        `
        w-full
        p-4 sm:p-5
        rounded-xl 
        bg-gradient-to-br from-[#11141A] to-[#151823]
        border border-[#3A2C6A]/40
        shadow-[0_0_18px_rgba(140,72,255,0.15)]
        hover:shadow-[0_0_22px_rgba(140,72,255,0.28)]
        hover:border-[#8f5bff]/60
        transition-all duration-300 backdrop-blur-sm
        min-h-[105px] flex flex-col justify-between
        `,
        className
      )}
    >
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <p className="text-[10px] sm:text-xs text-violet-300 font-medium tracking-wide">
          {title}
        </p>

        {icon && (
          <span className="text-violet-400 text-base sm:text-lg drop-shadow-[0_0_6px_rgba(140,72,255,0.6)]">
            {icon}
          </span>
        )}
      </div>

      <h3 className="text-2xl sm:text-3xl font-semibold text-white leading-tight drop-shadow-[0_0_6px_rgba(140,72,255,0.35)] break-words">
        {value}
      </h3>
    </motion.div>
  );
}