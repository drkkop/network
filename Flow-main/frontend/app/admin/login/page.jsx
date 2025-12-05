// frontend/app/admin/login/page.jsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import toast from "react-hot-toast";
import PageWrapper from "@/components/PageWrapper";
import Button from "@/components/Button";
import { api } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const { isAuthenticated, loaded, fetchAdmin } = useAdminAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loaded && isAuthenticated) {
      router.replace("/admin/panel");
    }
  }, [loaded, isAuthenticated, router]);

  if (!loaded) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api.post(
        "/api/admin/login",
        { email, password },
        { withCredentials: true }
      );

      await fetchAdmin(); // ← charge l'admin depuis /me

      toast.success("Connexion réussie ✅");
      router.replace("/admin/panel");
    } catch (err) {
      setError("Identifiants incorrects");
      toast.error("Email ou mot de passe invalide ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper>
      <div className="min-h-screen w-full flex items-center justify-center px-4 py-8 sm:py-0">
        <div className="w-full max-w-md bg-[#11141A] border border-[#262B36] rounded-xl p-6 text-white">
          <h1 className="text-2xl font-semibold mb-6 text-center">Admin — Connexion</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              placeholder="admin@exemple.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-4 py-2 rounded-lg bg-[#0B0E13] border ${
                error ? "border-red-500" : "border-[#262B36]"
              }`}
              required
            />

            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-4 py-2 rounded-lg bg-[#0B0E13] border ${
                error ? "border-red-500" : "border-[#262B36]"
              }`}
              required
            />

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <Button className="w-full" disabled={loading}>
              {loading ? "Connexion..." : "Se connecter"}
            </Button>
          </form>
        </div>
      </div>
    </PageWrapper>
  );
}