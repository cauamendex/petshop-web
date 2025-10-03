import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ChevronRight, ChevronLeft, Building2, MapPin, Clock, Wrench,
    CheckCircle, Star, Upload, Save, ArrowRight, Play, Trophy, X, Sun, Moon
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from 'next-themes';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useIsMobile } from '@/hooks/use-mobile';
import apiClient from '@/lib/api';
import { BusinessType, ServiceCategory, PetSize } from '@/types/api';
import type { UpdateBusinessRequest, DayOfWeek } from '@/types/api';
import { getColorFromName, getInitials } from '@/utils/colorUtils';

interface OnboardingData {
    // Basic info
    name: string;
    ownerName: string;
    description: string;
    type: BusinessType;
    email: string;
    phone: string;
    logo: string;

    // Address
    address: {
        street: string;
        number: string;
        complement: string;
        neighborhood: string;
        city: string;
        state: string;
        zipCode: string;
    };

    // Operating hours
    operatingHours: {
        [key: string]: {
            isOpen: boolean;
            openTime: string;
            closeTime: string;
        };
    };

    // First service
    service: {
        name: string;
        description: string;
        category: ServiceCategory;
        durationMinutes: number;
        prices: {
            small: number | undefined;
            medium: number | undefined;
            large: number | undefined;
        };
    };
}

interface ViaCepResponse {
    cep: string;
    logradouro: string;
    complemento: string;
    bairro: string;
    localidade: string;
    uf: string;
    erro?: boolean;
}

const businessTypeLabels = {
    [BusinessType.PETSHOP]: 'Pet Shop',
    [BusinessType.VETERINARIA]: 'Veterinária',
    [BusinessType.HOTEL]: 'Hotel',
    [BusinessType.CRECHE]: 'Creche',
    [BusinessType.ADESTRAMENTO]: 'Adestramento',
    [BusinessType.OUTROS]: 'Outros'
};

const dayNames = {
    segunda: 'Segunda-feira',
    terca: 'Terça-feira',
    quarta: 'Quarta-feira',
    quinta: 'Quinta-feira',
    sexta: 'Sexta-feira',
    sabado: 'Sábado',
    domingo: 'Domingo'
};

// Mapeamento de dias em português para inglês (formato do backend)
const dayMapping: { [key: string]: DayOfWeek } = {
    segunda: 'MONDAY' as DayOfWeek,
    terca: 'TUESDAY' as DayOfWeek,
    quarta: 'WEDNESDAY' as DayOfWeek,
    quinta: 'THURSDAY' as DayOfWeek,
    sexta: 'FRIDAY' as DayOfWeek,
    sabado: 'SATURDAY' as DayOfWeek,
    domingo: 'SUNDAY' as DayOfWeek
};

const serviceCategoryLabels = {
    [ServiceCategory.BANHO]: 'Banho',
    [ServiceCategory.TOSA]: 'Tosa',
    [ServiceCategory.CONSULTAS]: 'Consultas',
    [ServiceCategory.EXAMES]: 'Exames',
    [ServiceCategory.VACINAÇÃO]: 'Vacinação',
    [ServiceCategory.CIRURGIA]: 'Cirurgia',
    [ServiceCategory.HOTELARIA]: 'Hotelaria',
    [ServiceCategory.PASSEIO]: 'Passeio',
    [ServiceCategory.TAXI_PET]: 'Taxi Pet',
    [ServiceCategory.SPA]: 'Spa'
};

