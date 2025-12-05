// frontend/components/PageWrapper.jsx
"use client";
import { motion } from "framer-motion";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06
    }
  }
};

export default function PageWrapper({ children }) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className=""
    >
      {children}
    </motion.div>
  );
}