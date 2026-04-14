"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  AdminHeader,
  StatsOverview,
  FactionManagement,
  TransferManagement,
  NewsManagement,
  RumorManagement,
} from "@/components/admin";
import { useAdminAuth } from "@/hooks/use-admin-auth";

export default function AdminDashboard() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAdminAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/admin/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <AdminHeader />

      <div className="container mx-auto px-4 py-8">
        <StatsOverview />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <FactionManagement />
          <TransferManagement />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <RumorManagement />
          <NewsManagement />
        </div>
      </div>
    </div>
  );
}
