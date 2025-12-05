// frontend/app/admin/components/AdminSidebar.jsx
"use client";

import { usePathname } from "next/navigation";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { FiUsers, FiHome, FiBarChart2, FiLogOut } from "react-icons/fi";
import Link from "next/link";

export default function AdminSidebar() {
  const { logout } = useAdminAuth();
  const pathname = usePathname();

  const menu = [
    { label: "Dashboard", icon: <FiHome />, href: "/admin/panel" },
    { label: "Affiliés", icon: <FiUsers />, href: "/admin/panel/users" },
    { label: "Statistiques", icon: <FiBarChart2 />, href: "/admin/panel/stats" }, // ✅ ajouté
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-[#0D0F13] border-r border-[#262B36] h-screen p-5 gap-8">
      <div className="text-xl font-semibold text-violet">⚡ Admin</div>

      <nav className="flex flex-col gap-2">
        {menu.map((m) => {
          const active = pathname === m.href;
          return (
            <Link
              key={m.href}
              href={m.href}
              className={`flex items-center gap-3 px-4 py-2 rounded-md transition ${
                active
                  ? "bg-[#161B22] text-white font-semibold border border-[#7C3AED]"
                  : "text-gray-300 hover:text-white hover:bg-[#11141A]"
              }`}
            >
              {m.icon} {m.label}
            </Link>
            
          );
        })}
      </nav>

      <button
        onClick={logout}
        className="mt-auto flex items-center gap-3 px-4 py-2 text-red-400 hover:bg-red-900/20 rounded-md transition"
      >
        <FiLogOut /> Déconnexion
      </button>
    </aside>
  );
}