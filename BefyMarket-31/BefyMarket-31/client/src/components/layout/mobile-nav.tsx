import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Calendar, Clock, Briefcase, Menu } from "lucide-react";

type Section = "agenda" | "expediente" | "servicos" | "dashboard" | "clientes" | "faturamento" | "mensagens";

interface MobileNavProps {
  activeSection: Section;
  onSectionChange: (section: Section) => void;
  onMenuToggle: () => void;
}

const mobileNavItems = [
  { id: "agenda" as Section, label: "Agenda", icon: Calendar },
  { id: "expediente" as Section, label: "Expediente", icon: Clock },
  { id: "servicos" as Section, label: "Serviços", icon: Briefcase },
];

export default function MobileNav({ activeSection, onSectionChange, onMenuToggle }: MobileNavProps) {
  return (
    <div className="lg:hidden">
      {/* Mobile Top Bar */}
      <div className="bg-white shadow-sm border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={onMenuToggle}
          className="text-gray-600 hover:text-gray-900"
          data-testid="button-mobile-menu"
        >
          <Menu className="w-6 h-6" />
        </Button>
        <h1 className="text-xl font-semibold text-gray-800">Befy</h1>
        <div className="w-6"></div> {/* Spacer for centering */}
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 z-40">
        <div className="flex justify-around">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onSectionChange(item.id)}
                className={cn(
                  "flex flex-col items-center py-2 px-3 transition-colors",
                  activeSection === item.id
                    ? "text-[#FF6B6B]"
                    : "text-gray-500"
                )}
                data-testid={`mobile-nav-${item.id}`}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span className="text-xs">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
