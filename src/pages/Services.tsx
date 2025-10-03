import { useState, useEffect } from 'react';
import { Plus, Edit2, ToggleLeft, ToggleRight, Clock, DollarSign, X, MapPin, Lightbulb, Car, CheckCircle, XCircle, } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { showSuccessToast, showErrorToast } from '@/utils/toast';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import apiClient from '@/lib/api';
import type { Service, CreateServiceRequest, UpdateServiceRequest, ApiError } from '@/types/api';
import { ServiceCategory, PetSize } from '@/types/api';

interface ServiceFormData {
    name: string;
    description: string;
    category: ServiceCategory | '';
    durationMinutes: string;
    maxDistance: string;
    prices: {
        SMALL: string;
        MEDIUM: string;
        LARGE: string;
    };
}

// Mapeamento de categorias para nomes amigáveis
const SERVICE_CATEGORY_LABELS: Record<ServiceCategory, string> = {
    [ServiceCategory.BANHO]: 'Banho',
    [ServiceCategory.TOSA]: 'Tosa',
    [ServiceCategory.CONSULTAS]: 'Consultas',
    [ServiceCategory.EXAMES]: 'Exames',
    [ServiceCategory.VACINAÇÃO]: 'Vacinação',
    [ServiceCategory.CIRURGIA]: 'Cirurgia',
    [ServiceCategory.HOTELARIA]: 'Hotelaria',
    [ServiceCategory.PASSEIO]: 'Passeio',
    [ServiceCategory.TAXI_PET]: 'Transporte',
    [ServiceCategory.SPA]: 'Spa'
};

// Helper function to get friendly category name
const getCategoryDisplayName = (category: ServiceCategory): string => {
    return SERVICE_CATEGORY_LABELS[category] || category;
};

