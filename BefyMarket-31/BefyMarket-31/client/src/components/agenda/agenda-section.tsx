/**
 * Componente principal da seção Agenda do sistema Befy.
 * 
 * Responsável por:
 * - Exibir estatísticas de agendamentos (confirmados/pendentes)
 * - Mostrar calendário interativo com navegação por mês
 * - Listar agendamentos do dia selecionado
 * - Filtrar agendamentos por período e tipo de serviço
 * - Integrar com modal de criação de novos agendamentos
 * 
 * Este componente serve como hub central para gestão de agendamentos,
 * permitindo aos profissionais visualizar e gerenciar sua agenda diária.
 */

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, CheckCircle, Clock, Plus } from "lucide-react";
import AppointmentModal from "./appointment-modal";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Service } from "@shared/schema";

interface AppointmentStats {
  confirmed: number;
  pending: number;
}

export default function AgendaSection() {
  // Estado para data selecionada no calendário - inicia com data atual
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  // Estado para controlar visibilidade do modal de novo agendamento
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  
  // Estado para filtro de período ativo - "day", "week" ou "month"
  const [periodFilter, setPeriodFilter] = useState("day");
  
  // Estado para filtro de tipo de serviço - "all" ou ID específico do serviço
  const [serviceFilter, setServiceFilter] = useState("all");

  // Query para buscar estatísticas de agendamentos (total confirmados e pendentes)
  // Usado nos cards de resumo no topo da seção
  const { data: stats } = useQuery<AppointmentStats>({
    queryKey: ["/api/stats/appointments"],
  });

  // Query para buscar agendamentos da data selecionada
  // Atualiza automaticamente quando selectedDate muda
  const { data: appointments = [] } = useQuery({
    queryKey: ["/api/appointments", format(selectedDate, "yyyy-MM-dd")],
    queryFn: async () => {
      const response = await fetch(`/api/appointments?date=${format(selectedDate, "yyyy-MM-dd")}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch appointments");
      return response.json();
    },
  });

  // Query para buscar lista de serviços disponíveis
  // Usado no filtro de tipo de serviço
  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  // Gera array com todos os dias do mês atual da data selecionada
  // Usado para renderizar o grid do calendário
  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  /**
   * Verifica se um dia específico tem agendamentos
   * @param day - Data a ser verificada
   * @returns boolean - true se há agendamentos neste dia
   */
  const dayHasAppointments = (day: Date) => {
    return appointments.some((apt: any) => isSameDay(parseISO(apt.appointmentDate), day));
  };

  /**
   * Manipulador de clique em data do calendário
   * Atualiza a data selecionada e recarrega agendamentos
   * @param date - Nova data selecionada
   */
  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
  };

  /**
   * Abre o modal de criação de novo agendamento
   */
  const openAppointmentModal = () => {
    setIsAppointmentModalOpen(true);
  };

  /**
   * Fecha o modal de agendamento e limpa estados internos
   */
  const closeAppointmentModal = () => {
    setIsAppointmentModalOpen(false);
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-2">Agenda</h1>
          <p className="text-gray-600">Gerencie todos os seus agendamentos</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="befy-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Agendamentos Confirmados</p>
                  <p className="text-3xl font-bold text-green-600" data-testid="text-confirmed-count">
                    {stats?.confirmed || 0}
                  </p>
                </div>
                <div className="bg-green-100 rounded-full p-3">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="befy-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Agendamentos Pendentes</p>
                  <p className="text-3xl font-bold text-orange-600" data-testid="text-pending-count">
                    {stats?.pending || 0}
                  </p>
                </div>
                <div className="bg-orange-100 rounded-full p-3">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Actions */}
        <Card className="befy-card mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Period Filter */}
                <Select value={periodFilter} onValueChange={setPeriodFilter}>
                  <SelectTrigger className="w-[180px]" data-testid="select-period-filter">
                    <SelectValue placeholder="Período" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Hoje</SelectItem>
                    <SelectItem value="week">Esta semana</SelectItem>
                    <SelectItem value="month">Este mês</SelectItem>
                  </SelectContent>
                </Select>

                {/* Service Type Filter */}
                <Select value={serviceFilter} onValueChange={setServiceFilter}>
                  <SelectTrigger className="w-[180px]" data-testid="select-service-filter">
                    <SelectValue placeholder="Tipo de serviço" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os serviços</SelectItem>
                    {services.map((service: Service) => (
                      <SelectItem key={service.id} value={service.id}>
                        {service.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={openAppointmentModal}
                className="befy-button-primary flex items-center space-x-2"
                data-testid="button-new-appointment"
              >
                <Plus className="w-5 h-5" />
                <span>Novo Agendamento</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calendar Sidebar */}
          <Card className="befy-card">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Calendário</h3>
              
              {/* Implementação do calendário interativo com navegação mensal */}
              <div className="calendar-widget">
                {/* Cabeçalho do calendário com navegação e nome do mês */}
                <div className="flex items-center justify-between mb-4">
                  {/* Botão para mês anterior */}
                  <button
                    onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1))}
                    className="text-gray-600 hover:text-gray-800"
                    data-testid="button-prev-month"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
                    </svg>
                  </button>
                  {/* Nome do mês e ano atual em português */}
                  <h4 className="text-lg font-medium text-gray-800" data-testid="text-current-month">
                    {format(selectedDate, "MMMM yyyy", { locale: ptBR })}
                  </h4>
                  {/* Botão para próximo mês */}
                  <button
                    onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1))}
                    className="text-gray-600 hover:text-gray-800"
                    data-testid="button-next-month"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                    </svg>
                  </button>
                </div>

                {/* Grid do calendário em formato 7x(semanas) */}
                <div className="grid grid-cols-7 gap-1 text-center text-sm">
                  {/* Cabeçalho com dias da semana */}
                  {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => (
                    <div key={day} className="p-2 text-gray-500 font-medium">
                      {day}
                    </div>
                  ))}

                  {/* Renderização dos dias do mês com estados visuais:
                      - Hoje: fundo #FF6B6B (cor primária Befy)
                      - Selecionado: fundo #FFB5B5 (cor secundária) 
                      - Com agendamentos: fundo vermelho claro
                      - Normal: sem cor especial
                  */}
                  {calendarDays.map((day) => {
                    const isToday = isSameDay(day, new Date());
                    const isSelected = isSameDay(day, selectedDate);
                    const hasAppointments = dayHasAppointments(day);

                    return (
                      <button
                        key={day.toString()}
                        onClick={() => handleDateClick(day)}
                        className={`p-2 hover:bg-gray-100 rounded transition-colors ${
                          isToday
                            ? "bg-[#FF6B6B] text-white"
                            : isSelected
                            ? "bg-[#FFB5B5] text-[#FF6B6B]"
                            : hasAppointments
                            ? "bg-red-100 text-red-600"
                            : ""
                        }`}
                        data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
                      >
                        {format(day, "d")}
                      </button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-[#FF6B6B] rounded"></div>
                    <span className="text-gray-600">Hoje</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-100 border border-red-300 rounded"></div>
                    <span className="text-gray-600">Com agendamentos</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Schedule Display */}
          <div className="lg:col-span-2">
            <Card className="befy-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-800">Agenda do Dia</h3>
                  <p className="text-sm text-gray-600" data-testid="text-selected-date">
                    {format(selectedDate, "d 'de' MMMM, yyyy", { locale: ptBR })}
                  </p>
                </div>

                {/* Lista de agendamentos do dia selecionado */}
                <div className="space-y-2">
                  {appointments.length === 0 ? (
                    /* Estado vazio quando não há agendamentos */
                    <div className="text-center py-8">
                      <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Nenhum agendamento para esta data</p>
                      <Button
                        onClick={openAppointmentModal}
                        className="mt-4 befy-button-primary"
                        data-testid="button-create-first-appointment"
                      >
                        Criar primeiro agendamento
                      </Button>
                    </div>
                  ) : (
                    /* Renderização de cada agendamento com cores baseadas no status:
                       - Pendente: fundo laranja claro (bg-orange-50)
                       - Confirmado: fundo branco
                       - Indicador de status: bolinha colorida (verde/laranja/cinza)
                    */
                    appointments.map((appointment: any) => (
                      <div
                        key={appointment.id}
                        className={`flex items-center space-x-4 p-3 border border-gray-200 rounded-lg ${
                          appointment.status === 'pending' ? 'bg-orange-50' : 'bg-white'
                        }`}
                        data-testid={`appointment-${appointment.id}`}
                      >
                        {/* Horário do agendamento */}
                        <div className="w-16 text-sm font-medium text-gray-600">
                          {appointment.startTime}
                        </div>
                        {/* Informações do cliente e serviço */}
                        <div className="flex-1 flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            {/* Indicador visual de status */}
                            <div
                              className={`w-3 h-3 rounded-full ${
                                appointment.status === 'confirmed'
                                  ? 'bg-green-500'
                                  : appointment.status === 'pending'
                                  ? 'bg-orange-500'
                                  : 'bg-gray-500'
                              }`}
                            />
                            {/* Nome do cliente e serviço */}
                            <span className="font-medium text-gray-800">
                              {appointment.clientName} - {appointment.service?.name || 'Serviço'}
                              {appointment.status === 'pending' && (
                                <span className="text-orange-600"> (Pendente)</span>
                              )}
                            </span>
                          </div>
                          {/* Duração do serviço */}
                          <span className="text-sm text-gray-500">
                            {appointment.service?.duration || 30}min
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Appointment Modal */}
        <AppointmentModal
          isOpen={isAppointmentModalOpen}
          onClose={closeAppointmentModal}
          selectedDate={selectedDate}
        />
      </div>
    </div>
  );
}
