// frontend/app/admin/panel/users/page.jsx
"use client";

import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import AdminHeader from "../../components/AdminHeader";
import AdminUsersTable from "../../components/AdminUsersTable";
import CreateAffiliateForm from "../../components/CreateAffiliateForm";
import Loader from "@/components/Loader";
import Button from "@/components/Button";

export default function AdminUsersPage() {
  const { isAuthenticated, loaded } = useAdminAuth();
  const router = useRouter();
  const { users, loading } = useAdminUsers();
  
  const [showModal, setShowModal] = useState(false);

  const refreshPage = () => router.refresh();

  useEffect(() => {
    if (loaded && !isAuthenticated) router.replace("/admin/login");
  }, [loaded, isAuthenticated]);

  if (!loaded || loading) return <Loader />;
  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen bg-[#0B0E13] text-white">
      
      {/* Sidebar */}
      <AdminSidebar />

      {/* Content */}
      <div className="flex-1">
            <AdminHeader />
  <         div className="p-6 space-y-6 pb-20">

          {/* Header Line */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h1 className="text-2xl font-semibold">Gestion des affiliés</h1>

            <Button onClick={() => setShowModal(true)}>
              ➕ Créer un affilié
            </Button>
          </div>

          {/* Affiliates Table */}
          <div className="overflow-x-auto rounded-xl border border-[#262B36] bg-[#11141A]">
            

            <AdminUsersTable users={users} />
          </div>
        </div>
      </div>

      {/* ✅ MODAL CREATE USER */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur flex items-center justify-center z-50">
          <div className="bg-[#11141A] w-full max-w-md max-h-[90vh] overflow-y-auto p-6 rounded-xl border border-[#262B36] shadow-xl">
            
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Créer un affilié</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-white text-xl"
              >
                ✖
              </button>
            </div>

            <CreateAffiliateForm 
              onSuccess={() => {
                setShowModal(false);
                refreshPage();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}