import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import ServiceModal from "./service-modal";
import { Plus, Search, Briefcase, DollarSign, Tag, Edit, Share2 } from "lucide-react";
import { Service } from "@shared/schema";

interface ServiceStats {
  total: number;
  promotional: number;
  averagePrice: number;
}

export default function ServicosSection() {
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch service statistics
  const { data: stats } = useQuery<ServiceStats>({
    queryKey: ["/api/stats/services"],
  });

  // Fetch services
  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  // Filter services based on current filters
  const filteredServices = services.filter((service: Service) => {
    const matchesStatus = statusFilter === "all" || 
      (statusFilter === "active" && service.isActive) ||
      (statusFilter === "promotional" && (service.discount || 0) > 0) ||
      (statusFilter === "inactive" && !service.isActive);
    
    const matchesCategory = categoryFilter === "all" || service.category === categoryFilter;
    
    const matchesSearch = searchQuery === "" || 
      service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.description?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesCategory && matchesSearch;
  });

  const openServiceModal = () => {
    setIsServiceModalOpen(true);
  };

  const closeServiceModal = () => {
    setIsServiceModalOpen(false);
  };

  const handleShare = (serviceId: string) => {
    // In a real app, this would generate and copy a public link
    navigator.clipboard.writeText(`${window.location.origin}/services/${serviceId}`);
    // Show toast notification
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-2">Serviços</h1>
              <p className="text-gray-600">Gerencie seu catálogo de serviços</p>
            </div>
            <Button
              onClick={openServiceModal}
              className="mt-4 sm:mt-0 befy-button-primary flex items-center space-x-2"
              data-testid="button-new-service"
            >
              <Plus className="w-5 h-5" />
              <span>Novo Serviço</span>
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="befy-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total de Serviços</p>
                  <p className="text-2xl font-bold text-gray-800" data-testid="text-total-services">
                    {stats?.total || 0}
                  </p>
                </div>
                <div className="bg-blue-100 rounded-full p-3">
                  <Briefcase className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="befy-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Preço Médio</p>
                  <p className="text-2xl font-bold text-green-600" data-testid="text-average-price">
                    R$ {stats?.averagePrice || 0}
                  </p>
                </div>
                <div className="bg-green-100 rounded-full p-3">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="befy-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Em Promoção</p>
                  <p className="text-2xl font-bold text-orange-600" data-testid="text-promotional-services">
                    {stats?.promotional || 0}
                  </p>
                </div>
                <div className="bg-orange-100 rounded-full p-3">
                  <Tag className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="befy-card mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Status Filter */}
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="active">Ativos</SelectItem>
                    <SelectItem value="promotional">Em Promoção</SelectItem>
                    <SelectItem value="inactive">Inativos</SelectItem>
                  </SelectContent>
                </Select>

                {/* Category Filter */}
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[180px]" data-testid="select-category-filter">
                    <SelectValue placeholder="Categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as categorias</SelectItem>
                    <SelectItem value="corte">Corte</SelectItem>
                    <SelectItem value="coloracao">Coloração</SelectItem>
                    <SelectItem value="manicure">Manicure</SelectItem>
                    <SelectItem value="estetica">Estética</SelectItem>
                    <SelectItem value="massagem">Massagem</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Search */}
              <div className="relative">
                <Input
                  placeholder="Buscar serviços..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full lg:w-64"
                  data-testid="input-search-services"
                />
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Services Grid */}
        {filteredServices.length === 0 ? (
          <Card className="befy-card">
            <CardContent className="p-12 text-center">
              <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum serviço encontrado</h3>
              <p className="text-gray-500 mb-6">
                {services.length === 0 
                  ? "Comece criando seu primeiro serviço para que os clientes possam agendar"
                  : "Tente ajustar os filtros para encontrar os serviços desejados"
                }
              </p>
              {services.length === 0 && (
                <Button
                  onClick={openServiceModal}
                  className="befy-button-primary"
                  data-testid="button-create-first-service"
                >
                  Criar primeiro serviço
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service: Service) => (
              <Card key={service.id} className="befy-card overflow-hidden">
                {/* Service image placeholder */}
                <div className="h-48 bg-gray-200 relative">
                  <div className="w-full h-full bg-gradient-to-r from-gray-200 to-gray-300 flex items-center justify-center">
                    <Briefcase className="w-12 h-12 text-gray-400" />
                  </div>
                  <div className="absolute top-2 right-2">
                    <Badge 
                      variant={service.isActive ? "default" : "secondary"}
                      className={service.isActive ? "bg-green-100 text-green-800" : ""}
                    >
                      {service.isActive ? "Ativo" : "Inativo"}
                    </Badge>
                  </div>
                </div>
                
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-800 truncate">
                      {service.name}
                    </h3>
                    <div className="text-right ml-4">
                      <div className="flex items-center space-x-1">
                        {(service.discount || 0) > 0 && (
                          <p className="text-sm text-gray-500 line-through">
                            R$ {parseFloat(service.price).toFixed(2)}
                          </p>
                        )}
                        <p className="text-lg font-bold text-[#FF6B6B]">
                          R$ {((parseFloat(service.price) * (100 - (service.discount || 0))) / 100).toFixed(2)}
                        </p>
                      </div>
                      <p className="text-sm text-gray-500">{service.duration}min</p>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {service.description || "Sem descrição"}
                  </p>
                  
                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    <Badge variant="outline" className="text-xs">
                      {service.category}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {service.allowMultipleClients ? `Até ${service.maxClients} pessoas` : "Individual"}
                    </Badge>
                    {(service.discount || 0) > 0 && (
                      <Badge className="bg-orange-100 text-orange-700 text-xs">
                        {service.discount}% OFF
                      </Badge>
                    )}
                  </div>
                  
                  {/* Actions */}
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      className="flex-1 befy-button-primary"
                      data-testid={`button-edit-service-${service.id}`}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleShare(service.id)}
                      data-testid={`button-share-service-${service.id}`}
                    >
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Service Modal */}
        <ServiceModal
          isOpen={isServiceModalOpen}
          onClose={closeServiceModal}
        />
      </div>
    </div>
  );
}
