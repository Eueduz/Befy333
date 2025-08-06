/**
 * Modal de criação de novos agendamentos - Wizard de 3 etapas.
 * 
 * Responsável por:
 * - Coletar dados do cliente (etapa 1)
 * - Permitir seleção de serviço (etapa 2) 
 * - Definir data e horário do agendamento (etapa 3)
 * - Validar dados usando Zod schemas
 * - Enviar agendamento para API e atualizar cache local
 * 
 * Implementa navegação sequencial entre etapas com validação
 * e feedback visual para o usuário durante o processo.
 */

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAppointmentSchema, Service } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { generateTimeSlots } from "@/lib/time-utils";

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date;
}

// Tipo para controlar as 3 etapas do wizard
type Step = 1 | 2 | 3;

// Schema estendido para incluir campos de data/hora como strings
const appointmentFormSchema = insertAppointmentSchema.extend({
  appointmentDate: z.string(),
  startTime: z.string(),
  endTime: z.string(),
});

type AppointmentFormData = z.infer<typeof appointmentFormSchema>;

export default function AppointmentModal({ isOpen, onClose, selectedDate }: AppointmentModalProps) {
  // Estado para controlar qual etapa do wizard está ativa (1, 2 ou 3)
  const [currentStep, setCurrentStep] = useState<Step>(1);
  
  // Estado para armazenar ID do serviço selecionado na etapa 2
  const [selectedService, setSelectedService] = useState<string>("");
  
  // Estado para armazenar horário selecionado na etapa 3 (formato "HH:mm")
  const [selectedTime, setSelectedTime] = useState<string>("");
  
  // Hook para exibir notificações toast
  const { toast } = useToast();
  
  // Cliente para invalidar cache após criar agendamento
  const queryClient = useQueryClient();

  // Query para buscar lista de serviços disponíveis
  // Habilitada apenas quando modal está aberto para otimizar performance
  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ["/api/services"],
    enabled: isOpen,
  });

  // Configuração do formulário com validação Zod
  // Valores padrão incluem data selecionada e status "pending"
  const form = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      clientName: "",
      clientPhone: "",
      clientEmail: "",
      clientCpf: "",
      serviceId: "",
      appointmentDate: format(selectedDate, "yyyy-MM-dd"),
      startTime: "",
      endTime: "",
      status: "pending",
    },
  });

  // Mutation para criar novo agendamento
  // Envia dados para API e gerencia estados de sucesso/erro
  const createAppointmentMutation = useMutation({
    mutationFn: async (data: AppointmentFormData) => {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create appointment");
      return response.json();
    },
    onSuccess: () => {
      // Exibe toast de sucesso
      toast({
        title: "Sucesso",
        description: "Agendamento criado com sucesso!",
      });
      // Invalida cache para recarregar dados atualizados
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/appointments"] });
      handleClose();
    },
    onError: (error: Error) => {
      // Exibe toast de erro
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  /**
   * Fecha modal e limpa todos os estados internos
   * Reseta formulário e volta para primeira etapa
   */
  const handleClose = () => {
    setCurrentStep(1);
    setSelectedService("");
    setSelectedTime("");
    form.reset();
    onClose();
  };

  /**
   * Avança para próxima etapa do wizard
   * Máximo até etapa 3
   */
  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep((prev) => (prev + 1) as Step);
    }
  };

  /**
   * Volta para etapa anterior do wizard
   * Mínimo etapa 1
   */
  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as Step);
    }
  };

  /**
   * Manipula seleção de serviço na etapa 2
   * Atualiza estado local e campo do formulário
   * @param serviceId - ID do serviço selecionado
   */
  const handleServiceSelect = (serviceId: string) => {
    setSelectedService(serviceId);
    form.setValue("serviceId", serviceId);
  };

  /**
   * Manipula seleção de horário na etapa 3
   * Calcula automaticamente horário de fim baseado na duração do serviço
   * @param time - Horário no formato "HH:mm"
   */
  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    form.setValue("startTime", time);
    
    // Calcula horário de fim baseado na duração do serviço selecionado
    const service = services.find((s: Service) => s.id === selectedService);
    if (service) {
      const startTime = new Date(`2000-01-01T${time}:00`);
      const endTime = new Date(startTime.getTime() + service.duration * 60000);
      form.setValue("endTime", format(endTime, "HH:mm"));
    }
  };

  /**
   * Submete formulário final para criação do agendamento
   * @param data - Dados validados do formulário
   */
  const handleSubmit = (data: AppointmentFormData) => {
    createAppointmentMutation.mutate(data);
  };

  // Gera horários disponíveis em intervalos de 15 minutos (08:00 às 18:00)
  // Versão simplificada - em produção verificaria conflitos com agendamentos existentes
  const timeSlots = generateTimeSlots();

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo Agendamento</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* ETAPA 1: Coleta de dados pessoais do cliente
              Campos obrigatórios: nome e telefone
              Campos opcionais: email e CPF
          */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Etapa 1: Dados do Cliente</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="clientName" className="block text-sm font-medium text-gray-700 mb-2">
                    Nome *
                  </Label>
                  <Input
                    id="clientName"
                    placeholder="Nome do cliente"
                    data-testid="input-client-name"
                    {...form.register("clientName")}
                  />
                  {form.formState.errors.clientName && (
                    <p className="text-sm text-red-600 mt-1">{form.formState.errors.clientName.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="clientPhone" className="block text-sm font-medium text-gray-700 mb-2">
                    WhatsApp *
                  </Label>
                  <Input
                    id="clientPhone"
                    type="tel"
                    placeholder="(11) 99999-9999"
                    data-testid="input-client-phone"
                    {...form.register("clientPhone")}
                  />
                  {form.formState.errors.clientPhone && (
                    <p className="text-sm text-red-600 mt-1">{form.formState.errors.clientPhone.message}</p>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="clientEmail" className="block text-sm font-medium text-gray-700 mb-2">
                    E-mail
                  </Label>
                  <Input
                    id="clientEmail"
                    type="email"
                    placeholder="email@exemplo.com"
                    data-testid="input-client-email"
                    {...form.register("clientEmail")}
                  />
                </div>
                <div>
                  <Label htmlFor="clientCpf" className="block text-sm font-medium text-gray-700 mb-2">
                    CPF
                  </Label>
                  <Input
                    id="clientCpf"
                    placeholder="000.000.000-00"
                    data-testid="input-client-cpf"
                    {...form.register("clientCpf")}
                  />
                </div>
              </div>
              
              <div className="flex justify-end">
                <Button
                  type="button"
                  onClick={handleNext}
                  disabled={!form.watch("clientName") || !form.watch("clientPhone")}
                  className="befy-button-primary"
                  data-testid="button-next-step-1"
                >
                  Próximo
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* ETAPA 2: Seleção de serviço
              Renderiza lista de serviços com RadioGroup
              Mostra nome, duração e preço de cada serviço
              Aplica estilo visual para serviço selecionado
          */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Etapa 2: Escolha do Serviço</h3>
              
              <RadioGroup value={selectedService} onValueChange={handleServiceSelect}>
                <div className="space-y-3">
                  {services.map((service: Service) => (
                    <Label
                      key={service.id}
                      htmlFor={service.id}
                      className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                      data-testid={`service-option-${service.id}`}
                    >
                      <RadioGroupItem value={service.id} id={service.id} className="sr-only" />
                      <div className="flex-1 flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-800">{service.name}</p>
                          <p className="text-sm text-gray-600">{service.duration} minutos</p>
                        </div>
                        <p className="text-lg font-semibold text-[#FF6B6B]">
                          R$ {parseFloat(service.price).toFixed(2)}
                        </p>
                      </div>
                    </Label>
                  ))}
                </div>
              </RadioGroup>
              
              <div className="flex justify-between">
                <Button
                  type="button"
                  onClick={handlePrev}
                  variant="outline"
                  data-testid="button-prev-step-2"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
                <Button
                  type="button"
                  onClick={handleNext}
                  disabled={!selectedService}
                  className="befy-button-primary"
                  data-testid="button-next-step-2"
                >
                  Próximo
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* ETAPA 3: Seleção de data e horário
              Exibe data selecionada (readonly) 
              Grid de horários disponíveis em intervalos de 15min
              Calcula automaticamente horário de fim baseado na duração do serviço
          */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Etapa 3: Data e Horário</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Date Display */}
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">Data</Label>
                  <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
                    {format(selectedDate, "d 'de' MMMM, yyyy")}
                  </div>
                </div>
                
                {/* Time Slots */}
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">Horário Disponível</Label>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                    {timeSlots.map((time) => (
                      <Button
                        key={time}
                        type="button"
                        variant={selectedTime === time ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleTimeSelect(time)}
                        className={`text-sm ${
                          selectedTime === time 
                            ? "bg-[#FF6B6B] text-white border-[#FF6B6B]" 
                            : "hover:bg-[#FF6B6B] hover:text-white hover:border-[#FF6B6B]"
                        }`}
                        data-testid={`time-slot-${time}`}
                      >
                        {time}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between">
                <Button
                  type="button"
                  onClick={handlePrev}
                  variant="outline"
                  data-testid="button-prev-step-3"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
                <Button
                  type="submit"
                  disabled={!selectedTime || createAppointmentMutation.isPending}
                  className="befy-button-primary"
                  data-testid="button-create-appointment"
                >
                  {createAppointmentMutation.isPending ? "Criando..." : "Criar Agendamento"}
                </Button>
              </div>
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
