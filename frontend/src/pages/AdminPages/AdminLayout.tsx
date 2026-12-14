import { useState } from "react";
import { Outlet } from "react-router";
import Sidebar from "../../components/AdminComponents/Sidebar";
import Topbar from "../../components/AdminComponents/Topbar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// (1) -> change icons
// (2) -> only valid students can become candidates
// (3) -> add candidate button should show valid students list to choose from
// (4) -> remove candidate provider

const adminQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // data considered fresh for 60s
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <QueryClientProvider client={adminQueryClient}>
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
          <Topbar
            onMenu={() => setSidebarOpen(true)}
          />
          <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </QueryClientProvider>
  );
}
