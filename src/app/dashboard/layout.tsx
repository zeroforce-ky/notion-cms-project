import { Sidebar } from "@/components/layout/sidebar";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <Sidebar />
      <main className="w-full max-w-3xl flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
