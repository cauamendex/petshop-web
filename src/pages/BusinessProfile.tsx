import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, MapPin, Clock, Phone, Mail, Save, Upload, Star, CheckCircle2, AlertCircle, Search, TrendingUp, Calendar, DollarSign, Users } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import apiClient from '@/lib/api';
import type { Business, DayOfWeek, UpdateBusinessRequest, DashboardStats, MonthlyAverages } from '@/types/api';
import { BusinessType } from '@/types/api';

interface BusinessHours {
    [key: string]: {
        isOpen: boolean;
        openTime: string;
        closeTime: string;
    };
}

interface AddressData {
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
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

const dayNames = {
    segunda: 'Segunda-feira',
    terca: 'Terça-feira',
    quarta: 'Quarta-feira',
    quinta: 'Quinta-feira',
    sexta: 'Sexta-feira',
    sabado: 'Sábado',
    domingo: 'Domingo'
};

// Mapping between backend (English) and frontend (Portuguese) day values
const dayMapping = {
    'MONDAY': 'segunda',
    'TUESDAY': 'terca',
    'WEDNESDAY': 'quarta',
    'THURSDAY': 'quinta',
    'FRIDAY': 'sexta',
    'SATURDAY': 'sabado',
    'SUNDAY': 'domingo'
};

// Reverse mapping for sending data to backend
const reverseDayMapping = {
    'segunda': 'MONDAY',
    'terca': 'TUESDAY',
    'quarta': 'WEDNESDAY',
    'quinta': 'THURSDAY',
    'sexta': 'FRIDAY',
    'sabado': 'SATURDAY',
    'domingo': 'SUNDAY'
};

const businessTypeLabels = {
    'PETSHOP': 'Pet Shop',
    'VETERINARIA': 'Veterinária',
    'HOTEL': 'Hotel Pet',
    'CRECHE': 'Creche Pet',
    'ADESTRAMENTO': 'Adestramento',
    'OUTROS': 'Outros'
};

const BusinessProfile = () => {
    const { business: authBusiness } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isUploadingLogo, setIsUploadingLogo] = useState(false);
    const [isSearchingCep, setIsSearchingCep] = useState(false);
    const [isLoadingStats, setIsLoadingStats] = useState(false);
    const [isLoadingAverages, setIsLoadingAverages] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Performance data state
    const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
    const [monthlyAverages, setMonthlyAverages] = useState<MonthlyAverages | null>(null);

    const [businessData, setBusinessData] = useState({
        name: '',
        ownerName: '',
        description: '',
        type: 'PETSHOP' as BusinessType,
        email: '',
        phone: '',
        logo: ''
    });

    const [addressData, setAddressData] = useState<AddressData>({
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
        city: '',
        state: '',
        zipCode: ''
    });

    const [businessHours, setBusinessHours] = useState<BusinessHours>({
        segunda: { isOpen: false, openTime: '09:00', closeTime: '18:00' },
        terca: { isOpen: false, openTime: '09:00', closeTime: '18:00' },
        quarta: { isOpen: false, openTime: '09:00', closeTime: '18:00' },
        quinta: { isOpen: false, openTime: '09:00', closeTime: '18:00' },
        sexta: { isOpen: false, openTime: '09:00', closeTime: '18:00' },
        sabado: { isOpen: false, openTime: '10:00', closeTime: '16:00' },
        domingo: { isOpen: false, openTime: '10:00', closeTime: '16:00' }
    });