const Onboarding = () => {
    const navigate = useNavigate();
    const { business, checkAuth } = useAuth();
    const { theme, setTheme } = useTheme();
    const isMobile = useIsMobile();
    const [currentStep, setCurrentStep] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [isSearchingCep, setIsSearchingCep] = useState(false);
    const [isUploadingLogo, setIsUploadingLogo] = useState(false);
    const [hasExistingService, setHasExistingService] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [onboardingData, setOnboardingData] = useState<OnboardingData>({
        name: business?.name || '',
        ownerName: business?.ownerName || '',
        description: business?.description || '',
        type: business?.type || BusinessType.PETSHOP,
        email: business?.email || '',
        phone: business?.phone || '',
        logo: business?.logo || '',
        address: {
            street: business?.address?.street || '',
            number: business?.address?.number || '',
            complement: business?.address?.complement || '',
            neighborhood: business?.address?.neighborhood || '',
            city: business?.address?.city || '',
            state: business?.address?.state || '',
            zipCode: business?.address?.zipCode || ''
        },
        operatingHours: {
            segunda: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
            terca: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
            quarta: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
            quinta: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
            sexta: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
            sabado: { isOpen: true, openTime: '10:00', closeTime: '16:00' },
            domingo: { isOpen: false, openTime: '10:00', closeTime: '16:00' }
        },
        service: {
            name: '',
            description: '',
            category: ServiceCategory.BANHO,
            durationMinutes: 60,
            prices: {
                small: undefined,
                medium: undefined,
                large: undefined
            }
        }
    });

    // Load existing business data on component mount
    useEffect(() => {
        const loadBusinessData = async () => {
            try {
                const businessProfile = await apiClient.getProfile();
                setOnboardingData(prev => ({
                    ...prev,
                    name: businessProfile.name || prev.name,
                    ownerName: businessProfile.ownerName || prev.ownerName,
                    description: businessProfile.description || prev.description,
                    type: businessProfile.type || prev.type,
                    email: businessProfile.email || prev.email,
                    phone: businessProfile.phone || prev.phone,
                    logo: businessProfile.logo || prev.logo,
                    address: {
                        street: businessProfile.address?.street || prev.address.street,
                        number: businessProfile.address?.number || prev.address.number,
                        complement: businessProfile.address?.complement || prev.address.complement,
                        neighborhood: businessProfile.address?.neighborhood || prev.address.neighborhood,
                        city: businessProfile.address?.city || prev.address.city,
                        state: businessProfile.address?.state || prev.address.state,
                        zipCode: businessProfile.address?.zipCode || prev.address.zipCode
                    }
                }));

                // Load operating hours if they exist
                if (businessProfile.operatingHours && businessProfile.operatingHours.length > 0) {
                    const hoursMap: { [key: string]: { isOpen: boolean; openTime: string; closeTime: string } } = {};

                    // Reverse mapping from English to Portuguese
                    const reverseMapping: { [key: string]: string } = {
                        'MONDAY': 'segunda',
                        'TUESDAY': 'terca',
                        'WEDNESDAY': 'quarta',
                        'THURSDAY': 'quinta',
                        'FRIDAY': 'sexta',
                        'SATURDAY': 'sabado',
                        'SUNDAY': 'domingo'
                    };

                    businessProfile.operatingHours.forEach(hour => {
                        const dayKey = reverseMapping[hour.dayOfWeek];
                        if (dayKey) {
                            hoursMap[dayKey] = {
                                isOpen: hour.isOpen,
                                openTime: hour.openTime,
                                closeTime: hour.closeTime
                            };
                        }
                    });

                    setOnboardingData(prev => ({
                        ...prev,
                        operatingHours: { ...prev.operatingHours, ...hoursMap }
                    }));
                }

                // Load existing services
                try {
                    const services = await apiClient.getMyServices();
                    if (services && services.length > 0) {
                        const firstService = services[0];
                        setOnboardingData(prev => ({
                            ...prev,
                            service: {
                                name: firstService.name || prev.service.name,
                                description: firstService.description || prev.service.description,
                                category: firstService.category || prev.service.category,
                                durationMinutes: firstService.durationMinutes || prev.service.durationMinutes,
                                prices: {
                                    small: firstService.prices?.find(p => p.petSize === 'SMALL')?.price,
                                    medium: firstService.prices?.find(p => p.petSize === 'MEDIUM')?.price,
                                    large: firstService.prices?.find(p => p.petSize === 'LARGE')?.price
                                }
                            }
                        }));
                        setHasExistingService(true);
                    }
                } catch (serviceError) {
                    console.error('Error loading services:', serviceError);
                    // Continue without services if loading fails
                }
            } catch (error) {
                console.error('Error loading business data:', error);
                // Continue with default values if loading fails
            }
        };

        loadBusinessData();
    }, []);

    const steps = [
        { id: 'welcome', title: 'Bem-vindo' },
        { id: 'basic-info', title: 'Informações básicas' },
        { id: 'address', title: 'Endereço' },
        { id: 'operating-hours', title: 'Horário de funcionamento' },
        { id: 'first-service', title: 'Primeiro serviço' },
        { id: 'congratulations', title: 'Finalizado' }
    ];

    // Progress calculation
    const progress = ((currentStep + 1) / steps.length) * 100;

    // CEP search
    const searchAddressByCep = async (cep: string) => {
        if (cep.length !== 8) return;

        setIsSearchingCep(true);
        try {
            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const data: ViaCepResponse = await response.json();

            if (data.erro) {
                toast.error('CEP não encontrado');
                return;
            }

            setOnboardingData(prev => ({
                ...prev,
                address: {
                    ...prev.address,
                    street: data.logradouro || prev.address.street,
                    neighborhood: data.bairro || prev.address.neighborhood,
                    city: data.localidade || prev.address.city,
                    state: data.uf || prev.address.state,
                    complement: data.complemento || prev.address.complement
                }
            }));

            toast.success('Endereço encontrado!');
        } catch (error) {
            console.error('Error searching CEP:', error);
            toast.error('Erro ao buscar CEP');
        } finally {
            setIsSearchingCep(false);
        }
    };

    const handleCepChange = (value: string) => {
        const cleanValue = value.replace(/\D/g, '');
        setOnboardingData(prev => ({
            ...prev,
            address: { ...prev.address, zipCode: cleanValue }
        }));

        if (cleanValue.length === 8) {
            searchAddressByCep(cleanValue);
        }
    };

    // Logo upload
    const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toast.error('Arquivo muito grande. Máximo 5MB.');
            return;
        }

        if (!file.type.startsWith('image/')) {
            toast.error('Por favor, selecione uma imagem.');
            return;
        }

        setIsUploadingLogo(true);
        try {
            const response = await apiClient.uploadLogo(file);
            setOnboardingData(prev => ({ ...prev, logo: response.logoUrl }));
            toast.success('Logo enviado com sucesso!');
        } catch (error: any) {
            console.error('Error uploading logo:', error);
            toast.error(error.response?.data?.message || 'Erro ao fazer upload da logo');
        } finally {
            setIsUploadingLogo(false);
        }
    };

    // Remove logo
    const handleRemoveLogo = async () => {
        try {
            await apiClient.deleteLogo();
            setOnboardingData(prev => ({ ...prev, logo: '' }));
            toast.success('Logo removido com sucesso!');
        } catch (error: any) {
            console.error('Error removing logo:', error);
            toast.error(error.response?.data?.message || 'Erro ao remover logo');
        }
    };

    // Navigation
    const nextStep = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    // Validation
    const validateCurrentStep = () => {
        switch (currentStep) {
            case 1: // Basic info
                return onboardingData.name.trim() !== '' &&
                    onboardingData.ownerName.trim() !== '' &&
                    onboardingData.email.trim() !== '' &&
                    onboardingData.phone.trim() !== '';

            case 2: // Address
                return onboardingData.address.street.trim() !== '' &&
                    onboardingData.address.number.trim() !== '' &&
                    onboardingData.address.neighborhood.trim() !== '' &&
                    onboardingData.address.city.trim() !== '' &&
                    onboardingData.address.state.trim() !== '' &&
                    onboardingData.address.zipCode.trim() !== '';

            case 3: // Operating hours
                return Object.values(onboardingData.operatingHours).some(hour => hour.isOpen);

            case 4: // First service
                return onboardingData.service.name.trim() !== '' &&
                    (onboardingData.service.prices.small || 0) > 0 &&
                    (onboardingData.service.prices.medium || 0) > 0 &&
                    (onboardingData.service.prices.large || 0) > 0;

            default:
                return true;
        }
    };

    // Save and finish onboarding
    const finishOnboarding = async () => {
        try {
            // Check if services already exist
            const existingServices = await apiClient.getMyServices();

            const serviceData = {
                name: onboardingData.service.name,
                description: onboardingData.service.description,
                category: onboardingData.service.category,
                durationMinutes: onboardingData.service.durationMinutes,
                prices: [
                    {
                        petSize: PetSize.SMALL,
                        price: onboardingData.service.prices.small || 0
                    },
                    {
                        petSize: PetSize.MEDIUM,
                        price: onboardingData.service.prices.medium || 0
                    },
                    {
                        petSize: PetSize.LARGE,
                        price: onboardingData.service.prices.large || 0
                    }
                ]
            };

            // Update existing service or create new one
            if (existingServices && existingServices.length > 0) {
                const firstService = existingServices[0];
                await apiClient.updateService(firstService.id, serviceData);
                toast.success('Serviço atualizado com sucesso!');
            } else {
                await apiClient.createService(serviceData);
                toast.success('Serviço criado com sucesso!');
            }

            // Activate business
            await apiClient.activateBusiness();

            toast.success('Configuração concluída com sucesso!');

            // Move to congratulations step
            nextStep();
        } catch (error: any) {
            console.error('Error finishing onboarding:', error);
            toast.error(error.response?.data?.message || 'Erro ao finalizar configuração');
            throw error; // Re-throw to be handled by handleNext
        }
    };

    // Handle next button click
    const handleNext = async () => {
        if (!validateCurrentStep()) {
            toast.error('Por favor, preencha todos os campos obrigatórios');
            return;
        }

        setIsLoading(true);
        try {
            // Save data for current step before moving to next
            switch (currentStep) {
                case 1: // Basic info
                    const businessUpdateData: UpdateBusinessRequest = {
                        name: onboardingData.name,
                        ownerName: onboardingData.ownerName,
                        description: onboardingData.description,
                        type: onboardingData.type,
                        email: onboardingData.email,
                        phone: onboardingData.phone,
                        logo: onboardingData.logo
                    };
                    await apiClient.updateProfile(businessUpdateData);
                    toast.success('Informações básicas salvas!');
                    break;

                case 2: // Address
                    const addressUpdateData: UpdateBusinessRequest = {
                        address: onboardingData.address
                    };
                    await apiClient.updateProfile(addressUpdateData);
                    toast.success('Endereço salvo!');
                    break;

                case 3: // Operating hours
                    const operatingHours = Object.entries(onboardingData.operatingHours).map(([day, hours]) => ({
                        dayOfWeek: dayMapping[day as keyof typeof dayMapping],
                        openTime: hours.openTime,
                        closeTime: hours.closeTime,
                        isOpen: hours.isOpen
                    }));
                    await apiClient.updateOperatingHours({ operatingHours });
                    toast.success('Horários salvos!');
                    break;
            }

            if (currentStep === 4) { // Last step before congratulations
                await finishOnboarding();
            } else {
                nextStep();
            }
        } catch (error: any) {
            console.error('Error saving step data:', error);
            toast.error(error.response?.data?.message || 'Erro ao salvar dados');
        } finally {
            setIsLoading(false);
        }
    };

    // Render step content
    const renderStepContent = () => {
        switch (currentStep) {
            case 0: // Welcome
                return (
                    <div className={`min-h-screen bg-white dark:bg-gray-900 flex items-center ${isMobile ? 'justify-center px-6' : 'justify-end pr-16'}`}>
                        <div className={`${isMobile ? 'max-w-sm text-center' : 'max-w-md text-right'}`}>
                            <h1 className={`${isMobile ? 'text-4xl' : 'text-6xl'} font-light text-gray-900 dark:text-white mb-8 leading-tight`}>
                                Vamos configurar<br />
                                seu negócio
                            </h1>
                            <p className={`${isMobile ? 'text-lg' : 'text-xl'} text-muted-foreground mb-8 leading-relaxed`}>
                                Apenas algumas informações<br />
                                para começar a receber<br />
                                agendamentos
                            </p>
                        </div>
                    </div>
                );

            case 1: // Basic info
                if (isMobile) {
                    return (
                        <div className="min-h-screen bg-white dark:bg-gray-900 px-6 py-8 pb-24">
                            <div className="max-w-sm mx-auto space-y-8">
                                {/* Title */}
                                <div className="text-center">
                                    <h1 className="text-3xl font-light text-gray-900 dark:text-white leading-tight mb-6">
                                        Informações<br />
                                        básicas
                                    </h1>
                                </div>

                                {/* Logo upload */}
                                <div className="text-center">
                                    <div className="mb-6">
                                        {onboardingData.logo ? (
                                            <img
                                                src={onboardingData.logo}
                                                alt="Logo do negócio"
                                                className="w-32 h-32 rounded-2xl object-cover border border-gray-200 dark:border-gray-700 mx-auto"
                                            />
                                        ) : (
                                            <div
                                                className="w-32 h-32 rounded-2xl flex items-center justify-center border border-gray-200 dark:border-gray-700 mx-auto"
                                                style={{
                                                    backgroundColor: onboardingData.name ? getColorFromName(onboardingData.name) : '#8B5CF6'
                                                }}
                                            >
                                                <span className="text-white font-medium text-lg">
                                                    {onboardingData.name ? getInitials(onboardingData.name) : 'K'}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {!onboardingData.logo && (
                                        <>
                                            <button
                                                onClick={() => fileInputRef.current?.click()}
                                                disabled={isUploadingLogo}
                                                className="px-4 py-2 bg-gray-900 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 text-sm"
                                            >
                                                {isUploadingLogo ? (
                                                    <div className="flex items-center gap-2">
                                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                                        Enviando...
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <Upload size={16} />
                                                        Adicionar logo
                                                    </div>
                                                )}
                                            </button>
                                            <p className="text-xs text-muted-foreground mt-2">
                                                Máximo 5MB
                                            </p>
                                        </>
                                    )}

                                    {onboardingData.logo && (
                                        <div className="space-y-3">
                                            <div className="flex gap-2 justify-center">
                                                <button
                                                    onClick={() => fileInputRef.current?.click()}
                                                    disabled={isUploadingLogo}
                                                    className="px-3 py-2 bg-gray-900 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 text-xs"
                                                >
                                                    {isUploadingLogo ? (
                                                        <div className="flex items-center gap-2">
                                                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                                                            Enviando...
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-2">
                                                            <Upload size={14} />
                                                            Alterar
                                                        </div>
                                                    )}
                                                </button>
                                                <button
                                                    onClick={handleRemoveLogo}
                                                    disabled={isUploadingLogo}
                                                    className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 text-xs"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <X size={14} />
                                                        Remover
                                                    </div>
                                                </button>
                                            </div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Máximo 5MB
                                            </p>
                                        </div>
                                    )}

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleLogoUpload}
                                        className="hidden"
                                    />
                                </div>

                                {/* Form */}
                                <div className="space-y-6">
                                    <div>
                                        <Label htmlFor="businessName" className="text-sm font-medium mb-1 block">
                                            Nome do negócio *
                                        </Label>
                                        <Input
                                            id="businessName"
                                            value={onboardingData.name}
                                            onChange={(e) => setOnboardingData(prev => ({ ...prev, name: e.target.value }))}
                                            placeholder="Ex: Pet Shop ABC"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="ownerName" className="text-sm font-medium mb-1 block">
                                            Seu nome *
                                        </Label>
                                        <Input
                                            id="ownerName"
                                            value={onboardingData.ownerName}
                                            onChange={(e) => setOnboardingData(prev => ({ ...prev, ownerName: e.target.value }))}
                                            placeholder="Ex: João Silva"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="email" className="text-sm font-medium mb-1 block">
                                            Email *
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={onboardingData.email}
                                            onChange={(e) => setOnboardingData(prev => ({ ...prev, email: e.target.value }))}
                                            placeholder="contato@petshop.com"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="phone" className="text-sm font-medium mb-1 block">
                                            Telefone *
                                        </Label>
                                        <Input
                                            id="phone"
                                            value={onboardingData.phone}
                                            onChange={(e) => setOnboardingData(prev => ({ ...prev, phone: e.target.value }))}
                                            placeholder="(11) 99999-9999"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="businessType" className="text-sm font-medium mb-1 block">
                                            Tipo de negócio
                                        </Label>
                                        <Select
                                            value={onboardingData.type}
                                            onValueChange={(value) => setOnboardingData(prev => ({ ...prev, type: value as BusinessType }))}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Selecione o tipo" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(businessTypeLabels).map(([key, label]) => (
                                                    <SelectItem key={key} value={key}>
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <Label htmlFor="description" className="text-sm font-medium mb-1 block">
                                            Descrição (opcional)
                                        </Label>
                                        <Textarea
                                            id="description"
                                            value={onboardingData.description}
                                            onChange={(e) => setOnboardingData(prev => ({ ...prev, description: e.target.value }))}
                                            placeholder="Descreva seu negócio..."
                                            className="w-full min-h-[80px] resize-none"
                                            rows={3}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                }

                // Desktop layout
                return (
                    <div className="min-h-screen bg-white dark:bg-gray-900 flex">
                        {/* First column - Title */}
                        <div className="flex-1 flex items-center justify-end pr-8 pt-20">
                            <div className="text-right">
                                <h1 className="text-6xl font-light text-gray-900 dark:text-white leading-tight">
                                    Informações<br />
                                    básicas
                                </h1>
                            </div>
                        </div>

                        {/* Second column - Logo upload */}
                        <div className="flex-1 flex items-center justify-center pt-32">
                            <div className="text-center">
                                <div className="mb-6">
                                    {onboardingData.logo ? (
                                        <img
                                            src={onboardingData.logo}
                                            alt="Logo do negócio"
                                            className="w-80 h-80 rounded-2xl object-cover border border-gray-200 dark:border-gray-700 mx-auto"
                                        />
                                    ) : (
                                        <div
                                            className="w-80 h-80 rounded-2xl flex items-center justify-center border border-gray-200 dark:border-gray-700 mx-auto"
                                            style={{
                                                backgroundColor: onboardingData.name ? getColorFromName(onboardingData.name) : '#8B5CF6'
                                            }}
                                        >
                                            <span className="text-white font-medium text-2xl">
                                                {onboardingData.name ? getInitials(onboardingData.name) : 'K'}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {!onboardingData.logo && (
                                    <>
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            disabled={isUploadingLogo}
                                            className="px-4 py-2 bg-gray-900 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 text-sm"
                                        >
                                            {isUploadingLogo ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                                    Enviando...
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <Upload size={16} />
                                                    Adicionar logo
                                                </div>
                                            )}
                                        </button>
                                        <p className="text-xs text-muted-foreground">
                                            Máximo 5MB
                                        </p>
                                    </>
                                )}

                                {onboardingData.logo && (
                                    <div className="space-y-3">
                                        <div className="flex gap-2 justify-center">
                                            <button
                                                onClick={() => fileInputRef.current?.click()}
                                                disabled={isUploadingLogo}
                                                className="px-4 py-2 bg-gray-900 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 text-sm"
                                            >
                                                {isUploadingLogo ? (
                                                    <div className="flex items-center gap-2">
                                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                                        Enviando...
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <Upload size={16} />
                                                        Alterar logo
                                                    </div>
                                                )}
                                            </button>
                                            <button
                                                onClick={handleRemoveLogo}
                                                disabled={isUploadingLogo}
                                                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 text-sm"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <X size={16} />
                                                    Remover logo
                                                </div>
                                            </button>
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Máximo 5MB
                                        </p>
                                    </div>
                                )}

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleLogoUpload}
                                    className="hidden"
                                />
                            </div>
                        </div>

                        {/* Third column - Form */}
                        <div className="flex-1 flex items-center justify-start pl-8 pt-20">
                            <div className="max-w-md w-full">
                                <div className="space-y-6">
                                    <div>
                                        <Label htmlFor="businessName" className="text-sm font-medium mb-1 block">
                                            Nome do negócio *
                                        </Label>
                                        <Input
                                            id="businessName"
                                            value={onboardingData.name}
                                            onChange={(e) => setOnboardingData(prev => ({ ...prev, name: e.target.value }))}
                                            placeholder="Ex: Pet Shop ABC"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="ownerName" className="text-sm font-medium mb-1 block">
                                            Seu nome *
                                        </Label>
                                        <Input
                                            id="ownerName"
                                            value={onboardingData.ownerName}
                                            onChange={(e) => setOnboardingData(prev => ({ ...prev, ownerName: e.target.value }))}
                                            placeholder="Ex: João Silva"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="email" className="text-sm font-medium mb-1 block">
                                            Email *
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={onboardingData.email}
                                            onChange={(e) => setOnboardingData(prev => ({ ...prev, email: e.target.value }))}
                                            placeholder="contato@petshop.com"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="phone" className="text-sm font-medium mb-1 block">
                                            Telefone *
                                        </Label>
                                        <Input
                                            id="phone"
                                            value={onboardingData.phone}
                                            onChange={(e) => setOnboardingData(prev => ({ ...prev, phone: e.target.value }))}
                                            placeholder="(11) 99999-9999"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="businessType" className="text-sm font-medium mb-1 block">
                                            Tipo de negócio
                                        </Label>
                                        <Select
                                            value={onboardingData.type}
                                            onValueChange={(value) => setOnboardingData(prev => ({ ...prev, type: value as BusinessType }))}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Selecione o tipo" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(businessTypeLabels).map(([key, label]) => (
                                                    <SelectItem key={key} value={key}>
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <Label htmlFor="description" className="text-sm font-medium mb-1 block">
                                            Descrição (opcional)
                                        </Label>
                                        <Textarea
                                            id="description"
                                            value={onboardingData.description}
                                            onChange={(e) => setOnboardingData(prev => ({ ...prev, description: e.target.value }))}
                                            placeholder="Descreva seu negócio..."
                                            className="w-full min-h-[80px] resize-none"
                                            rows={3}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 2: // Address
                if (isMobile) {
                    return (
                        <div className="min-h-screen bg-white dark:bg-gray-900 px-6 py-8 pb-24">
                            <div className="max-w-sm mx-auto space-y-8">
                                {/* Title */}
                                <div className="text-center">
                                    <h1 className="text-3xl font-light text-gray-900 dark:text-white leading-tight mb-6">
                                        Onde você<br />
                                        está localizado?
                                    </h1>
                                </div>

                                {/* Form */}
                                <div className="space-y-6">
                                    <div>
                                        <Label htmlFor="zipCode" className="text-sm font-medium mb-1 block">
                                            CEP *
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="zipCode"
                                                value={onboardingData.address.zipCode}
                                                onChange={(e) => handleCepChange(e.target.value)}
                                                placeholder="00000-000"
                                                maxLength={8}
                                                className="w-full"
                                            />
                                            {isSearchingCep && (
                                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-900 dark:border-gray-100 border-t-transparent"></div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="street" className="text-sm font-medium mb-1 block">
                                            Rua *
                                        </Label>
                                        <Input
                                            id="street"
                                            value={onboardingData.address.street}
                                            onChange={(e) => setOnboardingData(prev => ({
                                                ...prev,
                                                address: { ...prev.address, street: e.target.value }
                                            }))}
                                            placeholder="Nome da rua"
                                            className="w-full"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="number" className="text-sm font-medium mb-1 block">
                                                Número *
                                            </Label>
                                            <Input
                                                id="number"
                                                value={onboardingData.address.number}
                                                onChange={(e) => setOnboardingData(prev => ({
                                                    ...prev,
                                                    address: { ...prev.address, number: e.target.value }
                                                }))}
                                                placeholder="123"
                                                className="w-full"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="complement" className="text-sm font-medium mb-1 block">
                                                Complemento
                                            </Label>
                                            <Input
                                                id="complement"
                                                value={onboardingData.address.complement}
                                                onChange={(e) => setOnboardingData(prev => ({
                                                    ...prev,
                                                    address: { ...prev.address, complement: e.target.value }
                                                }))}
                                                placeholder="Apt, sala..."
                                                className="w-full"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="neighborhood" className="text-sm font-medium mb-1 block">
                                            Bairro *
                                        </Label>
                                        <Input
                                            id="neighborhood"
                                            value={onboardingData.address.neighborhood}
                                            onChange={(e) => setOnboardingData(prev => ({
                                                ...prev,
                                                address: { ...prev.address, neighborhood: e.target.value }
                                            }))}
                                            placeholder="Nome do bairro"
                                            className="w-full"
                                        />
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <Label htmlFor="city" className="text-sm font-medium mb-1 block">
                                                Cidade *
                                            </Label>
                                            <Input
                                                id="city"
                                                value={onboardingData.address.city}
                                                onChange={(e) => setOnboardingData(prev => ({
                                                    ...prev,
                                                    address: { ...prev.address, city: e.target.value }
                                                }))}
                                                placeholder="Nome da cidade"
                                                className="w-full"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="state" className="text-sm font-medium mb-1 block">
                                                UF *
                                            </Label>
                                            <Input
                                                id="state"
                                                value={onboardingData.address.state}
                                                onChange={(e) => setOnboardingData(prev => ({
                                                    ...prev,
                                                    address: { ...prev.address, state: e.target.value }
                                                }))}
                                                placeholder="SP"
                                                maxLength={2}
                                                className="w-full"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                }

                // Desktop layout
                return (
                    <div className="min-h-screen bg-white dark:bg-gray-900 flex">
                        {/* First column - Title */}
                        <div className="flex-1 flex items-center justify-end pr-8 pt-20">
                            <div className="text-right">
                                <h1 className="text-6xl font-light text-gray-900 dark:text-white leading-tight">
                                    Onde você<br />
                                    está localizado?
                                </h1>
                            </div>
                        </div>

                        {/* Second column - Form */}
                        <div className="flex-1 flex items-center justify-start pl-8 pt-20">
                            <div className="max-w-lg w-full">
                                <div className="space-y-6">
                                    <div>
                                        <Label htmlFor="zipCode" className="text-sm font-medium mb-1 block">
                                            CEP *
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="zipCode"
                                                value={onboardingData.address.zipCode}
                                                onChange={(e) => handleCepChange(e.target.value)}
                                                placeholder="00000-000"
                                                maxLength={8}
                                                className="w-full"
                                            />
                                            {isSearchingCep && (
                                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-900 dark:border-gray-100 border-t-transparent"></div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="street" className="text-sm font-medium mb-1 block">
                                            Rua *
                                        </Label>
                                        <Input
                                            id="street"
                                            value={onboardingData.address.street}
                                            onChange={(e) => setOnboardingData(prev => ({
                                                ...prev,
                                                address: { ...prev.address, street: e.target.value }
                                            }))}
                                            placeholder="Nome da rua"
                                            className="w-full"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="number" className="text-sm font-medium mb-1 block">
                                                Número *
                                            </Label>
                                            <Input
                                                id="number"
                                                value={onboardingData.address.number}
                                                onChange={(e) => setOnboardingData(prev => ({
                                                    ...prev,
                                                    address: { ...prev.address, number: e.target.value }
                                                }))}
                                                placeholder="123"
                                                className="w-full"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="complement" className="text-sm font-medium mb-1 block">
                                                Complemento
                                            </Label>
                                            <Input
                                                id="complement"
                                                value={onboardingData.address.complement}
                                                onChange={(e) => setOnboardingData(prev => ({
                                                    ...prev,
                                                    address: { ...prev.address, complement: e.target.value }
                                                }))}
                                                placeholder="Apt, sala..."
                                                className="w-full"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="neighborhood" className="text-sm font-medium mb-1 block">
                                            Bairro *
                                        </Label>
                                        <Input
                                            id="neighborhood"
                                            value={onboardingData.address.neighborhood}
                                            onChange={(e) => setOnboardingData(prev => ({
                                                ...prev,
                                                address: { ...prev.address, neighborhood: e.target.value }
                                            }))}
                                            placeholder="Nome do bairro"
                                            className="w-full"
                                        />
                                    </div>

                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="col-span-2">
                                            <Label htmlFor="city" className="text-sm font-medium mb-1 block">
                                                Cidade *
                                            </Label>
                                            <Input
                                                id="city"
                                                value={onboardingData.address.city}
                                                onChange={(e) => setOnboardingData(prev => ({
                                                    ...prev,
                                                    address: { ...prev.address, city: e.target.value }
                                                }))}
                                                placeholder="Nome da cidade"
                                                className="w-full"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="state" className="text-sm font-medium mb-1 block">
                                                UF *
                                            </Label>
                                            <Input
                                                id="state"
                                                value={onboardingData.address.state}
                                                onChange={(e) => setOnboardingData(prev => ({
                                                    ...prev,
                                                    address: { ...prev.address, state: e.target.value }
                                                }))}
                                                placeholder="SP"
                                                maxLength={2}
                                                className="w-full"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 3: // Operating hours
                if (isMobile) {
                    return (
                        <div className="min-h-screen bg-white dark:bg-gray-900 px-6 py-8 pb-24">
                            <div className="max-w-sm mx-auto space-y-8">
                                {/* Title */}
                                <div className="text-center">
                                    <h1 className="text-3xl font-light text-gray-900 dark:text-white leading-tight mb-6">
                                        Quando você<br />
                                        está disponível?
                                    </h1>
                                </div>

                                {/* Form */}
                                <div className="space-y-4">
                                    {Object.entries(dayNames).map(([dayKey, dayLabel]) => (
                                        <div key={dayKey} className="space-y-3 pb-4 border-b border-gray-100 dark:border-gray-700">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center space-x-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={onboardingData.operatingHours[dayKey]?.isOpen || false}
                                                        onChange={(e) => setOnboardingData(prev => ({
                                                            ...prev,
                                                            operatingHours: {
                                                                ...prev.operatingHours,
                                                                [dayKey]: {
                                                                    ...prev.operatingHours[dayKey],
                                                                    isOpen: e.target.checked
                                                                }
                                                            }
                                                        }))}
                                                        className="rounded border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:ring-gray-900 dark:focus:ring-gray-100 dark:bg-gray-800"
                                                    />
                                                    <span className="text-sm font-medium">
                                                        {dayLabel}
                                                    </span>
                                                </div>
                                            </div>

                                            {onboardingData.operatingHours[dayKey]?.isOpen && (
                                                <div className="flex items-center gap-3 pl-7">
                                                    <Input
                                                        type="time"
                                                        value={onboardingData.operatingHours[dayKey]?.openTime || '09:00'}
                                                        onChange={(e) => setOnboardingData(prev => ({
                                                            ...prev,
                                                            operatingHours: {
                                                                ...prev.operatingHours,
                                                                [dayKey]: {
                                                                    ...prev.operatingHours[dayKey],
                                                                    openTime: e.target.value
                                                                }
                                                            }
                                                        }))}
                                                        className="flex-1 text-sm"
                                                    />
                                                    <span className="text-sm text-muted-foreground">até</span>
                                                    <Input
                                                        type="time"
                                                        value={onboardingData.operatingHours[dayKey]?.closeTime || '18:00'}
                                                        onChange={(e) => setOnboardingData(prev => ({
                                                            ...prev,
                                                            operatingHours: {
                                                                ...prev.operatingHours,
                                                                [dayKey]: {
                                                                    ...prev.operatingHours[dayKey],
                                                                    closeTime: e.target.value
                                                                }
                                                            }
                                                        }))}
                                                        className="flex-1 text-sm"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    );
                }

                // Desktop layout
                return (
                    <div className="min-h-screen bg-white dark:bg-gray-900 flex">
                        {/* First column - Title */}
                        <div className="flex-1 flex items-center justify-end pr-8 pt-20">
                            <div className="text-right">
                                <h1 className="text-6xl font-light text-gray-900 dark:text-white leading-tight">
                                    Quando você<br />
                                    está disponível?
                                </h1>
                            </div>
                        </div>

                        {/* Second column - Form */}
                        <div className="flex-1 flex items-center justify-start pl-8 pt-20">
                            <div className="max-w-lg w-full">
                                <div className="space-y-4">
                                    {Object.entries(dayNames).map(([dayKey, dayLabel]) => (
                                        <div key={dayKey} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                                            <div className="flex items-center space-x-3">
                                                <input
                                                    type="checkbox"
                                                    checked={onboardingData.operatingHours[dayKey]?.isOpen || false}
                                                    onChange={(e) => setOnboardingData(prev => ({
                                                        ...prev,
                                                        operatingHours: {
                                                            ...prev.operatingHours,
                                                            [dayKey]: {
                                                                ...prev.operatingHours[dayKey],
                                                                isOpen: e.target.checked
                                                            }
                                                        }
                                                    }))}
                                                    className="rounded border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:ring-gray-900 dark:focus:ring-gray-100 dark:bg-gray-800"
                                                />
                                                <span className="text-sm font-medium min-w-[120px]">
                                                    {dayLabel}
                                                </span>
                                            </div>

                                            {onboardingData.operatingHours[dayKey]?.isOpen && (
                                                <div className="flex items-center gap-3">
                                                    <Input
                                                        type="time"
                                                        value={onboardingData.operatingHours[dayKey]?.openTime || '09:00'}
                                                        onChange={(e) => setOnboardingData(prev => ({
                                                            ...prev,
                                                            operatingHours: {
                                                                ...prev.operatingHours,
                                                                [dayKey]: {
                                                                    ...prev.operatingHours[dayKey],
                                                                    openTime: e.target.value
                                                                }
                                                            }
                                                        }))}
                                                        className="w-24 text-sm"
                                                    />
                                                    <span className="text-sm text-muted-foreground">até</span>
                                                    <Input
                                                        type="time"
                                                        value={onboardingData.operatingHours[dayKey]?.closeTime || '18:00'}
                                                        onChange={(e) => setOnboardingData(prev => ({
                                                            ...prev,
                                                            operatingHours: {
                                                                ...prev.operatingHours,
                                                                [dayKey]: {
                                                                    ...prev.operatingHours[dayKey],
                                                                    closeTime: e.target.value
                                                                }
                                                            }
                                                        }))}
                                                        className="w-24 text-sm"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 4: // First service
                if (isMobile) {
                    return (
                        <div className="min-h-screen bg-white dark:bg-gray-900 px-6 py-8 pb-24">
                            <div className="max-w-sm mx-auto space-y-8">
                                {/* Title */}
                                <div className="text-center">
                                    <h1 className="text-3xl font-light text-gray-900 dark:text-white leading-tight mb-6">
                                        {hasExistingService ? (
                                            <>
                                                Revise seu<br />
                                                serviço
                                            </>
                                        ) : (
                                            <>
                                                Qual seu<br />
                                                primeiro serviço?
                                            </>
                                        )}
                                    </h1>
                                </div>

                                {/* Form */}
                                <div className="space-y-6">
                                    <div>
                                        <Label htmlFor="serviceName" className="text-sm font-medium mb-1 block">
                                            Nome do serviço *
                                        </Label>
                                        <Input
                                            id="serviceName"
                                            value={onboardingData.service.name}
                                            onChange={(e) => setOnboardingData(prev => ({
                                                ...prev,
                                                service: { ...prev.service, name: e.target.value }
                                            }))}
                                            placeholder="Ex: Banho e Tosa Completa"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="serviceCategory" className="text-sm font-medium mb-1 block">
                                            Categoria
                                        </Label>
                                        <Select
                                            value={onboardingData.service.category}
                                            onValueChange={(value) => setOnboardingData(prev => ({
                                                ...prev,
                                                service: { ...prev.service, category: value as ServiceCategory }
                                            }))}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Selecione a categoria" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(serviceCategoryLabels).map(([key, label]) => (
                                                    <SelectItem key={key} value={key}>
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <Label htmlFor="serviceDuration" className="text-sm font-medium mb-1 block">
                                            Duração (minutos)
                                        </Label>
                                        <Input
                                            id="serviceDuration"
                                            type="number"
                                            value={onboardingData.service.durationMinutes}
                                            onChange={(e) => setOnboardingData(prev => ({
                                                ...prev,
                                                service: { ...prev.service, durationMinutes: parseInt(e.target.value) || 0 }
                                            }))}
                                            placeholder="60"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label className="text-sm font-medium mb-3 block">
                                            Preços por Tamanho do Pet *
                                        </Label>
                                        <div className="space-y-4">
                                            <div>
                                                <Label htmlFor="priceSmall" className="text-xs text-muted-foreground mb-1 block">
                                                    Pequeno (R$)
                                                </Label>
                                                <Input
                                                    id="priceSmall"
                                                    type="number"
                                                    step="0.01"
                                                    value={onboardingData.service.prices.small || ''}
                                                    onChange={(e) => setOnboardingData(prev => ({
                                                        ...prev,
                                                        service: {
                                                            ...prev.service,
                                                            prices: {
                                                                ...prev.service.prices,
                                                                small: e.target.value === '' ? undefined : parseFloat(e.target.value)
                                                            }
                                                        }
                                                    }))}
                                                    placeholder="0.00"
                                                    className="w-full"
                                                />
                                            </div>

                                            <div>
                                                <Label htmlFor="priceMedium" className="text-xs text-muted-foreground mb-1 block">
                                                    Médio (R$)
                                                </Label>
                                                <Input
                                                    id="priceMedium"
                                                    type="number"
                                                    step="0.01"
                                                    value={onboardingData.service.prices.medium || ''}
                                                    onChange={(e) => setOnboardingData(prev => ({
                                                        ...prev,
                                                        service: {
                                                            ...prev.service,
                                                            prices: {
                                                                ...prev.service.prices,
                                                                medium: e.target.value === '' ? undefined : parseFloat(e.target.value)
                                                            }
                                                        }
                                                    }))}
                                                    placeholder="0.00"
                                                    className="w-full"
                                                />
                                            </div>

                                            <div>
                                                <Label htmlFor="priceLarge" className="text-xs text-muted-foreground mb-1 block">
                                                    Grande (R$)
                                                </Label>
                                                <Input
                                                    id="priceLarge"
                                                    type="number"
                                                    step="0.01"
                                                    value={onboardingData.service.prices.large || ''}
                                                    onChange={(e) => setOnboardingData(prev => ({
                                                        ...prev,
                                                        service: {
                                                            ...prev.service,
                                                            prices: {
                                                                ...prev.service.prices,
                                                                large: e.target.value === '' ? undefined : parseFloat(e.target.value)
                                                            }
                                                        }
                                                    }))}
                                                    placeholder="0.00"
                                                    className="w-full"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="serviceDescription" className="text-sm font-medium mb-1 block">
                                            Descrição (opcional)
                                        </Label>
                                        <Textarea
                                            id="serviceDescription"
                                            value={onboardingData.service.description}
                                            onChange={(e) => setOnboardingData(prev => ({
                                                ...prev,
                                                service: { ...prev.service, description: e.target.value }
                                            }))}
                                            placeholder="Descreva o que está incluído no serviço..."
                                            className="w-full min-h-[80px] resize-none"
                                            rows={3}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                }

                // Desktop layout
                return (
                    <div className="min-h-screen bg-white dark:bg-gray-900 flex">
                        {/* First column - Title */}
                        <div className="flex-1 flex items-center justify-end pr-8 pt-20">
                            <div className="text-right">
                                <h1 className="text-6xl font-light text-gray-900 dark:text-white leading-tight">
                                    {hasExistingService ? (
                                        <>
                                            Revise seu<br />
                                            serviço
                                        </>
                                    ) : (
                                        <>
                                            Qual seu<br />
                                            primeiro serviço?
                                        </>
                                    )}
                                </h1>
                            </div>
                        </div>

                        {/* Second column - Form */}
                        <div className="flex-1 flex items-center justify-start pl-8 pt-20">
                            <div className="max-w-lg w-full">
                                <div className="space-y-6">
                                    <div>
                                        <Label htmlFor="serviceName" className="text-sm font-medium mb-1 block">
                                            Nome do serviço *
                                        </Label>
                                        <Input
                                            id="serviceName"
                                            value={onboardingData.service.name}
                                            onChange={(e) => setOnboardingData(prev => ({
                                                ...prev,
                                                service: { ...prev.service, name: e.target.value }
                                            }))}
                                            placeholder="Ex: Banho e Tosa Completa"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="serviceCategory" className="text-sm font-medium mb-1 block">
                                            Categoria
                                        </Label>
                                        <Select
                                            value={onboardingData.service.category}
                                            onValueChange={(value) => setOnboardingData(prev => ({
                                                ...prev,
                                                service: { ...prev.service, category: value as ServiceCategory }
                                            }))}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Selecione a categoria" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(serviceCategoryLabels).map(([key, label]) => (
                                                    <SelectItem key={key} value={key}>
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <Label htmlFor="serviceDuration" className="text-sm font-medium mb-1 block">
                                            Duração (minutos)
                                        </Label>
                                        <Input
                                            id="serviceDuration"
                                            type="number"
                                            value={onboardingData.service.durationMinutes}
                                            onChange={(e) => setOnboardingData(prev => ({
                                                ...prev,
                                                service: { ...prev.service, durationMinutes: parseInt(e.target.value) || 0 }
                                            }))}
                                            placeholder="60"
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <Label className="text-sm font-medium mb-3 block">
                                            Preços por Tamanho do Pet *
                                        </Label>
                                        <div className="grid grid-cols-3 gap-4">
                                            <div>
                                                <Label htmlFor="priceSmall" className="text-xs text-muted-foreground mb-1 block">
                                                    Pequeno (R$)
                                                </Label>
                                                <Input
                                                    id="priceSmall"
                                                    type="number"
                                                    step="0.01"
                                                    value={onboardingData.service.prices.small || ''}
                                                    onChange={(e) => setOnboardingData(prev => ({
                                                        ...prev,
                                                        service: {
                                                            ...prev.service,
                                                            prices: {
                                                                ...prev.service.prices,
                                                                small: e.target.value === '' ? undefined : parseFloat(e.target.value)
                                                            }
                                                        }
                                                    }))}
                                                    placeholder="0.00"
                                                    className="w-full"
                                                />
                                            </div>

                                            <div>
                                                <Label htmlFor="priceMedium" className="text-xs text-muted-foreground mb-1 block">
                                                    Médio (R$)
                                                </Label>
                                                <Input
                                                    id="priceMedium"
                                                    type="number"
                                                    step="0.01"
                                                    value={onboardingData.service.prices.medium || ''}
                                                    onChange={(e) => setOnboardingData(prev => ({
                                                        ...prev,
                                                        service: {
                                                            ...prev.service,
                                                            prices: {
                                                                ...prev.service.prices,
                                                                medium: e.target.value === '' ? undefined : parseFloat(e.target.value)
                                                            }
                                                        }
                                                    }))}
                                                    placeholder="0.00"
                                                    className="w-full"
                                                />
                                            </div>

                                            <div>
                                                <Label htmlFor="priceLarge" className="text-xs text-muted-foreground mb-1 block">
                                                    Grande (R$)
                                                </Label>
                                                <Input
                                                    id="priceLarge"
                                                    type="number"
                                                    step="0.01"
                                                    value={onboardingData.service.prices.large || ''}
                                                    onChange={(e) => setOnboardingData(prev => ({
                                                        ...prev,
                                                        service: {
                                                            ...prev.service,
                                                            prices: {
                                                                ...prev.service.prices,
                                                                large: e.target.value === '' ? undefined : parseFloat(e.target.value)
                                                            }
                                                        }
                                                    }))}
                                                    placeholder="0.00"
                                                    className="w-full"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="serviceDescription" className="text-sm font-medium mb-1 block">
                                            Descrição (opcional)
                                        </Label>
                                        <Textarea
                                            id="serviceDescription"
                                            value={onboardingData.service.description}
                                            onChange={(e) => setOnboardingData(prev => ({
                                                ...prev,
                                                service: { ...prev.service, description: e.target.value }
                                            }))}
                                            placeholder="Descreva o que está incluído no serviço..."
                                            className="w-full min-h-[80px] resize-none"
                                            rows={3}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 5: // Congratulations
                return (
                    <div className={`min-h-screen bg-white dark:bg-gray-900 flex items-center ${isMobile ? 'justify-center px-6' : 'justify-end pr-16'}`}>
                        <div className={`${isMobile ? 'max-w-sm text-center' : 'max-w-md text-right'}`}>
                            <h1 className={`${isMobile ? 'text-4xl' : 'text-6xl'} font-light text-gray-900 dark:text-white mb-8 leading-tight`}>
                                Tudo pronto!
                            </h1>
                            <p className={`${isMobile ? 'text-lg' : 'text-xl'} text-muted-foreground mb-8 leading-relaxed`}>
                                Seu negócio está<br />
                                configurado e ativo<br />
                                na plataforma
                            </p>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="relative">
            {/* Progress Bar - Fixed at top */}
            <div className="fixed top-0 left-0 w-full h-1 bg-gray-100 dark:bg-gray-800 z-50">
                <div
                    className="h-full bg-gray-900 dark:bg-gray-100 transition-all duration-500 ease-out"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {/* Step indicator - Fixed at top left */}
            <div className={`fixed ${isMobile ? 'top-4 left-4' : 'top-6 left-6'} z-40`}>
                <span className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>
                    {currentStep + 1} / {steps.length}
                </span>
            </div>

            {/* Theme Toggle - Fixed at top right */}
            <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className={`fixed ${isMobile ? 'top-4 right-4' : 'top-6 right-6'} z-40 ${isMobile ? 'p-1.5' : 'p-2'} rounded-lg bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm border border-gray-500/20 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white/20 dark:hover:bg-gray-700/50 transition-all`}
                title="Alternar tema"
            >
                {theme === 'dark' ? (
                    <Sun size={isMobile ? 16 : 20} />
                ) : (
                    <Moon size={isMobile ? 16 : 20} />
                )}
            </button>

            {/* Main content */}
            {renderStepContent()}

            {/* Navigation buttons - Fixed at bottom */}
            <div className={`fixed ${isMobile ? 'bottom-6 left-6 right-6' : 'bottom-6 right-6'} ${isMobile ? 'flex justify-between items-center' : 'flex items-center gap-4'}`}>
                {isMobile ? (
                    <>
                        {/* Mobile layout - buttons on left and right */}
                        {currentStep > 0 && currentStep < steps.length - 1 && (
                            <Button
                                variant="ghost"
                                onClick={prevStep}
                                className="text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 p-2"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </Button>
                        )}

                        <div className="flex-1" />

                        {currentStep < steps.length - 1 && (
                            <Button
                                onClick={handleNext}
                                disabled={isLoading}
                                className="bg-gray-900 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 text-white px-6 py-2.5"
                            >
                                {isLoading ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                                ) : (
                                    <>
                                        {currentStep === 4 && 'Finalizar'}
                                        {currentStep === 0 && 'Começar'}
                                        {currentStep !== 0 && currentStep !== 4 && <ChevronRight className="w-4 h-4" />}
                                    </>
                                )}
                            </Button>
                        )}

                        {currentStep === steps.length - 1 && (
                            <Button
                                onClick={async () => {
                                    setIsLoading(true);
                                    try {
                                        // Refresh auth data to ensure business.isActive is true
                                        await checkAuth();
                                        // Small delay to ensure state is updated
                                        setTimeout(() => {
                                            navigate('/app');
                                        }, 100);
                                    } catch (error) {
                                        console.error('Error refreshing auth:', error);
                                        // Navigate anyway if there's an error
                                        navigate('/app');
                                    } finally {
                                        setIsLoading(false);
                                    }
                                }}
                                disabled={isLoading}
                                className="bg-gray-900 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 text-white px-6 py-2.5"
                            >
                                {isLoading ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                                ) : (
                                    'Acessar dashboard'
                                )}
                            </Button>
                        )}
                    </>
                ) : (
                    <>
                        {/* Desktop layout - buttons grouped on right */}
                        {currentStep > 0 && currentStep < steps.length - 1 && (
                            <Button
                                variant="ghost"
                                onClick={prevStep}
                                className="text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-gray-100"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </Button>
                        )}

                        {currentStep < steps.length - 1 && (
                            <Button
                                onClick={handleNext}
                                disabled={isLoading}
                                className="bg-gray-900 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 text-white px-6"
                            >
                                {isLoading ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                                ) : (
                                    <>
                                        {currentStep === 4 && 'Finalizar'}
                                        {currentStep === 0 && 'Começar'}
                                        {currentStep !== 0 && currentStep !== 4 && <ChevronRight className="w-4 h-4" />}
                                    </>
                                )}
                            </Button>
                        )}

                        {currentStep === steps.length - 1 && (
                            <Button
                                onClick={async () => {
                                    setIsLoading(true);
                                    try {
                                        // Refresh auth data to ensure business.isActive is true
                                        await checkAuth();
                                        // Small delay to ensure state is updated
                                        setTimeout(() => {
                                            navigate('/app');
                                        }, 100);
                                    } catch (error) {
                                        console.error('Error refreshing auth:', error);
                                        // Navigate anyway if there's an error
                                        navigate('/app');
                                    } finally {
                                        setIsLoading(false);
                                    }
                                }}
                                disabled={isLoading}
                                className="bg-gray-900 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 text-white px-6"
                            >
                                {isLoading ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                                ) : (
                                    'Acessar dashboard'
                                )}
                            </Button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Onboarding; 