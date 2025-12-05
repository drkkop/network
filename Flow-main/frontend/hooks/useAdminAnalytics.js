"use client";

import useSWR from "swr";
import { api } from "@/lib/api";

// fetcher avec cookies admin
const fetcher = async (url) => {
  const res = await api.get(url, { withCredentials: true });
  return res.data;
};

export const PERIODS_ADMIN = {
  TODAY: "today",
  YESTERDAY: "yesterday",
  LAST_7_DAYS: "last_7_days",
  LAST_30_DAYS: "last_30_days",
};

export function useAdminAnalytics(period = PERIODS_ADMIN.LAST_7_DAYS) {
  const query = `/api/admin/analytics?period=${period}`;

  const { data, error, isLoading, mutate } = useSWR(query, fetcher, {
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    shouldRetryOnError: false,
  });

  return {
    loading: isLoading,
    error,
    refresh: mutate, // manual refresh
    range: data?.range,
    global: data?.global,
    affiliates: data?.affiliates ?? [],
  };
}