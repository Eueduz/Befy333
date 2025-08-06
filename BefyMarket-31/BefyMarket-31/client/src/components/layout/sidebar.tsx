import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Calendar,
  Clock,
  Briefcase,
  BarChart3,
  Users,
  DollarSign,
  MessageCircle,
  LogOut,
  Menu,
} from "lucide-react";

type Section = "agenda" | "expediente" | "servicos" | "dashboard" | "clientes" | "faturamento" | "mensagens";

interface SidebarProps {
  activeSection: Section;
  onSectionChange: (section: Section) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const navigationItems = [
  { id: "agenda" as Section, label: "Agenda", icon: Calendar, active: true },
  { id: "expediente" as Section, label: "Expediente", icon: Clock, active: true },
  { id: "servicos" as Section, label: "Serviços", icon: Briefcase, active: true },
];

const comingSoonItems = [
  { id: "dashboard" as Section, label: "Dashboard", icon: BarChart3, active: false },
  { id: "clientes" as Section, label: "Clientes", icon: Users, active: false },
  { id: "faturamento" as Section, label: "Faturamento", icon: DollarSign, active: false },
  { id: "mensagens" as Section, label: "Mensagens", icon: MessageCircle, active: false },
];

export default function Sidebar({ activeSection, onSectionChange, isOpen, onToggle }: SidebarProps) {
  const { user, logoutMutation } = useAuth();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 bg-gradient-to-r from-[#FF6B6B] to-[#E55555]">
            <h1 className="text-2xl font-bold text-white">Befy</h1>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {/* Active navigation items */}
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSectionChange(item.id);
                    // Close mobile sidebar when item is selected
                    if (window.innerWidth < 1024) {
                      onToggle();
                    }
                  }}
                  className={cn(
                    "w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors",
                    activeSection === item.id
                      ? "bg-[#FF6B6B] text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                  data-testid={`nav-${item.id}`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.label}
                </button>
              );
            })}

            {/* Coming soon section */}
            <div className="border-t border-gray-200 pt-4 mt-4">
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-3 px-4">
                Em breve
              </p>
              
              {comingSoonItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    disabled
                    className="w-full flex items-center px-4 py-3 text-left text-gray-400 cursor-not-allowed opacity-50"
                    data-testid={`nav-${item.id}-disabled`}
                  >
                    <Icon className="w-5 h-5 mr-3" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* User Profile */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-[#FF6B6B] rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">
                  {user?.name || "Usuário"}
                </p>
                <p className="text-xs text-gray-500 truncate">Profissional</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="text-gray-400 hover:text-gray-600"
                data-testid="button-logout"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
