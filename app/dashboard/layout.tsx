import AppSidebar from "@/components/app-sidebar";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-background" suppressHydrationWarning>
      <AppSidebar />
      <main
        className="lg:pl-64 transition-all duration-300"
        suppressHydrationWarning
      >
        <div
          className="p-3 pt-16 sm:p-4 sm:pt-16 lg:p-8 lg:pt-8"
          suppressHydrationWarning
        >
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
