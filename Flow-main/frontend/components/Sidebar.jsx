// frontend/components/Sidebar.jsx
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FiHome, FiLogOut } from "react-icons/fi";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";

const menu = [
  { href: "/dashboard", label: "Dashboard", icon: <FiHome /> },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout(); // ✅ supprime cookie + reset user
      toast.success("Déconnexion réussie ✅");
      router.replace("/login");
    } catch (err) {
      toast.error("Erreur lors de la déconnexion❌");
    }
  };

  return (
    <aside className="
      hidden md:flex flex-col 
      w-20 h-screen fixed top-0 left-0 z-40
      bg-[#0B0E13]/95 backdrop-blur-xl 
      border-r border-[#262B36] py-6
    ">
      <div className="flex flex-col items-center gap-8 w-full">

        {/* Logo */}
        <button
          onClick={() => router.push("/dashboard")}
          className="text-violet text-2xl font-bold"
        >
          ⚡
        </button>

        {/* Menu */}
        <nav className="flex flex-col gap-8 text-gray-400 text-xl">
          {menu.map((m) => {
            const active = pathname === m.href;
            return (
              <Link
                key={m.href}
                href={m.href}
                className={`flex flex-col items-center transition-all ${
                  active
                    ? "text-violet scale-110 drop-shadow-[0_0_6px_#8C48FF]"
                    : "hover:text-white hover:scale-110"
                }`}
              >
                {m.icon}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="mt-auto text-red-500 hover:text-red-400 text-xl mx-auto"
      >
        <FiLogOut />
      </button>
    </aside>
  );
}