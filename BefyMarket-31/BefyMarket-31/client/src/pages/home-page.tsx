import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import Sidebar from "@/components/layout/sidebar";
import MobileNav from "@/components/layout/mobile-nav";
import AgendaSection from "@/components/agenda/agenda-section";
import ExpedienteSection from "@/components/expediente/expediente-section";
import ServicosSection from "@/components/servicos/servicos-section";

type Section = "agenda" | "expediente" | "servicos" | "dashboard" | "clientes" | "faturamento" | "mensagens";

export default function HomePage() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState<Section>("agenda");
  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Only show professional sections for now
  if (user?.userType !== "professional") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Área do Cliente</h1>
          <p className="text-gray-600">Em desenvolvimento...</p>
        </div>
      </div>
    );
  }

  const renderActiveSection = () => {
    switch (activeSection) {
      case "agenda":
        return <AgendaSection />;
      case "expediente":
        return <ExpedienteSection />;
      case "servicos":
        return <ServicosSection />;
      default:
        return (
          <div className="p-4 lg:p-8">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
              </h1>
              <p className="text-gray-600">Esta seção está em desenvolvimento...</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar for desktop */}
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        isOpen={isMobileSidebarOpen}
        onToggle={() => setMobileSidebarOpen(!isMobileSidebarOpen)}
      />

      {/* Mobile navigation */}
      <MobileNav
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        onMenuToggle={() => setMobileSidebarOpen(!isMobileSidebarOpen)}
      />

      {/* Main content */}
      <div className="lg:ml-64 pb-16 lg:pb-0">
        {renderActiveSection()}
      </div>
    </div>
  );
}
