// frontend/hooks/useStats.js
"use client";
import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

export const PERIODS = {
  TODAY: "today",
  YESTERDAY: "yesterday",
  WEEK: "last_7_days",
  FULL_WEEK: "full_week",
};

export function useStats(initialPeriod = PERIODS.TODAY) {
  const { user, loaded } = useAuth();

  const [period, setPeriod] = useState(initialPeriod);
  const [data, setData] = useState({ clicks: 0, conversions: 0, earnings: 0 });
  const [weekData, setWeekData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      const res = await api.get("/api/stats", {
        params: { period },
        withCredentials: true, 
      });

      if (period === PERIODS.FULL_WEEK) {
        setWeekData(res.data.weekData || []);
      }
      setData(res.data.data || {});
    } catch (error) {
      console.log("Stat load error", error);
    }
    setLoading(false);
  }, [period, user]);

  useEffect(() => {
    if (loaded && user) fetchStats();
  }, [loaded, user, period, fetchStats]);

  return { period, setPeriod, data, weekData, loading };
}