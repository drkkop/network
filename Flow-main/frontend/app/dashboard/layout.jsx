// frontend/app/dashboard/layout.jsx
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";

export default function DashboardLayout({ children }) {
  return (
    <div className="bg-[#0B0E13] min-h-screen w-full flex">
      <Sidebar />

      {/* content padding left to not hide behind sidebar */}
      <div className="flex-1 md:ml-20 w-full">
        <MobileNav />

        <main className="p-6 pt-16 md:pt-6">
          {children}
        </main>
      </div>
    </div>
  );
}