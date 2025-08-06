import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus } from "lucide-react";

type DayOfWeek = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

interface WorkSchedule {
  id: string;
  dayOfWeek: DayOfWeek;
  isWorking: boolean;
  startTime: string | null;
  endTime: string | null;
}

interface BreakTime {
  id: string;
  workScheduleId: string;
  name: string;
  startTime: string;
  endTime: string;
}

const daysOfWeekMap = {
  monday: "Segunda",
  tuesday: "Terça",
  wednesday: "Quarta",
  thursday: "Quinta",
  friday: "Sexta",
  saturday: "Sábado",
  sunday: "Domingo",
};

export default function ExpedienteSection() {
  const [mode, setMode] = useState<"add" | "remove">("add");
  const [newBreak, setNewBreak] = useState({ name: "", startTime: "", endTime: "" });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch work schedules
  const { data: workSchedules = [] } = useQuery<WorkSchedule[]>({
    queryKey: ["/api/work-schedules"],
  });

  // Create or update work schedule mutation
  const updateScheduleMutation = useMutation({
    mutationFn: async (schedule: Partial<WorkSchedule> & { dayOfWeek: DayOfWeek }) => {
      const existing = workSchedules.find(s => s.dayOfWeek === schedule.dayOfWeek);
      
      if (existing) {
        const response = await fetch(`/api/work-schedules/${existing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(schedule),
        });
        if (!response.ok) throw new Error("Failed to update schedule");
        return response.json();
      } else {
        const response = await fetch("/api/work-schedules", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(schedule),
        });
        if (!response.ok) throw new Error("Failed to create schedule");
        return response.json();
      }
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Horário de trabalho atualizado!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/work-schedules"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Add break time mutation
  const addBreakMutation = useMutation({
    mutationFn: async (breakData: { workScheduleId: string; name: string; startTime: string; endTime: string }) => {
      const response = await fetch(`/api/work-schedules/${breakData.workScheduleId}/breaks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: breakData.name,
          startTime: breakData.startTime,
          endTime: breakData.endTime,
        }),
      });
      if (!response.ok) throw new Error("Failed to add break");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Pausa adicionada com sucesso!",
      });
      setNewBreak({ name: "", startTime: "", endTime: "" });
      queryClient.invalidateQueries({ queryKey: ["/api/work-schedules"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleWorkingToggle = (dayOfWeek: DayOfWeek, isWorking: boolean) => {
    updateScheduleMutation.mutate({
      dayOfWeek,
      isWorking,
      startTime: isWorking ? "08:00" : null,
      endTime: isWorking ? "18:00" : null,
    });
  };

  const handleTimeChange = (dayOfWeek: DayOfWeek, field: "startTime" | "endTime", value: string) => {
    const schedule = workSchedules.find(s => s.dayOfWeek === dayOfWeek);
    if (schedule) {
      updateScheduleMutation.mutate({
        dayOfWeek,
        isWorking: schedule.isWorking,
        startTime: field === "startTime" ? value : schedule.startTime,
        endTime: field === "endTime" ? value : schedule.endTime,
      });
    }
  };

  const handleAddBreak = () => {
    if (!newBreak.name || !newBreak.startTime || !newBreak.endTime) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos da pausa",
        variant: "destructive",
      });
      return;
    }

    // For simplicity, add break to Monday's schedule (in real app, user would select day)
    const mondaySchedule = workSchedules.find(s => s.dayOfWeek === "monday");
    if (mondaySchedule) {
      addBreakMutation.mutate({
        workScheduleId: mondaySchedule.id,
        ...newBreak,
      });
    }
  };

  // Generate time options in 15-minute intervals
  const generateTimeOptions = () => {
    const options = [];
    for (let hour = 6; hour <= 22; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const time = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
        options.push(time);
      }
    }
    return options;
  };

  const timeOptions = generateTimeOptions();

  return (
    <div className="p-4 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-2">Expediente</h1>
          <p className="text-gray-600">Configure seus dias e horários de trabalho</p>
        </div>

        {/* Work Schedule Configuration */}
        <Card className="befy-card mb-8">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">Configuração de Horários</h3>
            
            {/* Mode Toggle */}
            <div className="flex items-center space-x-4 mb-6 p-4 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Modo:</span>
              <RadioGroup value={mode} onValueChange={(value) => setMode(value as "add" | "remove")}>
                <div className="flex items-center space-x-4">
                  <Label className="flex items-center space-x-2" htmlFor="mode-add">
                    <RadioGroupItem value="add" id="mode-add" />
                    <span className="text-sm text-gray-700">Adicionar horários</span>
                  </Label>
                  <Label className="flex items-center space-x-2" htmlFor="mode-remove">
                    <RadioGroupItem value="remove" id="mode-remove" />
                    <span className="text-sm text-gray-700">Remover horários</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Days of Week */}
            <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
              {(Object.keys(daysOfWeekMap) as DayOfWeek[]).map((dayOfWeek) => {
                const schedule = workSchedules.find(s => s.dayOfWeek === dayOfWeek);
                const isWorking = schedule?.isWorking || false;

                return (
                  <div 
                    key={dayOfWeek} 
                    className={`border border-gray-200 rounded-lg p-4 ${!isWorking ? 'bg-gray-50' : ''}`}
                  >
                    <h4 className="font-medium text-gray-800 mb-3 text-center">
                      {daysOfWeekMap[dayOfWeek]}
                    </h4>
                    
                    <div className="flex items-center justify-center mb-3">
                      <Checkbox
                        id={`working-${dayOfWeek}`}
                        checked={isWorking}
                        onCheckedChange={(checked) => handleWorkingToggle(dayOfWeek, !!checked)}
                        data-testid={`checkbox-working-${dayOfWeek}`}
                      />
                      <Label htmlFor={`working-${dayOfWeek}`} className="ml-2 text-sm text-gray-600">
                        Trabalhar
                      </Label>
                    </div>
                    
                    {isWorking && (
                      <div className="space-y-2">
                        <div className="flex flex-col space-y-1">
                          <Label className="text-xs text-gray-500">Início</Label>
                          <Select
                            value={schedule?.startTime || "08:00"}
                            onValueChange={(value) => handleTimeChange(dayOfWeek, "startTime", value)}
                          >
                            <SelectTrigger className="text-sm" data-testid={`select-start-${dayOfWeek}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {timeOptions.map((time) => (
                                <SelectItem key={time} value={time}>{time}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex flex-col space-y-1">
                          <Label className="text-xs text-gray-500">Fim</Label>
                          <Select
                            value={schedule?.endTime || "18:00"}
                            onValueChange={(value) => handleTimeChange(dayOfWeek, "endTime", value)}
                          >
                            <SelectTrigger className="text-sm" data-testid={`select-end-${dayOfWeek}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {timeOptions.map((time) => (
                                <SelectItem key={time} value={time}>{time}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    {!isWorking && (
                      <p className="text-xs text-gray-500 text-center">Dia de folga</p>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Break Times Configuration */}
        <Card className="befy-card mb-8">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">Pausas e Intervalos</h3>
            
            <div className="space-y-4">
              {/* Add new break form */}
              <div className="flex items-center space-x-4 p-4 border-2 border-dashed border-gray-300 rounded-lg">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-1">Descrição</Label>
                    <Input
                      placeholder="Ex: Almoço"
                      value={newBreak.name}
                      onChange={(e) => setNewBreak(prev => ({ ...prev, name: e.target.value }))}
                      data-testid="input-break-name"
                    />
                  </div>
                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-1">Início</Label>
                    <Select
                      value={newBreak.startTime}
                      onValueChange={(value) => setNewBreak(prev => ({ ...prev, startTime: value }))}
                    >
                      <SelectTrigger data-testid="select-break-start">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeOptions.map((time) => (
                          <SelectItem key={time} value={time}>{time}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-1">Fim</Label>
                    <Select
                      value={newBreak.endTime}
                      onValueChange={(value) => setNewBreak(prev => ({ ...prev, endTime: value }))}
                    >
                      <SelectTrigger data-testid="select-break-end">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeOptions.map((time) => (
                          <SelectItem key={time} value={time}>{time}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button
                  onClick={handleAddBreak}
                  disabled={addBreakMutation.isPending}
                  className="befy-button-primary flex items-center space-x-2"
                  data-testid="button-add-break"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            className="befy-button-primary px-8 py-3"
            disabled={updateScheduleMutation.isPending}
            data-testid="button-save-schedule"
          >
            {updateScheduleMutation.isPending ? "Salvando..." : "Salvar Configurações"}
          </Button>
        </div>
      </div>
    </div>
  );
}
