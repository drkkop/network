// frontend/hooks/useAdminStats.js
"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";

export function useAdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/api/admin/stats", { withCredentials: true });
        setStats(res.data);
      } catch (err) {
        console.error("Erreur stats admin:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return { stats, loading };
}