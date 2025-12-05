// frontend/components/Topbar.jsx
"use client";
import { motion } from "framer-motion";

export default function Topbar() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -8 }} 
      animate={{ opacity: 1, y: 0 }}
      className="h-16 w-full px-6 flex items-center justify-between 
      bg-[#11141A]/70 backdrop-blur-xl border-b border-[#262B36]"
    >
      <h2 className="text-white text-lg font-semibold">Flow</h2>

      <div className="w-8 h-8 rounded-full bg-violet flex items-center justify-center text-white uppercase">
        N
      </div>
    </motion.div>
  );
}