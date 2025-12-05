// frontend/app/admin/components/AdminUsersTable.jsx
"use client";

export default function AdminUsersTable({ users }) {
  return (
    <div className="mt-4">

      {/* ✅ MOBILE : Cards */}
      <div className="lg:hidden space-y-3">
        {users.map((u) => (
          <div
            key={u.id}
            className="bg-[#11141A] border border-[#262B36] rounded-xl p-4"
          >
            <div className="text-sm">
              <p className="font-medium text-white">{u.email}</p>
              <p className="text-gray-400 text-xs mt-1">Sub: {u.sub3}</p>
              <p className="text-gray-400 text-xs">Role: {u.role === "admin" ? "Admin" : "Affiliate"}</p>
              <p className="text-xs mt-2">
                {u.active ? (
                  <span className="text-green-400 font-semibold">● ACTIVE</span>
                ) : (
                  <span className="text-red-400 font-semibold">● DISABLED</span>
                )}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ✅ DESKTOP : Table */}
      <div className="hidden lg:block overflow-hidden bg-[#11141A] border border-[#262B36] rounded-xl shadow-card">
        <table className="w-full text-left text-sm text-gray-300">
          <thead className="bg-[#11141A] text-gray-400 uppercase text-xs border-b border-[#262B36]">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Sub 3</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-[#1A1E26] hover:bg-[#12161F] transition">
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{u.sub3}</td>
                <td className="px-4 py-3">
                  {u.role === "admin" ? "🛡 Admin" : "👤 Affiliate"}
                </td>
                <td className="px-4 py-3">
                  {u.active ? (
                    <span className="text-green-400 text-xs font-semibold">● ACTIVE</span>
                  ) : (
                    <span className="text-red-400 text-xs font-semibold">● DISABLED</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}