import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertServiceSchema } from "@shared/schema";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Upload, X } from "lucide-react";

interface ServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  service?: any; // For editing existing services
}

const serviceFormSchema = insertServiceSchema.extend({
  price: z.string().min(1, "Preço é obrigatório"),
  duration: z.string().min(1, "Duração é obrigatória"),
  discount: z.string().optional(),
  maxClients: z.string().optional(),
  preparationTime: z.string().optional(),
  cleanupTime: z.string().optional(),
});

type ServiceFormData = z.infer<typeof serviceFormSchema>;

export default function ServiceModal({ isOpen, onClose, service }: ServiceModalProps) {
  const [allowMultipleClients, setAllowMultipleClients] = useState(service?.allowMultipleClients || false);
  const [requiresPreparation, setRequiresPreparation] = useState(
    (service?.preparationTime && service.preparationTime > 0) || 
    (service?.cleanupTime && service.cleanupTime > 0) || 
    false
  );
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form setup
  const form = useForm<ServiceFormData>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      name: service?.name || "",
      category: service?.category || "",
      description: service?.description || "",
      price: service?.price ? parseFloat(service.price).toString() : "",
      duration: service?.duration ? service.duration.toString() : "",
      discount: service?.discount ? service.discount.toString() : "0",
      allowMultipleClients: service?.allowMultipleClients || false,
      maxClients: service?.maxClients ? service.maxClients.toString() : "2",
      preparationTime: service?.preparationTime ? service.preparationTime.toString() : "0",
      cleanupTime: service?.cleanupTime ? service.cleanupTime.toString() : "0",
      imageUrl: service?.imageUrl || "",
      isActive: service?.isActive !== undefined ? service.isActive : true,
    },
  });

  // Create/Update service mutation
  const saveServiceMutation = useMutation({
    mutationFn: async (data: ServiceFormData) => {
      const serviceData = {
        ...data,
        price: parseFloat(data.price),
        duration: parseInt(data.duration),
        discount: data.discount ? parseInt(data.discount) : 0,
        maxClients: allowMultipleClients ? parseInt(data.maxClients || "2") : 1,
        preparationTime: requiresPreparation ? parseInt(data.preparationTime || "0") : 0,
        cleanupTime: requiresPreparation ? parseInt(data.cleanupTime || "0") : 0,
      };

      if (service) {
        // Update existing service
        const response = await fetch(`/api/services/${service.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(serviceData),
        });
        if (!response.ok) throw new Error("Failed to update service");
        return response.json();
      } else {
        // Create new service
        const response = await fetch("/api/services", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(serviceData),
        });
        if (!response.ok) throw new Error("Failed to create service");
        return response.json();
      }
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: service ? "Serviço atualizado com sucesso!" : "Serviço criado com sucesso!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/services"] });
      handleClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    form.reset();
    setAllowMultipleClients(false);
    setRequiresPreparation(false);
    onClose();
  };

  const handleSubmit = (data: ServiceFormData) => {
    saveServiceMutation.mutate(data);
  };

  // Generate duration options (15 min intervals up to 8 hours)
  const durationOptions = [];
  for (let minutes = 15; minutes <= 480; minutes += 15) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const label = hours > 0 
      ? `${hours}h${mins > 0 ? ` ${mins}min` : ''}`
      : `${minutes} min`;
    durationOptions.push({ value: minutes.toString(), label });
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{service ? "Editar Serviço" : "Novo Serviço"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Serviço *
              </Label>
              <Input
                id="name"
                placeholder="Ex: Corte Feminino"
                className="befy-input"
                data-testid="input-service-name"
                {...form.register("name")}
              />
              {form.formState.errors.name && (
                <p className="text-sm text-red-600 mt-1">{form.formState.errors.name.message}</p>
              )}
            </div>
            
            <div>
              <Label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                Categoria *
              </Label>
              <Select
                value={form.watch("category")}
                onValueChange={(value) => form.setValue("category", value as any)}
              >
                <SelectTrigger className="befy-input" data-testid="select-service-category">
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="corte">Corte</SelectItem>
                  <SelectItem value="coloracao">Coloração</SelectItem>
                  <SelectItem value="manicure">Manicure</SelectItem>
                  <SelectItem value="estetica">Estética</SelectItem>
                  <SelectItem value="massagem">Massagem</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.category && (
                <p className="text-sm text-red-600 mt-1">{form.formState.errors.category.message}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Descrição
            </Label>
            <Textarea
              id="description"
              rows={3}
              placeholder="Descreva o serviço, técnicas utilizadas, benefícios..."
              className="befy-input"
              data-testid="textarea-service-description"
              {...form.register("description")}
            />
          </div>

          {/* Price and Duration */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div>
              <Label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                Preço (R$) *
              </Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                className="befy-input"
                data-testid="input-service-price"
                {...form.register("price")}
              />
              {form.formState.errors.price && (
                <p className="text-sm text-red-600 mt-1">{form.formState.errors.price.message}</p>
              )}
            </div>
            
            <div>
              <Label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-2">
                Duração *
              </Label>
              <Select
                value={form.watch("duration")}
                onValueChange={(value) => form.setValue("duration", value)}
              >
                <SelectTrigger className="befy-input" data-testid="select-service-duration">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {durationOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.duration && (
                <p className="text-sm text-red-600 mt-1">{form.formState.errors.duration.message}</p>
              )}
            </div>
            
            <div>
              <Label htmlFor="discount" className="block text-sm font-medium text-gray-700 mb-2">
                Desconto (%)
              </Label>
              <Input
                id="discount"
                type="number"
                min="0"
                max="100"
                placeholder="0"
                className="befy-input"
                data-testid="input-service-discount"
                {...form.register("discount")}
              />
            </div>
          </div>

          {/* Advanced Settings */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-medium text-gray-800 mb-4">Configurações Avançadas</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Multiple Clients */}
              <div>
                <div className="flex items-center space-x-3 mb-4">
                  <Checkbox
                    id="allowMultipleClients"
                    checked={allowMultipleClients}
                    onCheckedChange={(checked) => {
                      setAllowMultipleClients(!!checked);
                      form.setValue("allowMultipleClients", !!checked);
                    }}
                    data-testid="checkbox-multiple-clients"
                  />
                  <Label htmlFor="allowMultipleClients" className="text-sm font-medium text-gray-700">
                    Permitir múltiplos clientes
                  </Label>
                </div>
                
                {allowMultipleClients && (
                  <div>
                    <Label htmlFor="maxClients" className="block text-sm font-medium text-gray-700 mb-2">
                      Máximo de clientes
                    </Label>
                    <Select
                      value={form.watch("maxClients")}
                      onValueChange={(value) => form.setValue("maxClients", value)}
                    >
                      <SelectTrigger className="befy-input" data-testid="select-max-clients">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2">2 clientes</SelectItem>
                        <SelectItem value="3">3 clientes</SelectItem>
                        <SelectItem value="4">4 clientes</SelectItem>
                        <SelectItem value="5">5 clientes</SelectItem>
                        <SelectItem value="6">6 clientes</SelectItem>
                        <SelectItem value="8">8 clientes</SelectItem>
                        <SelectItem value="10">10 clientes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              
              {/* Preparation Time */}
              <div>
                <div className="flex items-center space-x-3 mb-4">
                  <Checkbox
                    id="requiresPreparation"
                    checked={requiresPreparation}
                    onCheckedChange={(checked) => setRequiresPreparation(!!checked)}
                    data-testid="checkbox-requires-preparation"
                  />
                  <Label htmlFor="requiresPreparation" className="text-sm font-medium text-gray-700">
                    Requer tempo de preparação
                  </Label>
                </div>
                
                {requiresPreparation && (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="preparationTime" className="block text-sm font-medium text-gray-700 mb-2">
                        Preparação (min)
                      </Label>
                      <Select
                        value={form.watch("preparationTime")}
                        onValueChange={(value) => form.setValue("preparationTime", value)}
                      >
                        <SelectTrigger className="befy-input" data-testid="select-preparation-time">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">Sem preparação</SelectItem>
                          <SelectItem value="15">15 min</SelectItem>
                          <SelectItem value="30">30 min</SelectItem>
                          <SelectItem value="45">45 min</SelectItem>
                          <SelectItem value="60">60 min</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="cleanupTime" className="block text-sm font-medium text-gray-700 mb-2">
                        Limpeza (min)
                      </Label>
                      <Select
                        value={form.watch("cleanupTime")}
                        onValueChange={(value) => form.setValue("cleanupTime", value)}
                      >
                        <SelectTrigger className="befy-input" data-testid="select-cleanup-time">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">Sem limpeza</SelectItem>
                          <SelectItem value="15">15 min</SelectItem>
                          <SelectItem value="30">30 min</SelectItem>
                          <SelectItem value="45">45 min</SelectItem>
                          <SelectItem value="60">60 min</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Imagem do Serviço</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <div className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="text-sm"
                  data-testid="button-upload-image"
                >
                  Escolher arquivo
                </Button>
              </div>
              <p className="mt-2 text-xs text-gray-500">PNG, JPG até 5MB</p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              data-testid="button-cancel-service"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={saveServiceMutation.isPending}
              className="befy-button-primary"
              data-testid="button-save-service"
            >
              {saveServiceMutation.isPending 
                ? "Salvando..." 
                : service 
                ? "Atualizar Serviço" 
                : "Criar Serviço"
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
