// frontend/hooks/useAuth.js
"use client";

import { api } from "@/lib/api";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

export function useAuth() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loaded, setLoaded] = useState(false);

  // ✅ Récupère user depuis le backend via cookie
  const fetchMe = useCallback(async () => {
    try {
      const res = await api.get("/api/auth/me", { withCredentials: true });
      setUser(res.data.user);
    } catch (err) {
      setUser(null);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  // ✅ Login : cookie est géré côté backend
  const login = useCallback(async (email, password) => {
    await api.post("/api/auth/login", { email, password }, { withCredentials: true });
    await fetchMe();
  }, [fetchMe]);

  // ✅ Logout : on appelle l'API pour supprimer cookie
  const logout = useCallback(async () => {
  try {
    await api.post("/api/auth/logout", {}, { withCredentials: true });
  } catch (e) {
    console.warn("Logout error (ignored)", e);
  }

  setUser(null);
  router.replace("/login");
}, [router]);

  return {
    user,
    loaded,
    isAuthenticated: !!user,
    login,
    logout
  };
}