// frontend/app/admin/components/AdminMobileMenu.jsx
"use client";
import { FiMenu, FiX, FiLogOut, FiUsers, FiHome, FiBarChart2 } from "react-icons/fi";
import Link from "next/link";
import { useState } from "react";
import { useAdminAuth } from "@/hooks/useAdminAuth";

export default function AdminMobileMenu() {
  const [open, setOpen] = useState(false);
  const { logout } = useAdminAuth();

  const menu = [
    { label: "Dashboard", icon: <FiHome />, href: "/admin/panel" },
    { label: "Affiliés", icon: <FiUsers />, href: "/admin/panel/users" },
    { label: "Statistiques", icon: <FiBarChart2 />, href: "/admin/panel/stats" }, // ✅ ajouté
  ];

  return (
    <div className="lg:hidden">
      <button 
        onClick={() => setOpen(true)} 
        className="p-3 text-white text-3xl fixed top-2 left-2 z-50"
      >
        <FiMenu />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex flex-col">
          
          <button 
            onClick={() => setOpen(false)} 
            className="text-white text-3xl p-4 self-end"
          >
            <FiX />
          </button>

          <nav className="flex flex-col gap-6 px-6 mt-12 text-lg font-medium">
            {menu.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 text-gray-200 hover:text-white text-xl"
              >
                <span className="text-2xl">{m.icon}</span> {m.label}
              </Link>
            ))}

            <button
              onClick={() => { setOpen(false); logout(); }} 
              className="flex items-center gap-3 text-red-400 text-xl mt-10"
            >
              <FiLogOut className="text-2xl" /> Déconnexion
            </button>
          </nav>

          <div className="h-10 pb-[env(safe-area-inset-bottom)]" />
        </div>
      )}
    </div>
  );
}