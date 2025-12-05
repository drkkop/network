// frontend/hooks/useAdminUsers.js
"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useAdminAuth } from "@/hooks/useAdminAuth";

export function useAdminUsers() {
  const { logout } = useAdminAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function fetchUsers() {
      try {
        const res = await api.get("/api/admin/users", { withCredentials: true });
        if (mounted) setUsers(res.data.users || []);
      } catch (err) {
        console.error("Erreur fetch users", err);

        if (err?.response?.status === 401 || err?.response?.status === 403) {
          logout();
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchUsers();
    return () => (mounted = false);
  }, []);

  return { users, loading };
}