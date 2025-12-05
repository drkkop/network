// frontend/app/admin/components/CreateAffiliateForm.jsx
"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { api } from "@/lib/api";
import Button from "../../../components/Button";

export default function CreateAffiliateForm({ onSuccess }) {
  const { logout } = useAdminAuth(); // au cas ou token expire

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sub3, setSub3] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post(
        "/api/admin/users",
        { email, password, sub_id: sub3 },
        { withCredentials: true } // ✅ envoie cookie admin
      );

      toast.success("Affilié créé ✅");
      onSuccess();
      setEmail("");
      setPassword("");
      setSub3("");

    } catch (e) {
      if (e?.response?.status === 401) {
        toast.error("Session expirée, veuillez vous reconnecter");
        logout();
        return;
      }

      console.error(e);
      toast.error("Erreur lors de la création ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleCreate} className="space-y-4 text-white">
      <div>
        <label className="text-sm text-gray-400">Email</label>
        <input
          className="mt-1 w-full px-4 py-2 rounded bg-[#0B0E13] border border-[#262B36] focus:border-violet outline-none"
          value={email} 
          onChange={e => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="text-sm text-gray-400">Mot de passe</label>
        <input
          type="password"
          className="mt-1 w-full px-4 py-2 rounded bg-[#0B0E13] border border-[#262B36] focus:border-violet outline-none"
          value={password} 
          onChange={e => setPassword(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="text-sm text-gray-400">Sub 3 (Exemple: biggy)</label>
        <input
          className="mt-1 w-full px-4 py-2 rounded bg-[#0B0E13] border border-[#262B36] focus:border-violet outline-none"
          value={sub3} 
          onChange={e => setSub3(e.target.value)}
          required
        />
      </div>

      <Button disabled={loading} className="w-full">
        {loading ? "Création..." : "Créer l'affilié"}
      </Button>
    </form>
  );
}