    // Carregar dados do negócio autenticado
    useEffect(() => {
        if (authBusiness) {
            setBusinessData({
                name: authBusiness.name || '',
                ownerName: authBusiness.ownerName || '',
                description: authBusiness.description || '',
                type: authBusiness.type || 'PETSHOP' as BusinessType,
                email: authBusiness.email || '',
                phone: authBusiness.phone || '',
                logo: authBusiness.logo || ''
            });

            // Carregar endereço se existir
            if (authBusiness.address) {
                setAddressData({
                    street: authBusiness.address.street || '',
                    number: authBusiness.address.number || '',
                    complement: authBusiness.address.complement || '',
                    neighborhood: authBusiness.address.neighborhood || '',
                    city: authBusiness.address.city || '',
                    state: authBusiness.address.state || '',
                    zipCode: authBusiness.address.zipCode || ''
                });
            }

            // Carregar horários de funcionamento
            if (authBusiness.operatingHours && authBusiness.operatingHours.length > 0) {
                const hoursMap: BusinessHours = {};
                authBusiness.operatingHours.forEach(hour => {
                    // Convert backend dayOfWeek (English) to frontend format (Portuguese)
                    const frontendDay = dayMapping[hour.dayOfWeek as string as keyof typeof dayMapping];
                    if (frontendDay) {
                        hoursMap[frontendDay] = {
                            isOpen: hour.isOpen,
                            openTime: hour.openTime,
                            closeTime: hour.closeTime
                        };
                    }
                });
                setBusinessHours(hoursMap);
            } else {
                // Se não houver horários registrados, mostrar todos os dias como fechado
                setBusinessHours({
                    segunda: { isOpen: false, openTime: '09:00', closeTime: '18:00' },
                    terca: { isOpen: false, openTime: '09:00', closeTime: '18:00' },
                    quarta: { isOpen: false, openTime: '09:00', closeTime: '18:00' },
                    quinta: { isOpen: false, openTime: '09:00', closeTime: '18:00' },
                    sexta: { isOpen: false, openTime: '09:00', closeTime: '18:00' },
                    sabado: { isOpen: false, openTime: '10:00', closeTime: '16:00' },
                    domingo: { isOpen: false, openTime: '10:00', closeTime: '16:00' }
                });
            }
        }
    }, [authBusiness]);

    // Buscar dados de performance
    const fetchDashboardStats = useCallback(async () => {
        try {
            setIsLoadingStats(true);
            const stats = await apiClient.getDashboardStats();
            setDashboardStats(stats);
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            toast.error('Erro ao carregar dados de performance');
        } finally {
            setIsLoadingStats(false);
        }
    }, []);

    // Buscar médias mensais
    const fetchMonthlyAverages = useCallback(async () => {
        try {
            setIsLoadingAverages(true);
            const averages = await apiClient.getMonthlyAverages();
            setMonthlyAverages(averages);
        } catch (error) {
            console.error('Error fetching monthly averages:', error);
            toast.error('Erro ao carregar médias mensais');
        } finally {
            setIsLoadingAverages(false);
        }
    }, []);

    // Carregar dados de performance quando componente montar
    useEffect(() => {
        if (authBusiness) {
            fetchDashboardStats();
            fetchMonthlyAverages();
        }
    }, [authBusiness, fetchDashboardStats, fetchMonthlyAverages]);

