// frontend/app/admin/panel/page.jsx
"use client";

import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import AdminSidebar from "../components/AdminSidebar";
import AdminHeader from "../components/AdminHeader";
import Card from "@/components/Card";
import Loader from "@/components/Loader";
import { FiUsers, FiTrendingUp, FiDatabase } from "react-icons/fi";
import { useAdminStats } from "@/hooks/useAdminStats";

export default function AdminPanelPage() {
  const { isAuthenticated, loaded } = useAdminAuth();
  const router = useRouter();
  const { stats, loading: statsLoading } = useAdminStats();

  useEffect(() => {
    if (loaded && !isAuthenticated) {
      router.replace("/admin/login");
    }
  }, [loaded, isAuthenticated, router]);

  if (!loaded) return <Loader />;
  if (!isAuthenticated) return null;

  return (
    <div className="flex bg-[#0B0E13] min-h-screen text-white">
      <AdminSidebar />

      <div className="flex-1">
        <AdminHeader />

        <div className="p-6 space-y-6">
          <h1 className="text-2xl font-bold">Dashboard Admin ⚡</h1>

          {statsLoading ? (
            <Loader />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

  <Card
    title="Affiliés actifs"
    value={stats?.activeAffiliates ?? 0}
    icon={<FiUsers />}
    className="bg-[#11141A]"
  />

  <Card
    title="Conversions (7 jours)"
    value={stats?.conversions_last_7_days ?? 0}
    icon={<FiTrendingUp />}
    className="bg-[#11141A]"
  />

  <Card
    title="Utilisateurs total"
    value={stats?.totalUsers ?? 0}
    icon={<FiDatabase />}
    className="bg-[#11141A]"
  />
</div>
          )}

          {/* Section activité */}
          <div className="bg-[#11141A] rounded-xl p-6 border border-[#262B36] backdrop-blur-xl mt-6">
            <h2 className="text-lg font-semibold mb-4 text-white">Activité récente</h2>

            {stats?.recentActivity?.length > 0 ? (
              <ul className="space-y-3">
                {stats.recentActivity.map((event, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-gray-300">
                    <span className="w-2 h-2 rounded-full bg-violet"></span>
                    {event.message}
                    <span className="text-gray-500 text-xs ml-auto">{event.timeAgo}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">
                Aucun événement récent pour le moment 👀
              </p>
            )}
          </div>

{/* Section Actions rapides */}
{/* Section Actions rapides */}
<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">

  <button
    onClick={() => router.push("/admin/panel/users")}
    className="bg-violet text-white py-3 rounded-lg font-medium hover:bg-violet/80 transition"
  >
    ➕ Gérer les affiliés
  </button>

  <button
    onClick={() => router.push("/admin/panel/stats")}
    className="bg-[#1A1F2A] border border-[#262B36] text-white py-3 rounded-lg font-medium hover:bg-[#222836] transition"
  >
    📊 Voir les statistiques détaillées
  </button>

</div>
        </div>
      </div>
    </div>
  );
}