const Services = () => {
    const [services, setServices] = useState<Service[]>([]);
    const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingService, setEditingService] = useState<Service | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState<ServiceFormData>({
        name: '',
        description: '',
        category: '',
        durationMinutes: '',
        maxDistance: '',
        prices: {
            SMALL: '',
            MEDIUM: '',
            LARGE: ''
        }
    });
    
   const handleDeleteService = async () => {
  if (!serviceToDelete) {
    showErrorToast('Nenhum serviço selecionado');
    return;
  }

  try {
    await apiClient.deleteService(serviceToDelete.id);
    showSuccessToast('Serviço excluído com sucesso!');
    await loadServices();
  } catch (error) {
    const apiError = error as ApiError;
    showErrorToast('Erro ao excluir serviço');
  } finally {
    setIsDeleteDialogOpen(false);
    setServiceToDelete(null);
  }
};

    const categories = Object.values(ServiceCategory);
    const petSizes = Object.values(PetSize);

    // Load services on mount
    useEffect(() => {
        loadServices();
    }, []);

    // Handle ESC key for closing modal
    useEffect(() => {
        const handleEscKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && isDialogOpen) {
                setIsDialogOpen(false);
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [isDialogOpen]);

    const loadServices = async () => {
        try {
            setIsLoading(true);
            const response = await apiClient.getMyServices();
            setServices(response);
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao carregar serviços');
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            category: '',
            durationMinutes: '',
            maxDistance: '',
            prices: {
                SMALL: '',
                MEDIUM: '',
                LARGE: ''
            }
        });
        setEditingService(null);
    };

    
    const handleAddService = () => {
        resetForm();
        setIsDialogOpen(true);
    };

    const handleEditService = (service: Service) => {
        setEditingService(service);

        // Map prices by pet size
        const priceMap: Record<PetSize, string> = {
            [PetSize.SMALL]: '',
            [PetSize.MEDIUM]: '',
            [PetSize.LARGE]: ''
        };

        service.prices.forEach(price => {
            priceMap[price.petSize] = price.price.toString();
        });

        setFormData({
            name: service.name,
            description: service.description || '',
            category: service.category,
            durationMinutes: service.durationMinutes?.toString() || '',
            maxDistance: service.maxDistance?.toString() || '',
            prices: {
                SMALL: priceMap[PetSize.SMALL],
                MEDIUM: priceMap[PetSize.MEDIUM],
                LARGE: priceMap[PetSize.LARGE]
            }
        });
        setIsDialogOpen(true);
    };

    const handleSaveService = async () => {
        if (!formData.name || !formData.category) {
            toast.error('Nome e categoria são obrigatórios');
            return;
        }

        // Validate maxDistance for TaxiPet category
        if (formData.category === ServiceCategory.TAXI_PET && (!formData.maxDistance || parseFloat(formData.maxDistance) <= 0)) {
            toast.error('Distância máxima é obrigatória para serviços de TaxiPet');
            return;
        }

        // Check if trying to create a second TAXI_PET service
        if (!editingService && formData.category === ServiceCategory.TAXI_PET) {
            const existingTaxiPetService = services.find(service => service.category === ServiceCategory.TAXI_PET);
            if (existingTaxiPetService) {
                toast.error('Você já possui um serviço de Taxi Pet. Apenas um serviço deste tipo é permitido por estabelecimento.');
                return;
            }
        }

        // Check if trying to change an existing service to TAXI_PET when another TAXI_PET service already exists
        if (editingService && formData.category === ServiceCategory.TAXI_PET && editingService.category !== ServiceCategory.TAXI_PET) {
            const existingTaxiPetService = services.find(service =>
                service.category === ServiceCategory.TAXI_PET && service.id !== editingService.id
            );
            if (existingTaxiPetService) {
                toast.error('Você já possui um serviço de Taxi Pet. Apenas um serviço deste tipo é permitido por estabelecimento.');
                return;
            }
        }

        // Validate that at least one price is set
        const hasAnyPrice = Object.values(formData.prices).some(price => price && parseFloat(price) > 0);
        if (!hasAnyPrice) {
            toast.error('Pelo menos um preço deve ser definido');
            return;
        }

        try {
            setIsSubmitting(true);

            // Prepare prices array
            const prices = petSizes
                .filter(size => {
                    const priceKey = size as keyof typeof formData.prices;
                    const price = formData.prices[priceKey];
                    return price && parseFloat(price) > 0;
                })
                .map(size => ({
                    petSize: size,
                    price: parseFloat(formData.prices[size as keyof typeof formData.prices])
                }));

            if (editingService) {
                // Update existing service
                const updateData: UpdateServiceRequest = {
                    name: formData.name,
                    description: formData.description || undefined,
                    category: formData.category as ServiceCategory,
                    durationMinutes: formData.durationMinutes ? parseInt(formData.durationMinutes) : undefined,
                    maxDistance: formData.maxDistance ? parseFloat(formData.maxDistance) : undefined,
                    prices
                };

                await apiClient.updateService(editingService.id, updateData);
                toast.success('Serviço atualizado com sucesso!');
            } else {
                // Create new service
                const createData: CreateServiceRequest = {
                    name: formData.name,
                    description: formData.description || undefined,
                    category: formData.category as ServiceCategory,
                    durationMinutes: formData.durationMinutes ? parseInt(formData.durationMinutes) : undefined,
                    maxDistance: formData.maxDistance ? parseFloat(formData.maxDistance) : undefined,
                    prices
                };

                await apiClient.createService(createData);
                toast.success('Serviço criado com sucesso!');
            }

            setIsDialogOpen(false);
            resetForm();
            await loadServices();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao salvar serviço');
        } finally {
            setIsSubmitting(false);
        }
    };

    const toggleServiceStatus = async (service: Service) => {
        try {
            await apiClient.toggleServiceStatus(service.id);
            toast.success(`Serviço ${service.isActive ? 'desativado' : 'ativado'} com sucesso!`);
            await loadServices();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao alterar status do serviço');
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(amount);
    };

    const activeServices = services.filter(s => s.isActive).length;

    // Calcular faixa de preços global (menor e maior preço apenas dos serviços ativos)
    const allPrices = services.filter(s => s.isActive).flatMap(s => s.prices.map(p => p.price)).filter(price => !isNaN(price));
    const priceRange = allPrices.length > 0
        ? {
            min: Math.min(...allPrices),
            max: Math.max(...allPrices)
        }
        : { min: 0, max: 0 };

    const formatPriceRange = () => {
        if (allPrices.length === 0) return 'Não definido';
        if (priceRange.min === priceRange.max) return formatCurrency(priceRange.min);
        return `de ${formatCurrency(priceRange.min)} até ${formatCurrency(priceRange.max)}`;
    };

    const getServicePriceRange = (service: Service) => {
        if (service.prices.length === 0) return 'Não definido';

        const prices = service.prices.map(p => p.price).sort((a, b) => a - b);
        const min = prices[0];
        const max = prices[prices.length - 1];

        if (min === max) {
            return formatCurrency(min);
        }

        return `de ${formatCurrency(min)} até ${formatCurrency(max)}`;
    };

    // Separate services into regular services and transport services
    const regularServices = services.filter(service => service.category !== ServiceCategory.TAXI_PET);
    const transportServices = services.filter(service => service.category === ServiceCategory.TAXI_PET);

    // Function to render service table/cards
    const renderServiceSection = (sectionServices: Service[], sectionTitle: string, sectionIcon: React.ReactNode) => {
        if (sectionServices.length === 0) {
            return (
                <div className="text-center py-8 sm:py-12">
                    {sectionIcon}
                    <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">
                        Nenhum serviço de {sectionTitle.toLowerCase()} cadastrado
                    </h3>
                    <p className="text-muted-foreground mb-4 text-sm sm:text-base">
                        Comece criando seu primeiro serviço de {sectionTitle.toLowerCase()}
                    </p>
                    <Button onClick={handleAddService} className="btn-mobile">
                        <Plus size={16} />
                        <span className="text-sm">Criar Serviço</span>
                    </Button>
                </div>
            );
        }

        return (
            <>
                {/* Mobile Cards View */}
                <div className="block sm:hidden space-y-3">
                    {sectionServices.map((service) => (
                        <div key={service.id} className="border border-border rounded-lg p-4">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-base truncate">{service.name}</h3>
                                    <p className="text-sm text-muted-foreground">{getCategoryDisplayName(service.category)}</p>
                                </div>
                                <div className="flex items-center gap-2 ml-2">
                                    <button
                                        onClick={() => toggleServiceStatus(service)}
                                        className="p-1"
                                        title={service.isActive ? 'Desativar serviço' : 'Ativar serviço'}
                                    >
                                        {service.isActive ? (
                                            <ToggleRight className="w-5 h-5 text-green-500" />
                                        ) : (
                                            <ToggleLeft className="w-5 h-5 text-gray-400" />
                                        )}
                                    </button>
                                    <button
                                        onClick={() => handleEditService(service)}
                                        className="p-1 text-muted-foreground hover:text-foreground"
                                        title="Editar serviço"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                      <button
                                            onClick={() => {
                                                setServiceToDelete(service);
                                                setIsDeleteDialogOpen(true);
                                            }}
                                            className=" p-1 text-red-500 hover:text-red-600"
                                            title="Excluir serviço"
                                            >
                                            <X size={16} />
                                        </button>   
                                </div>
                            </div>

                            {service.description && (
                                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                                    {service.description}
                                </p>
                            )}

                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-1 text-muted-foreground">
                                    <Clock size={14} />
                                    <span>{service.durationMinutes || 60} min</span>
                                </div>
                                <div className="flex items-center gap-1 font-medium">
                                    <DollarSign size={14} />
                                    <span>{getServicePriceRange(service)}</span>
                                </div>
                            </div>

                            {service.category === ServiceCategory.TAXI_PET && service.maxDistance && (
                                <div className="mt-2 text-sm text-muted-foreground flex items-center gap-1">
                                    <MapPin size={14} />
                                    <span>Até {service.maxDistance} km</span>
                                </div>
                            )}

                            <div className="mt-3">
                                <Badge variant={service.isActive ? "default" : "secondary"} className="text-xs">
                                    {service.isActive ? 'Ativo' : 'Inativo'}
                                </Badge>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden sm:block overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-sm">Nome</TableHead>
                                <TableHead className="text-sm">Categoria</TableHead>
                                <TableHead className="text-sm">Duração</TableHead>
                                <TableHead className="text-sm">Preços</TableHead>
                                <TableHead className="text-sm">Status</TableHead>
                                <TableHead className="text-sm">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sectionServices.map((service) => (
                                <TableRow key={service.id}>
                                    <TableCell>
                                        <div>
                                            <div className="font-medium text-sm">{service.name}</div>
                                            {service.description && (
                                                <div className="text-xs text-muted-foreground line-clamp-1">
                                                    {service.description}
                                                </div>
                                            )}
                                            {service.category === ServiceCategory.TAXI_PET && service.maxDistance && (
                                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                    <MapPin size={12} />
                                                    <span>Até {service.maxDistance} km</span>
                                                </div>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-sm">{getCategoryDisplayName(service.category)}</TableCell>
                                    <TableCell className="text-sm">
                                        <div className="flex items-center gap-1">
                                            <Clock size={14} />
                                            {service.durationMinutes || 60} min
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-sm font-medium">
                                        {getServicePriceRange(service)}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={service.isActive ? "default" : "secondary"} className="text-xs">
                                            {service.isActive ? 'Ativo' : 'Inativo'}
                                        </Badge>
                                        
                                    </TableCell>
                                    <TableCell>
                                        <div className="relative">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => toggleServiceStatus(service)}
                                                    className="p-1 "
                                                    title={service.isActive ? 'Desativar serviço' : 'Ativar serviço'}
                                                >
                                                    {service.isActive ? (
                                                        <ToggleRight className="w-5 h-5 text-green-500" />
                                                    ) : (
                                                        <ToggleLeft className="w-5 h-5 text-gray-400" />
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() => handleEditService(service)}
                                                    className="p-1 text-muted-foreground hover:text-foreground "
                                                    title="Editar serviço"
                                                >
                                                    <Edit2 size={16} />
                                                </button>

                                               
                                                <button
                                                    onClick={() => {
                                                        setServiceToDelete(service);
                                                        setIsDeleteDialogOpen(true);
                                                    }}
                                                    className=" p-1 text-red-500 hover:text-red-600"
                                                    title="Excluir serviço"
                                                    >
                                                    <X size={16} />
                                                </button>   
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </>
        );
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Carregando serviços...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2">
                        <Plus className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                        Serviços
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                        Gerencie os serviços oferecidos pelo seu negócio
                    </p>
                </div>
                <Button
                    onClick={handleAddService}
                    className="btn-mobile w-full sm:w-auto"
                >
                    <Plus size={16} />
                    <span className="text-sm">Novo Serviço</span>
                </Button>
            </div>

            {/* Check if there are no services at all */}
            {services.length === 0 ? (
                <div className="card-mobile">
                    <div className="text-center py-8 sm:py-12">
                        <Plus className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">
                            Nenhum serviço cadastrado
                        </h3>
                        <p className="text-muted-foreground mb-4 text-sm sm:text-base">
                            Comece criando seu primeiro serviço
                        </p>
                        <Button onClick={handleAddService} className="btn-mobile">
                            <Plus size={16} />
                            <span className="text-sm">Criar Primeiro Serviço</span>
                        </Button>
                    </div>
                </div>
            ) : (
                <>
                    {/* Regular Services Section */}
                    <div className="card-mobile">
                        <div className="flex items-center gap-2 mb-4 p-4 sm:p-6 pb-0">
                            <Plus className="w-5 h-5 text-primary" />
                            <h2 className="text-lg font-semibold text-foreground">Serviços</h2>
                        </div>
                        <div className="p-4 sm:p-6 pt-0">
                            {renderServiceSection(
                                regularServices,
                                "Serviços",
                                <Plus className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto mb-4" />
                            )}
                        </div>
                    </div>

                    {/* Transport Services Section */}
                    <div className="card-mobile">
                        <div className="flex items-center gap-2 mb-4 p-4 sm:p-6 pb-0">
                            <Car className="w-5 h-5 text-primary" />
                            <h2 className="text-lg font-semibold text-foreground">Transporte</h2>
                        </div>
                        <div className="p-4 sm:p-6 pt-0">
                            {renderServiceSection(
                                transportServices,
                                "Transporte",
                                (<Car className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto mb-4" />)
                            )}
                        </div>
                    </div>
                </>
            )}

            {/* Service Form Modal */}
            {isDialogOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden">
                        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                                <Plus size={20} className="sm:w-6 sm:h-6" />
                                <span>{editingService ? 'Editar Serviço' : 'Novo Serviço'}</span>
                            </h2>
                            <button
                                onClick={() => setIsDialogOpen(false)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1"
                            >
                                <X size={20} className="sm:w-6 sm:h-6" />
                            </button>
                        </div>
                        <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(95vh-140px)]">
                            <div className="space-y-4 sm:space-y-6">
                                {/* Nome do Serviço */}
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Nome do Serviço
                                    </Label>
                                    <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="Ex: Banho e Tosa"
                                        className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                    />
                                </div>
                                  
                                {/* Categoria */}
                                <div className="space-y-2">
                                    <Label htmlFor="category" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Categoria
                                    </Label>
                                    <Select
                                        value={formData.category}
                                        onValueChange={(value) => {
                                            const newFormData = { ...formData, category: value as ServiceCategory };
                                            // Clear maxDistance if category is not TaxiPet
                                            if (value !== ServiceCategory.TAXI_PET) {
                                                newFormData.maxDistance = '';
                                            }
                                            setFormData(newFormData);
                                        }}
                                    >
                                        <SelectTrigger className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white">
                                            <SelectValue placeholder="Selecione a categoria" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map(category => (
                                                <SelectItem key={category} value={category} className="text-sm">
                                                    {getCategoryDisplayName(category)}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Duração */}
                                <div className="space-y-2">
                                    <Label htmlFor="duration" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Duração (minutos)
                                    </Label>
                                    <Input
                                        id="duration"
                                        type="number"
                                        value={formData.durationMinutes}
                                        onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
                                        placeholder="60"
                                        className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                    />
                                </div>

                                {/* Distância Máxima - Apenas para TaxiPet */}
                                {formData.category === ServiceCategory.TAXI_PET && (
                                    <div className="space-y-2">
                                        <Label htmlFor="maxDistance" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Distância Máxima (km)
                                        </Label>
                                        <Input
                                            id="maxDistance"
                                            type="number"
                                            step="0.1"
                                            min="0.1"
                                            value={formData.maxDistance}
                                            onChange={(e) => setFormData({ ...formData, maxDistance: e.target.value })}
                                            placeholder="10.0"
                                            className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                        />
                                        <p className="text-xs text-gray-600 dark:text-gray-400">
                                            Distância máxima em quilômetros que o serviço de transporte atende
                                        </p>
                                    </div>
                                )}

                                {/* Preços */}
                                <div className="space-y-3">
                                    <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Preços por Tamanho do Pet
                                    </Label>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="price-small" className="text-xs text-gray-600 dark:text-gray-400">
                                                Pequeno (R$)
                                            </Label>
                                            <Input
                                                id="price-small"
                                                type="number"
                                                step="0.01"
                                                value={formData.prices.SMALL}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    prices: { ...formData.prices, SMALL: e.target.value }
                                                })}
                                                placeholder="50.00"
                                                className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="price-medium" className="text-xs text-gray-600 dark:text-gray-400">
                                                Médio (R$)
                                            </Label>
                                            <Input
                                                id="price-medium"
                                                type="number"
                                                step="0.01"
                                                value={formData.prices.MEDIUM}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    prices: { ...formData.prices, MEDIUM: e.target.value }
                                                })}
                                                placeholder="70.00"
                                                className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="price-large" className="text-xs text-gray-600 dark:text-gray-400">
                                                Grande (R$)
                                            </Label>
                                            <Input
                                                id="price-large"
                                                type="number"
                                                step="0.01"
                                                value={formData.prices.LARGE}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    prices: { ...formData.prices, LARGE: e.target.value }
                                                })}
                                                placeholder="90.00"
                                                className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                            />
                                        </div>
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 p-3 rounded-md">
                                        <div className="flex items-center gap-2">
                                            <Lightbulb size={16} className="text-blue-500 flex-shrink-0" />
                                            <span>Defina pelo menos um preço. Deixe em branco os tamanhos não aplicáveis.</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Descrição */}
                                <div className="space-y-2">
                                    <Label htmlFor="description" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Descrição (opcional)
                                    </Label>
                                    <Textarea
                                        id="description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Descrição detalhada do serviço..."
                                        rows={3}
                                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Botões de Ação */}
                        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 p-4 sm:p-6 border-t border-gray-200 dark:border-gray-700">
                            <button
                                type="button"
                                onClick={() => setIsDialogOpen(false)}
                                disabled={isSubmitting}
                                className="w-full sm:flex-1 py-2 px-4 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 disabled:opacity-50"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSaveService}
                                disabled={isSubmitting}
                                className="w-full sm:flex-1 py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Salvando...
                                    </div>
                                ) : (
                                    editingService ? 'Atualizar Serviço' : 'Criar Serviço'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isDeleteDialogOpen && serviceToDelete && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Confirmar Exclusão
                    </h2>
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
                        Tem certeza que deseja excluir o serviço <strong>{serviceToDelete.name}</strong>?
                    </p>
                    <div className="flex justify-end gap-2">
                        <button
                        onClick={() => {
                            setIsDeleteDialogOpen(false);
                            setServiceToDelete(null);
                        }}
                        className="px-4 py-2 rounded-md border text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                        Cancelar
                        </button>
                        <button
                        onClick={handleDeleteService}
                        className="px-4 py-2 bg-red-500 text-white rounded-md text-sm hover:bg-red-700"
                        >
                        Excluir 
                        </button>
                    </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Services;