    const verificationStatus = {
        businessLicense: 'verified',
        veterinaryLicense: 'verified',
        insurance: 'pending',
        backgroundCheck: 'verified'
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'verified':
                return 'bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-300';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-300';
            case 'rejected':
                return 'bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-300';
            default:
                return 'bg-muted text-muted-foreground';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'verified':
                return <CheckCircle2 size={16} className="text-green-500" />;
            case 'pending':
                return <AlertCircle size={16} className="text-yellow-500" />;
            case 'rejected':
                return <AlertCircle size={16} className="text-red-500" />;
            default:
                return <AlertCircle size={16} className="text-muted-foreground" />;
        }
    };

    const searchAddressByCep = async (cep: string) => {
        // Remover caracteres não numéricos
        const cleanCep = cep.replace(/\D/g, '');

        // Validar formato do CEP
        if (cleanCep.length !== 8) {
            return;
        }

        try {
            setIsSearchingCep(true);

            const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
            const data: ViaCepResponse = await response.json();

            if (data.erro) {
                toast.error('CEP não encontrado');
                return;
            }

            // Preencher os campos automaticamente
            setAddressData(prev => ({
                ...prev,
                street: data.logradouro || prev.street,
                neighborhood: data.bairro || prev.neighborhood,
                city: data.localidade || prev.city,
                state: data.uf || prev.state,
                zipCode: cleanCep,
                // Manter complement e number como estavam
                complement: prev.complement,
                number: prev.number
            }));
        } catch (error) {
            console.error('Erro ao buscar CEP:', error);
            toast.error('Erro ao buscar CEP. Tente novamente.');
        } finally {
            setIsSearchingCep(false);
        }
    };

    const handleCepChange = (value: string) => {
        // Formatar CEP enquanto digita
        const cleanValue = value.replace(/\D/g, '');
        let formattedValue = cleanValue;

        if (cleanValue.length > 5) {
            formattedValue = `${cleanValue.slice(0, 5)}-${cleanValue.slice(5, 8)}`;
        }

        setAddressData(prev => ({
            ...prev,
            zipCode: formattedValue
        }));

        // Buscar automaticamente quando CEP estiver completo
        if (cleanValue.length === 8) {
            searchAddressByCep(cleanValue);
        }
    };

    const handleSave = async () => {
        try {
            setIsLoading(true);

            // Atualizar dados básicos do negócio
            const updateData: UpdateBusinessRequest = {
                name: businessData.name,
                ownerName: businessData.ownerName,
                description: businessData.description,
                type: businessData.type,
                email: businessData.email,
                phone: businessData.phone,
                logo: businessData.logo,
                address: {
                    street: addressData.street,
                    number: addressData.number,
                    complement: addressData.complement,
                    neighborhood: addressData.neighborhood,
                    city: addressData.city,
                    state: addressData.state,
                    zipCode: addressData.zipCode.replace(/\D/g, '') // Remove formatação do CEP
                }
            };

            await apiClient.updateProfile(updateData);

            // Preparar dados dos horários de funcionamento
            const operatingHoursData = Object.entries(businessHours).map(([dayKey, hours]) => ({
                dayOfWeek: reverseDayMapping[dayKey as keyof typeof reverseDayMapping] as DayOfWeek,
                openTime: hours.openTime,
                closeTime: hours.closeTime,
                isOpen: hours.isOpen
            }));

            // Atualizar horários de funcionamento
            await apiClient.updateOperatingHours({
                operatingHours: operatingHoursData
            });

            await fetchDashboardStats();

            setIsEditing(false);
            toast.success('Perfil e horários atualizados com sucesso!');
        } catch (error: any) {
            toast.error(error.message || 'Erro ao atualizar perfil');
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (field: string, value: string) => {
        setBusinessData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleAddressChange = (field: string, value: string) => {
        if (field === 'zipCode') {
            handleCepChange(value);
        } else {
            setAddressData(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handleHoursChange = (day: string, field: string, value: string | boolean) => {
        setBusinessHours(prev => ({
            ...prev,
            [day]: {
                ...prev[day],
                [field]: value
            }
        }));
    };

    const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validações do arquivo
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            toast.error('Apenas arquivos JPEG, PNG ou WebP são permitidos');
            return;
        }

        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            toast.error('O arquivo deve ter no máximo 5MB');
            return;
        }

        try {
            setIsUploadingLogo(true);
            const response = await apiClient.uploadLogo(file);

            setBusinessData(prev => ({
                ...prev,
                logo: response.logoUrl
            }));

            await fetchDashboardStats();
            toast.success('Logo atualizado com sucesso!');
        } catch (error: any) {
            toast.error(error.message || 'Erro ao fazer upload do logo');
        } finally {
            setIsUploadingLogo(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    // Função para formatar horário no formato hh:mm
    const formatTime = (timeString: string): string => {
        if (!timeString) return '';

        // Se já está no formato correto, retorna como está
        if (timeString.includes(':') && timeString.length === 5) {
            return timeString;
        }

        // Se tem : mas é maior que 5 caracteres (ex: "08:30:00"), remove os segundos
        if (timeString.includes(':') && timeString.length === 8) {
            return timeString.slice(0, 5);
        }

        // Se é apenas números, formata
        const time = timeString.replace(/\D/g, '');
        if (time.length === 4) {
            return `${time.slice(0, 2)}:${time.slice(2, 4)}`;
        }

        return timeString;
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2">
                        <Camera className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                        Perfil do Negócio
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                        Gerencie as informações do seu negócio e status de verificação
                    </p>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4">
                    {isEditing ? (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => setIsEditing(false)}
                                disabled={isLoading}
                                className="btn-mobile w-full sm:w-auto"
                            >
                                Cancelar
                            </Button>
                            <Button
                                onClick={handleSave}
                                className="btn-mobile bg-primary hover:bg-primary/90 w-full sm:w-auto"
                                disabled={isLoading}
                            >
                                <Save size={16} className="mr-2" />
                                <span className="text-sm">
                                    {isLoading ? 'Salvando...' : 'Salvar Alterações'}
                                </span>
                            </Button>
                        </>
                    ) : (
                        <Button
                            onClick={() => setIsEditing(true)}
                            className="btn-mobile bg-primary hover:bg-primary/90 w-full sm:w-auto"
                        >
                            <span className="text-sm">Editar Perfil</span>
                        </Button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                {/* Main Profile Information */}
                <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                    {/* Basic Information */}
                    <Card className="card-mobile">
                        <CardHeader>
                            <CardTitle className="text-base sm:text-lg">Informações Básicas</CardTitle>
                            <CardDescription className="text-sm">
                                Atualize os detalhes do seu negócio e informações de contato
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 sm:space-y-6">
                            {/* Logo Upload */}
                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
                                <div className="relative">
                                    <img
                                        src={businessData.logo || '/placeholder.svg'}
                                        alt="Logo do Negócio"
                                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover border border-border"
                                    />
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploadingLogo}
                                    >
                                        <Camera size={14} />
                                    </Button>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/jpg,image/png,image/webp"
                                        onChange={handleLogoUpload}
                                        className="hidden"
                                    />
                                </div>
                                <div className="text-center sm:text-left flex-1">
                                    <p className="text-sm font-medium text-card-foreground">Logo do Negócio</p>
                                    <p className="text-xs sm:text-sm text-muted-foreground mb-2">
                                        Faça upload de um logo de alta qualidade para seu negócio
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="btn-mobile w-full sm:w-auto"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploadingLogo}
                                    >
                                        <Upload size={14} className="mr-2" />
                                        <span className="text-xs sm:text-sm">
                                            {isUploadingLogo ? 'Enviando...' : 'Enviar Novo Logo'}
                                        </span>
                                    </Button>
                                </div>
                            </div>

                            {/* Business Name */}
                            <div className="space-y-2">
                                <Label htmlFor="businessName" className="text-sm">Nome do Negócio</Label>
                                {isEditing ? (
                                    <Input
                                        id="businessName"
                                        value={businessData.name}
                                        onChange={(e) => handleInputChange('name', e.target.value)}
                                        className="text-sm"
                                    />
                                ) : (
                                    <p className="text-card-foreground text-sm sm:text-base">
                                        {businessData.name || 'Não informado'}
                                    </p>
                                )}
                            </div>

                            {/* Owner Name */}
                            <div className="space-y-2">
                                <Label htmlFor="ownerName" className="text-sm">Nome do Proprietário</Label>
                                {isEditing ? (
                                    <Input
                                        id="ownerName"
                                        value={businessData.ownerName}
                                        onChange={(e) => handleInputChange('ownerName', e.target.value)}
                                        className="text-sm"
                                    />
                                ) : (
                                    <p className="text-card-foreground text-sm sm:text-base">
                                        {businessData.ownerName || 'Não informado'}
                                    </p>
                                )}
                            </div>

                            {/* Business Type */}
                            <div className="space-y-2">
                                <Label htmlFor="businessType" className="text-sm">Tipo de Negócio</Label>
                                {isEditing ? (
                                    <select
                                        id="businessType"
                                        value={businessData.type}
                                        onChange={(e) => handleInputChange('type', e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        {Object.entries(businessTypeLabels).map(([value, label]) => (
                                            <option key={value} value={value}>
                                                {label}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <p className="text-card-foreground text-sm sm:text-base">
                                        {businessTypeLabels[businessData.type] || businessTypeLabels['PETSHOP']}
                                    </p>
                                )}
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label htmlFor="description" className="text-sm">Descrição</Label>
                                {isEditing ? (
                                    <textarea
                                        id="description"
                                        value={businessData.description}
                                        onChange={(e) => handleInputChange('description', e.target.value)}
                                        className="w-full min-h-[80px] sm:min-h-[100px] px-3 py-2 text-sm border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Descreva seu negócio..."
                                    />
                                ) : (
                                    <p className="text-card-foreground text-sm sm:text-base">
                                        {businessData.description || 'Não informado'}
                                    </p>
                                )}
                            </div>

                            {/* Contact Information */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="text-sm">Telefone</Label>
                                    {isEditing ? (
                                        <Input
                                            id="phone"
                                            value={businessData.phone}
                                            onChange={(e) => handleInputChange('phone', e.target.value)}
                                            placeholder="(11) 99999-9999"
                                            className="text-sm"
                                        />
                                    ) : (
                                        <div className="flex items-center text-card-foreground text-sm sm:text-base">
                                            <Phone size={16} className="mr-2 flex-shrink-0" />
                                            <span className="truncate">{businessData.phone || 'Não informado'}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-sm">Email</Label>
                                    {isEditing ? (
                                        <Input
                                            id="email"
                                            type="email"
                                            value={businessData.email}
                                            onChange={(e) => handleInputChange('email', e.target.value)}
                                            className="text-sm"
                                        />
                                    ) : (
                                        <div className="flex items-center text-card-foreground text-sm sm:text-base">
                                            <Mail size={16} className="mr-2 flex-shrink-0" />
                                            <span className="truncate">{businessData.email || 'Não informado'}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Address Information */}
                            <div className="space-y-4">
                                <h4 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                                    <MapPin size={18} />
                                    Endereço
                                </h4>

                                {/* CEP com busca automática */}
                                <div className="space-y-2">
                                    <Label htmlFor="zipCode" className="text-sm">CEP</Label>
                                    {isEditing ? (
                                        <div className="relative">
                                            <Input
                                                id="zipCode"
                                                value={addressData.zipCode}
                                                onChange={(e) => handleAddressChange('zipCode', e.target.value)}
                                                placeholder="00000-000"
                                                maxLength={9}
                                                className="text-sm"
                                            />
                                            {isSearchingCep && (
                                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                                    <Search size={16} className="animate-spin text-blue-500" />
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-card-foreground text-sm sm:text-base">
                                            {addressData.zipCode || 'Não informado'}
                                        </p>
                                    )}
                                    {isEditing && (
                                        <p className="text-xs text-muted-foreground">
                                            Digite o CEP para buscar o endereço automaticamente
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="sm:col-span-2 space-y-2">
                                        <Label htmlFor="street" className="text-sm">Rua</Label>
                                        {isEditing ? (
                                            <Input
                                                id="street"
                                                value={addressData.street}
                                                onChange={(e) => handleAddressChange('street', e.target.value)}
                                                placeholder="Nome da rua"
                                                className="text-sm"
                                            />
                                        ) : (
                                            <p className="text-card-foreground text-sm sm:text-base">
                                                {addressData.street || 'Não informado'}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="number" className="text-sm">Número</Label>
                                        {isEditing ? (
                                            <Input
                                                id="number"
                                                value={addressData.number}
                                                onChange={(e) => handleAddressChange('number', e.target.value)}
                                                placeholder="123"
                                                className="text-sm"
                                            />
                                        ) : (
                                            <p className="text-card-foreground text-sm sm:text-base">
                                                {addressData.number || 'Não informado'}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="complement" className="text-sm">Complemento</Label>
                                        {isEditing ? (
                                            <Input
                                                id="complement"
                                                value={addressData.complement}
                                                onChange={(e) => handleAddressChange('complement', e.target.value)}
                                                placeholder="Apartamento, Sala, etc."
                                                className="text-sm"
                                            />
                                        ) : (
                                            <p className="text-card-foreground text-sm sm:text-base">
                                                {addressData.complement || 'Não informado'}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="neighborhood" className="text-sm">Bairro</Label>
                                        {isEditing ? (
                                            <Input
                                                id="neighborhood"
                                                value={addressData.neighborhood}
                                                onChange={(e) => handleAddressChange('neighborhood', e.target.value)}
                                                placeholder="Nome do bairro"
                                                className="text-sm"
                                            />
                                        ) : (
                                            <p className="text-card-foreground text-sm sm:text-base">
                                                {addressData.neighborhood || 'Não informado'}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="city" className="text-sm">Cidade</Label>
                                        {isEditing ? (
                                            <Input
                                                id="city"
                                                value={addressData.city}
                                                onChange={(e) => handleAddressChange('city', e.target.value)}
                                                placeholder="Nome da cidade"
                                                className="text-sm"
                                            />
                                        ) : (
                                            <p className="text-card-foreground text-sm sm:text-base">
                                                {addressData.city || 'Não informado'}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="state" className="text-sm">Estado</Label>
                                        {isEditing ? (
                                            <Input
                                                id="state"
                                                value={addressData.state}
                                                onChange={(e) => handleAddressChange('state', e.target.value)}
                                                placeholder="SP"
                                                maxLength={2}
                                                className="text-sm"
                                            />
                                        ) : (
                                            <p className="text-card-foreground text-sm sm:text-base">
                                                {addressData.state || 'Não informado'}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Business Hours */}
                    <Card className="card-mobile">
                        <CardHeader>
                            <CardTitle className="flex items-center text-base sm:text-lg">
                                <Clock size={18} className="mr-2" />
                                Horário de Funcionamento
                            </CardTitle>
                            <CardDescription className="text-sm">
                                Defina seus horários de funcionamento para cada dia da semana
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3 sm:space-y-4">
                                {Object.entries(dayNames).map(([key, dayName]) => (
                                    <div key={key} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
                                        <div className="flex items-center space-x-3 sm:space-x-4">
                                            {isEditing && (
                                                <input
                                                    type="checkbox"
                                                    checked={businessHours[key]?.isOpen || false}
                                                    onChange={(e) => handleHoursChange(key, 'isOpen', e.target.checked)}
                                                    className="rounded border-gray-300"
                                                />
                                            )}
                                            <span className="w-24 sm:w-32 font-medium text-sm sm:text-base">
                                                {dayName}
                                            </span>
                                        </div>

                                        {businessHours[key]?.isOpen ? (
                                            isEditing ? (
                                                <div className="flex items-center space-x-2 text-sm">
                                                    <Input
                                                        type="time"
                                                        value={formatTime(businessHours[key]?.openTime || '09:00')}
                                                        onChange={(e) => handleHoursChange(key, 'openTime', e.target.value)}
                                                        className="w-24 sm:w-32 text-sm"
                                                    />
                                                    <span className="text-muted-foreground">às</span>
                                                    <Input
                                                        type="time"
                                                        value={formatTime(businessHours[key]?.closeTime || '18:00')}
                                                        onChange={(e) => handleHoursChange(key, 'closeTime', e.target.value)}
                                                        className="w-24 sm:w-32 text-sm"
                                                    />
                                                </div>
                                            ) : (
                                                <span className="text-card-foreground text-sm sm:text-base">
                                                    {formatTime(businessHours[key]?.openTime || '09:00')} - {formatTime(businessHours[key]?.closeTime || '18:00')}
                                                </span>
                                            )
                                        ) : (
                                            <span className="text-muted-foreground text-sm sm:text-base">Fechado</span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-4 sm:space-y-6">
                    {/* Verification Status */}
                    <Card className="card-mobile">
                        <CardHeader>
                            <CardTitle className="text-base sm:text-lg">Status de Verificação</CardTitle>
                            <CardDescription className="text-sm">
                                Progresso da verificação da sua conta
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 sm:space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-xs sm:text-sm">Licença do Negócio</span>
                                <Badge className={`${getStatusColor(verificationStatus.businessLicense)} text-xs`}>
                                    <div className="flex items-center gap-1">
                                        {getStatusIcon(verificationStatus.businessLicense)}
                                        <span className="hidden sm:inline">
                                            {verificationStatus.businessLicense === 'verified' ? 'Verificado' :
                                                verificationStatus.businessLicense === 'pending' ? 'Pendente' : 'Rejeitado'}
                                        </span>
                                        <span className="sm:hidden">
                                            {verificationStatus.businessLicense === 'verified' ? 'OK' :
                                                verificationStatus.businessLicense === 'pending' ? 'Pend.' : 'Rej.'}
                                        </span>
                                    </div>
                                </Badge>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-xs sm:text-sm">Licença Veterinária</span>
                                <Badge className={`${getStatusColor(verificationStatus.veterinaryLicense)} text-xs`}>
                                    <div className="flex items-center gap-1">
                                        {getStatusIcon(verificationStatus.veterinaryLicense)}
                                        <span className="hidden sm:inline">
                                            {verificationStatus.veterinaryLicense === 'verified' ? 'Verificado' :
                                                verificationStatus.veterinaryLicense === 'pending' ? 'Pendente' : 'Rejeitado'}
                                        </span>
                                        <span className="sm:hidden">
                                            {verificationStatus.veterinaryLicense === 'verified' ? 'OK' :
                                                verificationStatus.veterinaryLicense === 'pending' ? 'Pend.' : 'Rej.'}
                                        </span>
                                    </div>
                                </Badge>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-xs sm:text-sm">Seguro</span>
                                <Badge className={`${getStatusColor(verificationStatus.insurance)} text-xs`}>
                                    <div className="flex items-center gap-1">
                                        {getStatusIcon(verificationStatus.insurance)}
                                        <span className="hidden sm:inline">
                                            {verificationStatus.insurance === 'verified' ? 'Verificado' :
                                                verificationStatus.insurance === 'pending' ? 'Pendente' : 'Rejeitado'}
                                        </span>
                                        <span className="sm:hidden">
                                            {verificationStatus.insurance === 'verified' ? 'OK' :
                                                verificationStatus.insurance === 'pending' ? 'Pend.' : 'Rej.'}
                                        </span>
                                    </div>
                                </Badge>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-xs sm:text-sm">Verificação de Antecedentes</span>
                                <Badge className={`${getStatusColor(verificationStatus.backgroundCheck)} text-xs`}>
                                    <div className="flex items-center gap-1">
                                        {getStatusIcon(verificationStatus.backgroundCheck)}
                                        <span className="hidden sm:inline">
                                            {verificationStatus.backgroundCheck === 'verified' ? 'Verificado' :
                                                verificationStatus.backgroundCheck === 'pending' ? 'Pendente' : 'Rejeitado'}
                                        </span>
                                        <span className="sm:hidden">
                                            {verificationStatus.backgroundCheck === 'verified' ? 'OK' :
                                                verificationStatus.backgroundCheck === 'pending' ? 'Pend.' : 'Rej.'}
                                        </span>
                                    </div>
                                </Badge>
                            </div>

                            <Button variant="outline" className="btn-mobile w-full mt-4">
                                <Upload size={16} className="mr-2" />
                                <span className="text-sm">Enviar Documentos</span>
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Performance Overview */}
                    <Card className="card-mobile">
                        <CardHeader>
                            <CardTitle className="flex items-center text-base sm:text-lg">
                                <TrendingUp size={18} className="mr-2" />
                                Visão Geral de Performance
                            </CardTitle>
                            <CardDescription className="text-sm">
                                Estatísticas do seu negócio
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 sm:space-y-4">
                            {isLoadingStats || isLoadingAverages ? (
                                <div className="space-y-3">
                                    <div className="animate-pulse">
                                        <div className="flex items-center justify-between">
                                            <div className="h-4 bg-muted rounded w-24"></div>
                                            <div className="h-4 bg-muted rounded w-16"></div>
                                        </div>
                                    </div>
                                    <div className="animate-pulse">
                                        <div className="flex items-center justify-between">
                                            <div className="h-4 bg-muted rounded w-32"></div>
                                            <div className="h-4 bg-muted rounded w-12"></div>
                                        </div>
                                    </div>
                                    <div className="animate-pulse">
                                        <div className="flex items-center justify-between">
                                            <div className="h-4 bg-muted rounded w-28"></div>
                                            <div className="h-4 bg-muted rounded w-20"></div>
                                        </div>
                                    </div>
                                    <div className="animate-pulse">
                                        <div className="flex items-center justify-between">
                                            <div className="h-4 bg-muted rounded w-36"></div>
                                            <div className="h-4 bg-muted rounded w-16"></div>
                                        </div>
                                    </div>
                                </div>
                            ) : monthlyAverages ? (
                                <>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-muted-foreground" />
                                            <span className="text-xs sm:text-sm text-muted-foreground">Média Mensal de Agendamentos</span>
                                        </div>
                                        <span className="font-semibold text-sm sm:text-base">{monthlyAverages.averageMonthlyAppointments}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <DollarSign className="w-4 h-4 text-muted-foreground" />
                                            <span className="text-xs sm:text-sm text-muted-foreground">Receita Bruta Média Mensal</span>
                                        </div>
                                        <span className="font-semibold text-sm sm:text-base">
                                            {new Intl.NumberFormat('pt-BR', {
                                                style: 'currency',
                                                currency: 'BRL'
                                            }).format(monthlyAverages.averageMonthlyRevenue)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Users className="w-4 h-4 text-muted-foreground" />
                                            <span className="text-xs sm:text-sm text-muted-foreground">Média Mensal de Pets Atendidos</span>
                                        </div>
                                        <span className="font-semibold text-sm sm:text-base">{monthlyAverages.averageMonthlyPetsServed}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <TrendingUp className="w-4 h-4 text-muted-foreground" />
                                            <span className="text-xs sm:text-sm text-muted-foreground">Média Mensal de Ocupação</span>
                                        </div>
                                        <span className="font-semibold text-sm sm:text-base">
                                            {monthlyAverages.averageMonthlyOccupancyRate}%
                                        </span>
                                    </div>

                                    {/* Refresh button */}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            fetchDashboardStats();
                                            fetchMonthlyAverages();
                                        }}
                                        disabled={isLoadingStats || isLoadingAverages}
                                        className="w-full mt-2"
                                    >
                                        <TrendingUp size={14} className="mr-2" />
                                        <span className="text-xs">Atualizar Dados</span>
                                    </Button>
                                </>
                            ) : (
                                <div className="text-center py-4">
                                    <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                                    <p className="text-sm text-muted-foreground">
                                        Dados de performance não disponíveis
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            fetchDashboardStats();
                                            fetchMonthlyAverages();
                                        }}
                                        className="mt-2"
                                    >
                                        <TrendingUp size={14} className="mr-2" />
                                        Tentar Novamente
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default BusinessProfile;
