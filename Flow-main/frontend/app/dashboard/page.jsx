// frontend/app/dashboard/page.jsx
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PageWrapper from "@/components/PageWrapper";
import Card from "@/components/Card";
import Loader from "@/components/Loader";
import { useStats, PERIODS } from "@/hooks/useStats";
import { useAuth } from "@/hooks/useAuth";
import { FiTrendingUp, FiUserCheck, FiShoppingBag } from "react-icons/fi";
import ChartLineNeon from "@/components/ChartLineNeon";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loaded, isAuthenticated } = useAuth();
  const { period, setPeriod, data, weekData, loading } = useStats(PERIODS.FULL_WEEK);
  const [metric, setMetric] = useState("clicks");

  // ✅ Redirection si pas connecté
  useEffect(() => {
    if (loaded && !isAuthenticated) {
      router.replace("/login");
    }
  }, [loaded, isAuthenticated, router]);

  // ✅ Attente: auth non chargée ou stats en cours
  if (!loaded || loading) return <Loader />;

  const labels = weekData.map(d =>
    new Date(d.date).toLocaleDateString("fr-FR", { weekday: "short" })
  );
  const values = weekData.map(d => Math.max(0, d[metric]));

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between">
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>

          <div className="flex gap-2 mt-2">
            {["today","yesterday","last_7_days"].map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-2 rounded-lg text-sm 
                  ${period === p ? "bg-violet text-white" : "bg-[#161B22] text-gray-400"}`}
              >
                {p === "today" ? "Aujourd'hui" :
                 p === "yesterday" ? "Hier" :
                 "7 jours"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card title="Clics" value={data.clicks} icon={<FiTrendingUp />} />
          <Card title="Conversions" value={data.conversions} icon={<FiUserCheck />} />
          <Card title="Revenus" value={`${data?.earnings ?? 0} $`} icon={<FiShoppingBag />} />
        </div>

        <div className="flex gap-2">
          {["clicks","conversions","earnings"].map(m => (
            <button
              key={m}
              onClick={() => setMetric(m)}
              className={`px-3 py-2 rounded-lg text-sm 
                ${metric === m ? "bg-violet text-white" : "bg-[#161B22] text-gray-400"}`}
            >
              {m === "clicks" ? "Clics" :
               m === "conversions" ? "Conversions" :
               "Revenus"}
            </button>
          ))}
        </div>

        <div className="h-[320px]">
          <ChartLineNeon labels={labels} dataValues={values} />
        </div>
      </div>
    </PageWrapper>
  );
}