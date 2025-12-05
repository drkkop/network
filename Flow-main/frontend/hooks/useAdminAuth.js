// frontend/hooks/useAdminAuth.js
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export function useAdminAuth() {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const [loaded, setLoaded] = useState(false);

  /** ✅ Fetch admin depuis cookie */
  const fetchAdmin = useCallback(async () => {
    try {
      const res = await api.get("/api/admin/me", { withCredentials: true });
      setAdmin(res.data.user);
    } catch {
      setAdmin(null);
    } finally {
      setLoaded(true);
    }
  }, []);

  /** ✅ Initial load */
  useEffect(() => {
    fetchAdmin();
  }, [fetchAdmin]);

  /** ✅ Login admin */
  const login = useCallback(async (email, password) => {
    await api.post(
      "/api/admin/login",
      { email, password },
      { withCredentials: true }
    );

    await fetchAdmin(); // refresh admin data
    router.replace("/admin/panel");
  }, [fetchAdmin, router]);

  /** ✅ Logout admin */
  const logout = useCallback(async () => {
    try {
      await api.post("/api/admin/logout", {}, { withCredentials: true });
    } catch {}

    setAdmin(null);
    router.replace("/admin/login");
  }, [router]);

  return {
    admin,
    isAuthenticated: !!admin,
    loaded,
    login,
    logout,
    fetchAdmin
  };
}