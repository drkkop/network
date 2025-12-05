// frontend/app/login/page.jsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";
import PageWrapper from "@/components/PageWrapper";
import Button from "@/components/Button";

export default function LoginPage() {
  const { login, isAuthenticated, loaded } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loaded && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [loaded, isAuthenticated, router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(email, password);
      toast.success("Connexion réussie ✅");
      router.replace("/dashboard");
    } catch {
      setError("Email ou mot de passe incorrect");
      toast.error("Identifiants incorrects ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper>
      <div className="min-h-screen w-full flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#11141A] border border-[#262B36] rounded-xl p-6 shadow-glow text-white">
          <h1 className="text-2xl font-bold mb-6 text-center">Connexion</h1>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`mt-1 w-full px-4 py-2 rounded-lg bg-[#0B0E13] border ${
                  error ? "border-red-500" : "border-[#262B36]"
                } focus:border-violet outline-none`}
                placeholder="exemple@mail.com"
              />
            </div>

            <div>
              <label className="text-sm text-gray-400">Mot de passe</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`mt-1 w-full px-4 py-2 rounded-lg bg-[#0B0E13] border ${
                  error ? "border-red-500" : "border-[#262B36]"
                } focus:border-violet outline-none`}
                placeholder="••••••••"
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Connexion..." : "Se connecter"}
            </Button>
          </form>
        </div>
      </div>
    </PageWrapper>
  );
}