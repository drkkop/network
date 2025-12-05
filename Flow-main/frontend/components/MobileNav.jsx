// frontend/components/MobileNav.jsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FiMenu, FiX, FiHome, FiLogOut } from "react-icons/fi";
import toast from "react-hot-toast";

const menu = [
  { href: "/dashboard", label: "Dashboard", icon: <FiHome /> },
];

export default function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    toast.success("Déconnexion réussie ✅");
    router.push("/login");
    setOpen(false);
  };

  return (
    <>
      {/* Hamburger */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed top-3 left-3 z-50 text-white text-3xl"
      >
        <FiMenu />
      </button>

      {/* Full screen mobile menu */}
      {open && (
        <div className="fixed inset-0 z-50 bg-[#0B0E13]/95 backdrop-blur-xl flex flex-col">

          <button className="self-end p-4 text-3xl" onClick={() => setOpen(false)}>
            <FiX />
          </button>

          <nav className="flex flex-col gap-6 px-6 mt-12 text-xl text-white font-medium">
            {menu.map((m) => {
              const active = pathname === m.href;
              return (
                <Link
                  key={m.href}
                  href={m.href}
                  onClick={() => setOpen(false)}
                  className={`${active ? "text-violet" : "text-gray-300"} flex items-center gap-3`}
                >
                  {m.icon} {m.label}
                </Link>
              );
            })}

            <button
              className="flex items-center gap-3 text-red-400 mt-8"
              onClick={logout}
            >
              <FiLogOut /> Déconnexion
            </button>
          </nav>
        </div>
      )}
    </>
  );
}