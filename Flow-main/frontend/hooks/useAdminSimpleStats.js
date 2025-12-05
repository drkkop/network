// frontend/hooks/useAdminSimpleStats.js
"use client";
import useSWR from "swr";
import { api } from "@/lib/api";

// ✅ fetch via cookies
const fetcher = async (url) => {
  const res = await api.get(url, { withCredentials: true });
  return res.data;
};

export function useAdminSimpleStats() {
  const { data, error, isLoading } = useSWR("/api/admin/simple-stats", fetcher);

  return {
    stats: data,
    loading: isLoading,
    error
  };
}