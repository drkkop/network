// frontend/app/admin/components/AdminHeader.jsx
"use client";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import AdminMobileMenu from "./AdminMobileMenu";

export default function AdminHeader() {
  const { logout } = useAdminAuth();

  return (
    <header className="flex items-center justify-between bg-[#0D0F13] border-b border-[#262B36] p-4 text-white">
      <AdminMobileMenu />
      <h1 className="font-semibold text-lg">Admin Dashboard</h1>
      
    </header>
  );
}