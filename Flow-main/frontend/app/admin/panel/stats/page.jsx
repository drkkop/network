"use client";

import { useState, useEffect } from "react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useAdminSimpleStats } from "@/hooks/useAdminSimpleStats";
import { useAdminAnalytics } from "@/hooks/useAdminAnalytics";
import { useRouter } from "next/navigation";

import AdminSidebar from "../../components/AdminSidebar";
import AdminHeader from "../../components/AdminHeader";
import AdminMobileMenu from "../../components/AdminMobileMenu";

import Loader from "@/components/Loader";
import Card from "@/components/Card";
import ChartLineNeon from "@/components/ChartLineNeon";

import { FiUsers, FiTrendingUp, FiDollarSign, FiAward } from "react-icons/fi";

export default function AdminSimpleStatsPage() {
  const { loaded, isAuthenticated } = useAdminAuth();
  const router = useRouter();
  const { stats, loading } = useAdminSimpleStats("all");

  const [tab, setTab] = useState("global");

  useEffect(() => {
    if (loaded && !isAuthenticated) router.replace("/admin/login");
  }, [loaded, isAuthenticated]);

  if (!loaded || loading) return <Loader />;
  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen bg-[#0B0E13] text-white overflow-x-hidden">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-x-hidden">
        <AdminHeader />
        <div className="lg:hidden"><AdminMobileMenu /></div>

        <div className="p-6 space-y-6 pb-24 overflow-x-hidden w-full">

          <h1 className="text-2xl font-bold">Statistiques 📊</h1>

          {/* ✅ Onglets */}
          <div className="flex gap-3 border-b border-[#262B36] pb-2">
            <button
              onClick={() => setTab("global")}
              className={`px-4 py-2 rounded-lg ${
                tab === "global" ? "bg-violet text-white" : "bg-[#161B22] text-gray-400"
              }`}
            >
              Global
            </button>

            <button
              onClick={() => setTab("affiliates")}
              className={`px-4 py-2 rounded-lg ${
                tab === "affiliates" ? "bg-violet text-white" : "bg-[#161B22] text-gray-400"
              }`}
            >
              Affiliés
            </button>
          </div>

          {tab === "global" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card title="Affiliés totaux" value={stats?.totalAffiliates ?? 0} icon={<FiUsers />} />
                <Card title="Affiliés actifs" value={stats?.activeAffiliates ?? 0} icon={<FiUsers />} />
                <Card title="Conversions totales" value={stats?.totalConversions ?? 0} icon={<FiTrendingUp />} />
                <Card title="Gains totaux affiliés" value={`${stats?.totalAffiliateEarnings ?? 0}$`} icon={<FiDollarSign />} />
              </div>

              {stats?.topAffiliate && (
                <div className="bg-[#11141A] p-4 rounded-xl border border-[#262B36]">
                  <p className="flex items-center gap-3 text-lg">
                    <FiAward className="text-yellow-400" /> 
                    Top affilié : <strong>{stats.topAffiliate.email}</strong> — {stats.topAffiliate.conv} conversions
                  </p>
                </div>
              )}

              <AdminGlobalChart />
            </>
          )}

          {tab === "affiliates" && <AdminAffiliatesTab />}

        </div>
      </div>
    </div>
  );
}

/* ===============================
   COURBE GLOBALE
================================ */
function AdminGlobalChart() {
  const [period, setPeriod] = useState("last_7_days");
  const [metric, setMetric] = useState("clicks");
  const { global, loading } = useAdminAnalytics(period);

  if (!global) return null;

  const labels = global.labels ?? [];
  const values = metric === "clicks"
    ? global.clicks
    : metric === "conversions"
    ? global.conversions
    : global.earnings;

  return (
    <div className="mt-8 space-y-4">
      <div className="flex gap-2">
        {["last_7_days", "last_30_days"].map((p) => (
          <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-2 rounded-lg text-sm ${
            period === p ? "bg-violet text-white" : "bg-[#161B22] text-gray-400"
          }`}>
            {p === "last_7_days" && "7 jours"}
            {p === "last_30_days" && "30 jours"}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        {["clicks","conversions","earnings"].map((m) => (
          <button key={m} onClick={() => setMetric(m)} className={`px-3 py-2 rounded-lg text-sm ${
            metric === m ? "bg-violet text-white" : "bg-[#161B22] text-gray-400"
          }`}>
            {m === "clicks" && "Clics"}
            {m === "conversions" && "Conversions"}
            {m === "earnings" && "Revenus"}
          </button>
        ))}
      </div>

      <div className="h-[320px]">
        {loading ? <p className="text-gray-500">Chargement...</p> : 
          <ChartLineNeon labels={labels} dataValues={values} metric={metric} />}
      </div>
    </div>
  );
}

/* ===============================
   ONGLET STATISTIQUES AFFILIÉS
================================ */
function AdminAffiliatesTab() {
  const { affiliates, loading } = useAdminAnalytics("last_7_days");
  const [search, setSearch] = useState("");

  // state tri
  const [sortField, setSortField] = useState("conversions");
  const [sortDirection, setSortDirection] = useState("desc");

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const sorted = [...(affiliates ?? [])]
    .filter(a =>
      a.email.toLowerCase().includes(search.toLowerCase()) ||
      (a.sub3 || "").toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const av = a[sortField] ?? 0;
      const bv = b[sortField] ?? 0;
      return sortDirection === "asc" ? av - bv : bv - av;
    });

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <input
        placeholder="Rechercher affilié (email / sub3)"
        className="w-full px-4 py-2 rounded-lg bg-[#0B0E13] border border-[#262B36] focus:border-violet outline-none"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="overflow-x-auto rounded-xl border border-[#262B36] bg-[#11141A]">
        <table className="w-full text-sm text-gray-300">
          <thead className="bg-[#161B22] text-gray-400 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Sub3</th>

              {[
                ["clicks", "Clics"],
                ["conversions", "Conv."],
                ["conversion_rate", "Taux"],
                ["earnings", "Revenus"],
              ].map(([key, label]) => (
                <th
                  key={key}
                  className="px-4 py-3 cursor-pointer select-none"
                  onClick={() => toggleSort(key)}
                >
                  {label}{" "}
                  {sortField === key && (
                    <span className="text-violet ml-1">{sortDirection === "asc" ? "▲" : "▼"}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {sorted.map(a => (
              <tr key={a.id} className="border-b border-[#262B36] hover:bg-[#12161F]">
                <td className="px-4 py-3">{a.email}</td>
                <td className="px-4 py-3">{a.sub3 ?? "-"}</td>
                <td className="px-4 py-3">{a.clicks}</td>
                <td className="px-4 py-3">{a.conversions}</td>
                <td className="px-4 py-3">{a.conversion_rate}%</td>
                <td className="px-4 py-3">${a.earnings}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}