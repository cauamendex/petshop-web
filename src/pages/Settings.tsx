import { useState, useEffect, useRef, useCallback } from 'react';
import {
    User, Bell, Shield, CreditCard, Moon, Sun, Settings as SettingsIcon,
    ChevronRight, Camera, MapPin, Clock, Save, Upload,
    CheckCircle2, Building2, Eye, EyeOff, Lock, Key,
    Phone, Mail, Banknote, Building, AlertCircle, ToggleLeft, ToggleRight,
    Loader2, Info, Check, ChevronsUpDown
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useAuth } from '@/contexts/AuthContext';
import apiClient from '@/lib/api';
import type { Business, DayOfWeek, UpdateBusinessRequest, DashboardStats, MonthlyAverages, BusinessRecipient, CreateBusinessRecipientRequest, UpdateBusinessRecipientRequest, PagarmeVerificationResponse, BankOption } from '@/types/api';
import { BusinessType } from '@/types/api';
import { getColorFromName, getInitials } from '@/utils/colorUtils';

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

const Settings = () => {
    const { theme, setTheme } = useTheme();
    const { business: authBusiness, checkAuth } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isUploadingLogo, setIsUploadingLogo] = useState(false);
    const [isSearchingCep, setIsSearchingCep] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [activeModal, setActiveModal] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Business profile data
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

    // Password change state
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    // Notification settings state
    const [notificationSettings, setNotificationSettings] = useState({
        pushNotifications: false,
    });

    // Privacy settings state
    const [privacySettings, setPrivacySettings] = useState({
        publicProfile: true
    });

    // Billing settings state - simplificado para recipient
    const [recipientData, setRecipientData] = useState({
        name: '',
        email: '',
        document: '', // CPF ou CNPJ formatado
        documentType: 'cpf' as 'cpf' | 'cnpj', // Tipo do documento
        bankCode: '',
        branchNumber: '',
        branchCheckDigit: '',
        accountNumber: '',
        accountCheckDigit: '',
        accountType: 'checking' as 'checking' | 'savings'
    });

    // Funções de formatação de documentos
    const formatCPF = (value: string): string => {
        const numbers = value.replace(/\D/g, '');
        if (numbers.length <= 11) {
            return numbers
                .replace(/(\d{3})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        }
        return value;
    };

    const formatCNPJ = (value: string): string => {
        const numbers = value.replace(/\D/g, '');
        if (numbers.length <= 14) {
            return numbers
                .replace(/(\d{2})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d)/, '$1/$2')
                .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
        }
        return value;
    };

    const formatDocument = (value: string, type: 'cpf' | 'cnpj'): string => {
        return type === 'cpf' ? formatCPF(value) : formatCNPJ(value);
    };

    const getDocumentMaxLength = (type: 'cpf' | 'cnpj'): number => {
        return type === 'cpf' ? 14 : 18; // CPF: 000.000.000-00 (14), CNPJ: 00.000.000/0000-00 (18)
    };

    const getDocumentPlaceholder = (type: 'cpf' | 'cnpj'): string => {
        return type === 'cpf' ? '000.000.000-00' : '00.000.000/0000-00';
    };

    // States para criação de recipient
    const [isSavingRecipient, setIsSavingRecipient] = useState(false);
    const [recipientCreated, setRecipientCreated] = useState(false);
    const [banks, setBanks] = useState<BankOption[]>([]);
    const [isLoadingBanks, setIsLoadingBanks] = useState(false);
    const [bankComboboxOpen, setBankComboboxOpen] = useState(false); // Estado para combobox de bancos

    // Load business data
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

            // Set privacy settings based on business active status
            setPrivacySettings({
                publicProfile: authBusiness.isActive || false
            });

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
            }
        }
    }, [authBusiness]);

    // Load notification settings when account tab is active
    useEffect(() => {
        if (activeTab === 'account' && authBusiness) {
            loadNotificationSettings();
        }
    }, [activeTab, authBusiness]);

    const loadNotificationSettings = async () => {
        try {
            const response = await apiClient.get('/notifications/settings');
            if (response.success) {
                // Simplify to just show push notifications status
                setNotificationSettings({
                    pushNotifications: response.data.pushNotifications || false
                });
            }
        } catch (error) {
            console.error('Error loading notification settings:', error);
            // Keep default settings if loading fails
        }
    };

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

            setAddressData(prev => ({
                ...prev,
                street: data.logradouro || prev.street,
                neighborhood: data.bairro || prev.neighborhood,
                city: data.localidade || prev.city,
                state: data.uf || prev.state,
                complement: data.complemento || prev.complement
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
        setAddressData(prev => ({ ...prev, zipCode: cleanValue }));

        if (cleanValue.length === 8) {
            searchAddressByCep(cleanValue);
        }
    };

    const handleSave = async () => {
        setIsLoading(true);
        try {
            // Update basic business information
            const updateData: UpdateBusinessRequest = {
                ...businessData,
                address: addressData
            };

            await apiClient.updateProfile(updateData);

            // Update operating hours separately
            const operatingHours = Object.entries(businessHours).map(([day, hours]) => ({
                dayOfWeek: reverseDayMapping[day as keyof typeof reverseDayMapping] as DayOfWeek,
                openTime: hours.openTime,
                closeTime: hours.closeTime,
                isOpen: hours.isOpen
            }));

            await apiClient.updateOperatingHours({ operatingHours });

            toast.success('Perfil atualizado com sucesso!');
            setIsEditing(false);
        } catch (error: any) {
            console.error('Error updating business:', error);
            toast.error(error.response?.data?.message || 'Erro ao atualizar perfil');
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (field: string, value: string) => {
        setBusinessData(prev => ({ ...prev, [field]: value }));
    };

    const handleAddressChange = (field: string, value: string) => {
        if (field === 'zipCode') {
            handleCepChange(value);
        } else {
            setAddressData(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleHoursChange = (day: string, field: string, value: string | boolean) => {
        setBusinessHours(prev => ({
            ...prev,
            [day]: { ...prev[day], [field]: value }
        }));
    };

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
            setBusinessData(prev => ({ ...prev, logo: response.logoUrl }));
            toast.success('Logo atualizado com sucesso!');
        } catch (error: any) {
            console.error('Error uploading logo:', error);
            toast.error(error.response?.data?.message || 'Erro ao fazer upload da logo');
        } finally {
            setIsUploadingLogo(false);
        }
    };

    // Password change handler
    const handlePasswordChange = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('As senhas não coincidem');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error('A nova senha deve ter pelo menos 6 caracteres');
            return;
        }

        setIsChangingPassword(true);
        try {
            await apiClient.post('/auth/change-password', {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });

            toast.success('Senha alterada com sucesso!');
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Erro ao alterar senha');
        } finally {
            setIsChangingPassword(false);
        }
    };

    // Notification settings handler
    const handleNotificationSettingsChange = async (setting: string, value: boolean) => {
        try {
            if (value && setting === 'pushNotifications') {
                // Se está tentando habilitar notificações, primeiro verificar/solicitar permissão
                if (!('Notification' in window)) {
                    toast.error('Seu navegador não suporta notificações');
                    return;
                }

                if (!('serviceWorker' in navigator)) {
                    toast.error('Seu navegador não suporta service workers');
                    return;
                }

                if (Notification.permission !== 'granted') {
                    const permission = await Notification.requestPermission();
                    if (permission !== 'granted') {
                        toast.error('Permissão para notificações negada');
                        return;
                    }
                }

                // Registrar service worker se necessário
                try {
                    const registration = await navigator.serviceWorker.register('/sw.js');
                    console.log('Service Worker registered:', registration);
                } catch (error) {
                    console.error('Service Worker registration failed:', error);
                    toast.error('Erro ao registrar service worker');
                    return;
                }
            }

            // Update local state
            setNotificationSettings(prev => ({
                ...prev,
                [setting]: value
            }));

            // Send all settings to backend (keeping the full structure for backend compatibility)
            const fullSettings = {
                emailNotifications: true, // Default values for backend
                pushNotifications: value, // Use the new value directly since we only have one setting
                smsNotifications: false,
                marketingEmails: true,
                appointmentReminders: true,
                statusUpdates: true,
                promotionalOffers: false
            };

            const response = await apiClient.post('/notifications/settings', fullSettings);

            if (response.success) {
                toast.success(value ? 'Notificações habilitadas!' : 'Notificações desabilitadas!');
            } else {
                throw new Error('Failed to update settings');
            }
        } catch (error) {
            console.error('Error updating notification settings:', error);
            toast.error('Erro ao atualizar configurações de notificação');

            // Revert local state on error
            setNotificationSettings(prev => ({
                ...prev,
                [setting]: !value
            }));
        }
    };

    // Handle settings actions
    const handleSettingAction = (action: string) => {
        setActiveModal(action);
    };

    // Modal components
    const renderModal = () => {
        if (!activeModal) return null;

        const closeModal = () => setActiveModal(null);

        switch (activeModal) {
            case 'profile-visibility':
                return (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-background rounded-lg max-w-md w-full p-6">
                            <h3 className="text-lg font-semibold mb-4">Visibilidade do Perfil</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium">Perfil Público</p>
                                        <p className="text-sm text-muted-foreground">Permite que clientes encontrem seu negócio</p>
                                    </div>
                                    <Switch defaultChecked />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium">Mostrar Telefone</p>
                                        <p className="text-sm text-muted-foreground">Exibe seu telefone no perfil público</p>
                                    </div>
                                    <Switch defaultChecked />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium">Mostrar Endereço</p>
                                        <p className="text-sm text-muted-foreground">Exibe seu endereço no perfil público</p>
                                    </div>
                                    <Switch defaultChecked />
                                </div>
                            </div>
                            <div className="flex gap-2 mt-6">
                                <Button variant="outline" onClick={closeModal} className="flex-1">
                                    Cancelar
                                </Button>
                                <Button onClick={closeModal} className="flex-1">
                                    Salvar
                                </Button>
                            </div>
                        </div>
                    </div>
                );

            case 'customer-data':
                return (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-background rounded-lg max-w-md w-full p-6">
                            <h3 className="text-lg font-semibold mb-4">Dados dos Clientes</h3>
                            <div className="space-y-4">
                                <div>
                                    <Label>Retenção de Dados</Label>
                                    <Select defaultValue="2-years">
                                        <SelectTrigger className="mt-1">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1-year">1 ano</SelectItem>
                                            <SelectItem value="2-years">2 anos</SelectItem>
                                            <SelectItem value="5-years">5 anos</SelectItem>
                                            <SelectItem value="indefinite">Indefinido</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium">Compartilhar com Parceiros</p>
                                        <p className="text-sm text-muted-foreground">Para melhorar nossos serviços</p>
                                    </div>
                                    <Switch />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium">Análise de Dados</p>
                                        <p className="text-sm text-muted-foreground">Para relatórios e insights</p>
                                    </div>
                                    <Switch defaultChecked />
                                </div>
                            </div>
                            <div className="flex gap-2 mt-6">
                                <Button variant="outline" onClick={closeModal} className="flex-1">
                                    Cancelar
                                </Button>
                                <Button onClick={closeModal} className="flex-1">
                                    Salvar
                                </Button>
                            </div>
                        </div>
                    </div>
                );

            case 'login-history':
                return (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-background rounded-lg max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto">
                            <h3 className="text-lg font-semibold mb-4">Histórico de Login</h3>
                            <div className="space-y-3">
                                {[
                                    { date: '2024-01-15 14:30', device: 'Chrome - Windows', location: 'São Paulo, SP', status: 'Sucesso' },
                                    { date: '2024-01-15 09:15', device: 'Safari - iPhone', location: 'São Paulo, SP', status: 'Sucesso' },
                                    { date: '2024-01-14 16:45', device: 'Chrome - Windows', location: 'São Paulo, SP', status: 'Sucesso' },
                                    { date: '2024-01-13 10:20', device: 'Chrome - Android', location: 'Rio de Janeiro, RJ', status: 'Falha' },
                                ].map((login, index) => (
                                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                                        <div>
                                            <p className="font-medium">{login.device}</p>
                                            <p className="text-sm text-muted-foreground">{login.date} - {login.location}</p>
                                        </div>
                                        <Badge variant={login.status === 'Sucesso' ? 'default' : 'destructive'}>
                                            {login.status}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                            <Button onClick={closeModal} className="w-full mt-6">
                                Fechar
                            </Button>
                        </div>
                    </div>
                );

            case 'two-factor':
                return (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-background rounded-lg max-w-md w-full p-6">
                            <h3 className="text-lg font-semibold mb-4">Autenticação em Duas Etapas</h3>
                            <div className="text-center space-y-4">
                                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                                    <Shield className="w-8 h-8 text-primary" />
                                </div>
                                <div>
                                    <p className="font-medium">Proteja sua conta</p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Adicione uma camada extra de segurança com autenticação por SMS ou aplicativo
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <Button className="w-full" variant="outline">
                                        <span>📱</span>
                                        Configurar via SMS
                                    </Button>
                                    <Button className="w-full" variant="outline">
                                        <span>🔐</span>
                                        Usar Aplicativo Autenticador
                                    </Button>
                                </div>
                            </div>
                            <Button variant="outline" onClick={closeModal} className="w-full mt-4">
                                Cancelar
                            </Button>
                        </div>
                    </div>
                );

            case 'connected-devices':
                return (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-background rounded-lg max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto">
                            <h3 className="text-lg font-semibold mb-4">Dispositivos Conectados</h3>
                            <div className="space-y-3">
                                {[
                                    { device: 'Chrome - Windows', location: 'São Paulo, SP', lastAccess: '2024-01-15 14:30', current: true },
                                    { device: 'Safari - iPhone', location: 'São Paulo, SP', lastAccess: '2024-01-15 09:15', current: false },
                                    { device: 'Chrome - Android', location: 'Rio de Janeiro, RJ', lastAccess: '2024-01-13 10:20', current: false },
                                ].map((device, index) => (
                                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium">{device.device}</p>
                                                {device.current && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        Atual
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {device.location} • Último acesso: {device.lastAccess}
                                            </p>
                                        </div>
                                        {!device.current && (
                                            <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                                                Desconectar
                                            </Button>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <Button onClick={closeModal} className="w-full mt-6">
                                Fechar
                            </Button>
                        </div>
                    </div>
                );

            case 'data-backup':
                return (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-background rounded-lg max-w-md w-full p-6">
                            <h3 className="text-lg font-semibold mb-4">Backup de Dados</h3>
                            <div className="space-y-4">
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <CheckCircle2 className="w-8 h-8 text-green-600" />
                                    </div>
                                    <p className="font-medium">Último backup</p>
                                    <p className="text-sm text-muted-foreground">15/01/2024 às 02:30</p>
                                </div>

                                <div className="space-y-3 border-t pt-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium">Backup Automático</p>
                                            <p className="text-sm text-muted-foreground">Backup diário às 02:00</p>
                                        </div>
                                        <Switch defaultChecked />
                                    </div>

                                    <div>
                                        <Label>Frequência</Label>
                                        <Select defaultValue="daily">
                                            <SelectTrigger className="mt-1">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="daily">Diário</SelectItem>
                                                <SelectItem value="weekly">Semanal</SelectItem>
                                                <SelectItem value="monthly">Mensal</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <Button className="w-full" variant="outline">
                                        Fazer Backup Agora
                                    </Button>
                                    <Button className="w-full" variant="outline">
                                        Baixar Backup
                                    </Button>
                                </div>
                            </div>
                            <Button variant="outline" onClick={closeModal} className="w-full mt-4">
                                Fechar
                            </Button>
                        </div>
                    </div>
                );

            default:
                return (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-background rounded-lg max-w-md w-full p-6">
                            <h3 className="text-lg font-semibold mb-4">Em Desenvolvimento</h3>
                            <p className="text-muted-foreground mb-4">
                                Esta funcionalidade está sendo desenvolvida e estará disponível em breve.
                            </p>
                            <Button onClick={closeModal} className="w-full">
                                Fechar
                            </Button>
                        </div>
                    </div>
                );
        }
    };

    // Privacy settings handlers
    const handlePrivacyChange = async (setting: string, value: boolean) => {
        if (setting === 'publicProfile') {
            try {
                if (value) {
                    // Activate business
                    await apiClient.patch(`/businesses/${authBusiness?.id}/activate`);
                    toast.success('Negócio ativado! Agora você está visível para clientes.');
                } else {
                    // Deactivate business - we need to implement this endpoint
                    await apiClient.patch(`/businesses/${authBusiness?.id}/deactivate`);
                    toast.success('Negócio desativado. Você não está mais visível para novos clientes.');
                }

                // Update local state
                setPrivacySettings(prev => ({
                    ...prev,
                    [setting]: value
                }));

                // Refresh auth data to update business status
                await checkAuth();
            } catch (error: any) {
                console.error('Error updating business status:', error);
                toast.error(error.response?.data?.message || 'Erro ao atualizar status do negócio');

                // Revert local state on error
                setPrivacySettings(prev => ({
                    ...prev,
                    [setting]: !value
                }));
            }
        } else {
            setPrivacySettings(prev => ({
                ...prev,
                [setting]: value
            }));
            toast.success('Configuração de privacidade atualizada!');
        }
    };

    // Novo useEffect para inicializar dados básicos
    useEffect(() => {
        if (authBusiness) {
            // Preencher dados básicos do business no formulário de recipient
            setRecipientData(prev => ({
                ...prev,
                name: authBusiness.ownerName || '',
                email: authBusiness.email || ''
            }));
        }
    }, [authBusiness]);

    // Carregar lista de bancos
    useEffect(() => {
        loadBanks();
    }, []);

    const loadBanks = async () => {
        try {
            setIsLoadingBanks(true);
            const banksList = await apiClient.getBanks();
            setBanks(banksList);
        } catch (error) {
            console.error('Error loading banks:', error);
            toast.error('Erro ao carregar lista de bancos');
        } finally {
            setIsLoadingBanks(false);
        }
    };

    // Handler para mudanças no formulário de recipient
    const handleRecipientDataChange = (field: string, value: string) => {
        if (field === 'document') {
            // Aplicar formatação ao documento
            const formattedValue = formatDocument(value, recipientData.documentType);
            setRecipientData(prev => ({
                ...prev,
                [field]: formattedValue
            }));
        } else if (field === 'documentType') {
            // Quando muda o tipo, limpa o documento para evitar formatação incorreta
            setRecipientData(prev => ({
                ...prev,
                [field]: value as 'cpf' | 'cnpj',
                document: '' // Limpa o documento ao mudar o tipo
            }));
        } else {
            setRecipientData(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    // Salvar dados do recipient na PagarMe
    const handleCreateRecipient = async () => {
        try {
            setIsSavingRecipient(true);

            // Validações básicas
            if (!recipientData.name || !recipientData.email || !recipientData.document) {
                toast.error('Nome, email e CPF são obrigatórios');
                return;
            }

            if (!recipientData.bankCode || !recipientData.branchNumber ||
                !recipientData.accountNumber || !recipientData.accountCheckDigit) {
                toast.error('Dados bancários são obrigatórios');
                return;
            }

            // Verificar se o banco selecionado ainda existe na lista
            const selectedBank = banks.find(bank => bank.code === recipientData.bankCode);
            if (!selectedBank) {
                toast.error('Banco selecionado inválido. Selecione um banco da lista.');
                return;
            }

            const requestData: CreateBusinessRecipientRequest = {
                businessId: authBusiness?.id || '',
                name: recipientData.name,
                email: recipientData.email,
                document_type: recipientData.documentType,
                document: recipientData.document,
                bank_account: {
                    bank_code: recipientData.bankCode,
                    branch_number: recipientData.branchNumber,
                    branch_check_digit: recipientData.branchCheckDigit,
                    account_number: recipientData.accountNumber,
                    account_check_digit: recipientData.accountCheckDigit,
                    type: recipientData.accountType,
                    holder_name: recipientData.name,
                    holder_type: 'individual',
                    holder_document: recipientData.document
                }
            };

            const result = await apiClient.createBusinessRecipient(requestData);

            setRecipientCreated(true);
            toast.success('Recipient criado com sucesso! Agora você pode receber pagamentos.');

            console.log('Recipient criado:', result);

        } catch (error: any) {
            console.error('Erro ao criar recipient:', error);
            toast.error(error.response?.data?.message || 'Erro ao criar recipient. Tente novamente.');
        } finally {
            setIsSavingRecipient(false);
        }
    };

    const tabs = [
        { id: 'profile', label: 'Perfil do Negócio', icon: Building2 },
        { id: 'account', label: 'Conta & Privacidade', icon: User },
        { id: 'billing', label: 'Cobrança', icon: CreditCard },
    ];

    const settingSections = [
        {
            title: "Privacidade e Segurança",
            icon: Shield,
            items: [
                {
                    label: "Visibilidade do Perfil",
                    description: "Controle quem pode ver suas informações de negócio",
                    action: "profile-visibility"
                },
                {
                    label: "Dados dos Clientes",
                    description: "Configurações sobre retenção e uso de dados dos clientes",
                    action: "customer-data"
                },
                {
                    label: "Histórico de Login",
                    description: "Visualize tentativas de acesso à sua conta",
                    action: "login-history"
                },
                {
                    label: "Dispositivos Conectados",
                    description: "Gerencie dispositivos com acesso à sua conta",
                    action: "connected-devices"
                },
                {
                    label: "Autenticação em Duas Etapas",
                    description: "Adicione uma camada extra de segurança",
                    action: "two-factor"
                },
                {
                    label: "Backup de Dados",
                    description: "Configure backup automático dos seus dados",
                    action: "data-backup"
                }
            ]
        },
        {
            title: "Cobrança e Pagamentos",
            icon: CreditCard,
            items: [
                {
                    label: "Métodos de Pagamento",
                    description: "Gerencie formas de recebimento dos clientes",
                    action: "payment-methods"
                },
                {
                    label: "Histórico Financeiro",
                    description: "Visualize relatórios de receitas e comissões",
                    action: "financial-history"
                },
                {
                    label: "Configurações de Cobrança",
                    description: "Configure taxas e políticas de cancelamento",
                    action: "billing-settings"
                },
                {
                    label: "Relatórios Fiscais",
                    description: "Exporte dados para declaração de impostos",
                    action: "tax-reports"
                }
            ]
        }
    ];

    // New account & notifications tab renderer
    const renderAccountTab = () => (
        <div className="space-y-4 sm:space-y-6">
            {/* Privacy Settings Section */}
            <Card className="card-mobile">
                <CardHeader>
                    <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500" />
                        Configurações de Privacidade
                    </CardTitle>
                    <CardDescription className="text-sm">
                        Controle a visibilidade do seu negócio para clientes
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border border-border rounded-lg">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <Shield className="w-4 h-4 text-emerald-500" />
                                <h4 className="font-medium text-sm sm:text-base">Perfil Público</h4>
                            </div>
                            <p className="text-xs sm:text-sm text-muted-foreground">
                                {privacySettings.publicProfile
                                    ? 'Seu negócio está ativo e visível para clientes. Eles podem encontrar você, ver suas informações de contato e fazer agendamentos.'
                                    : 'Seu negócio está inativo. Você não aparecerá nas buscas e não receberá novos agendamentos, mas ainda pode gerenciar agendamentos existentes.'
                                }
                            </p>
                            {!privacySettings.publicProfile && (
                                <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800/30 rounded-md">
                                    <div className="flex items-start gap-2">
                                        <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-xs sm:text-sm font-medium text-yellow-800 dark:text-yellow-200">
                                                Negócio Inativo
                                            </p>
                                            <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                                                Configure seu perfil completamente e ative para começar a receber clientes
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handlePrivacyChange('publicProfile', !privacySettings.publicProfile)}
                                className="p-1"
                                title={privacySettings.publicProfile ? 'Desativar perfil público' : 'Ativar perfil público'}
                            >
                                {privacySettings.publicProfile ? (
                                    <ToggleRight className="w-5 h-5 text-green-500" />
                                ) : (
                                    <ToggleLeft className="w-5 h-5 text-gray-400" />
                                )}
                            </button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Notification Settings Section */}
            <Card className="card-mobile">
                <CardHeader>
                    <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                        Configurações de Notificação
                    </CardTitle>
                    <CardDescription className="text-sm">
                        Controle se deseja receber notificações
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Main Notifications Toggle */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border border-border rounded-lg">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <Bell className="w-4 h-4 text-blue-500" />
                                <h4 className="font-medium text-sm sm:text-base">Receber Notificações</h4>
                            </div>
                            <p className="text-xs sm:text-sm text-muted-foreground">
                                Ative para receber notificações sobre agendamentos, lembretes e atualizações importantes
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handleNotificationSettingsChange('pushNotifications', !notificationSettings.pushNotifications)}
                                className="p-1"
                                title={notificationSettings.pushNotifications ? 'Desativar notificações' : 'Ativar notificações'}
                            >
                                {notificationSettings.pushNotifications ? (
                                    <ToggleRight className="w-5 h-5 text-green-500" />
                                ) : (
                                    <ToggleLeft className="w-5 h-5 text-gray-400" />
                                )}
                            </button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Security Settings Section - Password Change */}
            <Card className="card-mobile">
                <CardHeader>
                    <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                        Configurações de Segurança
                    </CardTitle>
                    <CardDescription className="text-sm">
                        Altere sua senha para manter sua conta segura
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <Label htmlFor="currentPassword" className="text-xs sm:text-sm">Senha Atual</Label>
                            <div className="relative">
                                <Input
                                    id="currentPassword"
                                    type={showCurrentPassword ? "text" : "password"}
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                                    className="mt-1 pr-10"
                                    placeholder="Digite sua senha atual"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showCurrentPassword ? <EyeOff size={16} className="text-slate-500" /> : <Eye size={16} className="text-slate-500" />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="newPassword" className="text-xs sm:text-sm">Nova Senha</Label>
                            <div className="relative">
                                <Input
                                    id="newPassword"
                                    type={showNewPassword ? "text" : "password"}
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                                    className="mt-1 pr-10"
                                    placeholder="Digite sua nova senha"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showNewPassword ? <EyeOff size={16} className="text-slate-500" /> : <Eye size={16} className="text-slate-500" />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="confirmPassword" className="text-xs sm:text-sm">Confirmar Nova Senha</Label>
                            <div className="relative">
                                <Input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                    className="mt-1 pr-10"
                                    placeholder="Confirme sua nova senha"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showConfirmPassword ? <EyeOff size={16} className="text-slate-500" /> : <Eye size={16} className="text-slate-500" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <Button
                        onClick={handlePasswordChange}
                        disabled={isChangingPassword || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                        className="w-full sm:w-auto"
                    >
                        <Key size={16} className="mr-2" />
                        {isChangingPassword ? 'Alterando...' : 'Alterar Senha'}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );

    // Billing tab renderer - completamente reescrito para Pagar.me
    const renderBillingTab = () => (
        <div className="space-y-4 sm:space-y-6">
            {/* Status da Integração */}
            <Card className="card-mobile">
                <CardHeader>
                    <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                        Status da Integração PagarMe
                    </CardTitle>
                    <CardDescription className="text-sm">
                        Verificação da conexão com o gateway de pagamento
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isSavingRecipient ? (
                        <div className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-sm">Criando recipient...</span>
                        </div>
                    ) : recipientCreated ? (
                        <div className="text-center space-y-4">
                            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto" />
                            <div>
                                <h3 className="text-lg font-semibold text-green-700">Recipient Criado!</h3>
                                <p className="text-sm text-muted-foreground">
                                    Seus dados foram configurados na PagarMe com sucesso.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center space-y-4">
                            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
                                <AlertCircle className="w-8 h-8 text-yellow-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-yellow-700">Configuração Pendente</h3>
                                <p className="text-sm text-muted-foreground">
                                    Configure seus dados para começar a receber pagamentos.
                                </p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Dados Pessoais */}
            {!recipientCreated && (
                <Card className="card-mobile">
                    <CardHeader>
                        <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                            <User className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500" />
                            Dados Pessoais
                        </CardTitle>
                        <CardDescription className="text-sm">
                            Informações do titular da conta para recebimento
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="name" className="text-xs sm:text-sm">Nome Completo</Label>
                                <Input
                                    id="name"
                                    value={recipientData.name}
                                    onChange={(e) => handleRecipientDataChange('name', e.target.value)}
                                    placeholder="Seu nome completo"
                                    className="mt-1"
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="email" className="text-xs sm:text-sm">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={recipientData.email}
                                    onChange={(e) => handleRecipientDataChange('email', e.target.value)}
                                    placeholder="seu@email.com"
                                    className="mt-1"
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="documentType" className="text-xs sm:text-sm">Tipo de Documento</Label>
                                <Select
                                    value={recipientData.documentType}
                                    onValueChange={(value) => handleRecipientDataChange('documentType', value)}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="cpf">CPF - Pessoa Física</SelectItem>
                                        <SelectItem value="cnpj">CNPJ - Pessoa Jurídica</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="document" className="text-xs sm:text-sm">
                                    {recipientData.documentType === 'cpf' ? 'CPF' : 'CNPJ'}
                                </Label>
                                <Input
                                    id="document"
                                    value={recipientData.document}
                                    onChange={(e) => handleRecipientDataChange('document', e.target.value)}
                                    placeholder={getDocumentPlaceholder(recipientData.documentType)}
                                    maxLength={getDocumentMaxLength(recipientData.documentType)}
                                    className="mt-1"
                                    required
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Dados Bancários */}
            {!recipientCreated && (
                <Card className="card-mobile">
                    <CardHeader>
                        <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                            <Building className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
                            Dados Bancários
                        </CardTitle>
                        <CardDescription className="text-sm">
                            Conta bancária para receber as transferências
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="bankCode" className="text-xs sm:text-sm">Banco</Label>
                                {isLoadingBanks ? (
                                    <div className="mt-1 p-2 border rounded-md flex items-center gap-2">
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span className="text-sm text-muted-foreground">Carregando bancos...</span>
                                    </div>
                                ) : banks.length > 0 ? (
                                    <Popover open={bankComboboxOpen} onOpenChange={setBankComboboxOpen}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={bankComboboxOpen}
                                                className="w-full justify-between mt-1"
                                            >
                                                {recipientData.bankCode
                                                    ? (() => {
                                                        const selectedBank = banks.sort((a, b) => a.code.localeCompare(b.code))
                                                            .find(bank => bank.code === recipientData.bankCode);
                                                        return selectedBank ? `${selectedBank.code} - ${selectedBank.name}` : "Selecione o banco...";
                                                    })()
                                                    : "Selecione o banco..."
                                                }
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-full p-0" align="start">
                                            <Command>
                                                <CommandInput placeholder="Buscar banco por código ou nome..." />
                                                <CommandEmpty>Nenhum banco encontrado.</CommandEmpty>
                                                <CommandGroup className="max-h-60 overflow-auto">
                                                    {banks
                                                        .sort((a, b) => a.code.localeCompare(b.code))
                                                        .map((bank) => (
                                                            <CommandItem
                                                                key={bank.code}
                                                                value={`${bank.code} ${bank.name}`}
                                                                onSelect={() => {
                                                                    handleRecipientDataChange('bankCode', bank.code);
                                                                    setBankComboboxOpen(false);
                                                                }}
                                                            >
                                                                <Check
                                                                    className={cn(
                                                                        "mr-2 h-4 w-4",
                                                                        recipientData.bankCode === bank.code ? "opacity-100" : "opacity-0"
                                                                    )}
                                                                />
                                                                {bank.code} - {bank.name}
                                                            </CommandItem>
                                                        ))}
                                                </CommandGroup>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                ) : (
                                    <div className="mt-1 p-2 border rounded-md">
                                        <span className="text-sm text-muted-foreground">
                                            Erro ao carregar bancos.{' '}
                                            <button
                                                onClick={loadBanks}
                                                className="text-primary hover:underline"
                                            >
                                                Tentar novamente
                                            </button>
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="accountType" className="text-xs sm:text-sm">Tipo de Conta</Label>
                                <Select
                                    value={recipientData.accountType}
                                    onValueChange={(value) => handleRecipientDataChange('accountType', value)}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="checking">Conta Corrente</SelectItem>
                                        <SelectItem value="savings">Poupança</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="branchNumber" className="text-xs sm:text-sm">Agência</Label>
                                <Input
                                    id="branchNumber"
                                    value={recipientData.branchNumber}
                                    onChange={(e) => handleRecipientDataChange('branchNumber', e.target.value)}
                                    placeholder="0000"
                                    className="mt-1"
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="branchCheckDigit" className="text-xs sm:text-sm">Dígito da Agência</Label>
                                <Input
                                    id="branchCheckDigit"
                                    value={recipientData.branchCheckDigit}
                                    onChange={(e) => handleRecipientDataChange('branchCheckDigit', e.target.value)}
                                    placeholder="0"
                                    maxLength={1}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label htmlFor="accountNumber" className="text-xs sm:text-sm">Número da Conta</Label>
                                <Input
                                    id="accountNumber"
                                    value={recipientData.accountNumber}
                                    onChange={(e) => handleRecipientDataChange('accountNumber', e.target.value)}
                                    placeholder="00000"
                                    className="mt-1"
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="accountCheckDigit" className="text-xs sm:text-sm">Dígito da Conta</Label>
                                <Input
                                    id="accountCheckDigit"
                                    value={recipientData.accountCheckDigit}
                                    onChange={(e) => handleRecipientDataChange('accountCheckDigit', e.target.value)}
                                    placeholder="0"
                                    maxLength={2}
                                    className="mt-1"
                                    required
                                />
                            </div>
                        </div>

                        {/* Informações Importante */}
                        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg dark:bg-blue-950/20 dark:border-blue-800">
                            <div className="flex items-start gap-3">
                                <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                                <div className="text-sm">
                                    <p className="font-medium text-blue-700 dark:text-blue-300 mb-1">
                                        Sobre o Recipient:
                                    </p>
                                    <ul className="text-blue-600 dark:text-blue-400 space-y-1 text-xs">
                                        <li>• O recipient é sua conta na PagarMe para receber pagamentos</li>
                                        <li>• Apenas PIX e Cartão de Crédito são aceitos no momento</li>
                                        <li>• Selecione seu banco da lista para dados corretos</li>
                                        <li>• Use CPF para pessoa física ou CNPJ para pessoa jurídica</li>
                                        <li>• Os dados bancários devem estar corretos para receber transferências</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Botão de Criar Recipient */}
                        <div className="flex justify-end pt-4">
                            <Button
                                onClick={handleCreateRecipient}
                                disabled={
                                    isSavingRecipient ||
                                    isLoadingBanks ||
                                    banks.length === 0 ||
                                    !recipientData.name ||
                                    !recipientData.email ||
                                    !recipientData.document ||
                                    !recipientData.bankCode ||
                                    !recipientData.branchNumber ||
                                    !recipientData.accountNumber ||
                                    !recipientData.accountCheckDigit
                                }
                                className="bg-primary hover:bg-primary/90 px-6 py-2"
                            >
                                {isSavingRecipient ? (
                                    <>
                                        <Loader2 size={16} className="mr-2 animate-spin" />
                                        Criando Recipient...
                                    </>
                                ) : isLoadingBanks ? (
                                    <>
                                        <Loader2 size={16} className="mr-2 animate-spin" />
                                        Carregando bancos...
                                    </>
                                ) : banks.length === 0 ? (
                                    'Erro ao carregar bancos'
                                ) : (
                                    'Criar Recipient na PagarMe'
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );

    const renderProfileTab = () => (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">Perfil do Negócio</h2>
                    <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                        Gerencie as informações do seu negócio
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

            {/* Business Info Card */}
            <Card className="card-mobile">
                <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Informações Básicas</CardTitle>
                    <CardDescription className="text-sm">
                        Atualize os detalhes do seu negócio e informações de contato
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-6">
                    {/* Logo Upload */}
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                        <div className="flex flex-col items-center sm:items-start gap-3">
                            <div className="relative">
                                {businessData.logo ? (
                                    <img
                                        src={businessData.logo}
                                        alt="Logo do negócio"
                                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover border border-border"
                                    />
                                ) : (
                                    <div
                                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg flex items-center justify-center border border-border"
                                        style={{
                                            backgroundColor: businessData.name ? getColorFromName(businessData.name) : '#8B5CF6'
                                        }}
                                    >
                                        <span className="text-white font-medium text-lg">
                                            {businessData.name ? getInitials(businessData.name) : 'K'}
                                        </span>
                                    </div>
                                )}
                                {isEditing && (
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploadingLogo}
                                        className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50"
                                    >
                                        {isUploadingLogo ? (
                                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                        ) : (
                                            <Upload size={14} />
                                        )}
                                    </button>
                                )}
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleLogoUpload}
                                className="hidden"
                            />
                        </div>

                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="businessName" className="text-xs sm:text-sm">Nome do Negócio</Label>
                                <Input
                                    id="businessName"
                                    value={businessData.name}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label htmlFor="ownerName" className="text-xs sm:text-sm">Proprietário</Label>
                                <Input
                                    id="ownerName"
                                    value={businessData.ownerName}
                                    onChange={(e) => handleInputChange('ownerName', e.target.value)}
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label htmlFor="email" className="text-xs sm:text-sm">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={businessData.email}
                                    onChange={(e) => handleInputChange('email', e.target.value)}
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label htmlFor="phone" className="text-xs sm:text-sm">Telefone</Label>
                                <Input
                                    id="phone"
                                    value={businessData.phone}
                                    onChange={(e) => handleInputChange('phone', e.target.value)}
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <Label htmlFor="businessType" className="text-xs sm:text-sm">Tipo de Negócio</Label>
                                <Select
                                    value={businessData.type}
                                    onValueChange={(value) => handleInputChange('type', value)}
                                    disabled={!isEditing}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue />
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

                            <div className="sm:col-span-2">
                                <Label htmlFor="description" className="text-xs sm:text-sm">Descrição</Label>
                                <Textarea
                                    id="description"
                                    value={businessData.description}
                                    onChange={(e) => handleInputChange('description', e.target.value)}
                                    disabled={!isEditing}
                                    placeholder="Descreva seu negócio..."
                                    className="mt-1 min-h-[80px]"
                                />
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Address Card */}
            <Card className="card-mobile">
                <CardHeader>
                    <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
                        Endereço
                    </CardTitle>
                    <CardDescription className="text-sm">
                        Informações de localização do seu negócio
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="zipCode" className="text-xs sm:text-sm">CEP</Label>
                            <div className="relative">
                                <Input
                                    id="zipCode"
                                    value={addressData.zipCode}
                                    onChange={(e) => handleAddressChange('zipCode', e.target.value)}
                                    disabled={!isEditing}
                                    placeholder="00000000"
                                    maxLength={8}
                                    className="mt-1"
                                />
                                {isSearchingCep && (
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                        <div className="animate-spin rounded-full h-4 w-4 border-primary border-t-transparent"></div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <Label htmlFor="street" className="text-xs sm:text-sm">Rua</Label>
                            <Input
                                id="street"
                                value={addressData.street}
                                onChange={(e) => handleAddressChange('street', e.target.value)}
                                disabled={!isEditing}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label htmlFor="number" className="text-xs sm:text-sm">Número</Label>
                            <Input
                                id="number"
                                value={addressData.number}
                                onChange={(e) => handleAddressChange('number', e.target.value)}
                                disabled={!isEditing}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label htmlFor="complement" className="text-xs sm:text-sm">Complemento</Label>
                            <Input
                                id="complement"
                                value={addressData.complement}
                                onChange={(e) => handleAddressChange('complement', e.target.value)}
                                disabled={!isEditing}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label htmlFor="neighborhood" className="text-xs sm:text-sm">Bairro</Label>
                            <Input
                                id="neighborhood"
                                value={addressData.neighborhood}
                                onChange={(e) => handleAddressChange('neighborhood', e.target.value)}
                                disabled={!isEditing}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label htmlFor="city" className="text-xs sm:text-sm">Cidade</Label>
                            <Input
                                id="city"
                                value={addressData.city}
                                onChange={(e) => handleAddressChange('city', e.target.value)}
                                disabled={!isEditing}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label htmlFor="state" className="text-xs sm:text-sm">Estado</Label>
                            <Input
                                id="state"
                                value={addressData.state}
                                onChange={(e) => handleAddressChange('state', e.target.value)}
                                disabled={!isEditing}
                                maxLength={2}
                                className="mt-1"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Business Hours Card */}
            <Card className="card-mobile">
                <CardHeader>
                    <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-500" />
                        Horário de Funcionamento
                    </CardTitle>
                    <CardDescription className="text-sm">
                        Configure os dias e horários de atendimento
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {Object.entries(dayNames).map(([dayKey, dayLabel]) => (
                        <div key={dayKey} className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 border border-border rounded-lg">
                            <div className="flex items-center space-x-3 min-w-0 sm:w-32">
                                <button
                                    onClick={() => handleHoursChange(dayKey, 'isOpen', !businessHours[dayKey]?.isOpen)}
                                    disabled={!isEditing}
                                    className="p-1"
                                    title={businessHours[dayKey]?.isOpen ? 'Fechar neste dia' : 'Abrir neste dia'}
                                >
                                    {businessHours[dayKey]?.isOpen ? (
                                        <ToggleRight className="w-5 h-5 text-green-500" />
                                    ) : (
                                        <ToggleLeft className="w-5 h-5 text-gray-400" />
                                    )}
                                </button>
                                <span className="text-sm font-medium text-card-foreground truncate">
                                    {dayLabel}
                                </span>
                            </div>

                            {businessHours[dayKey]?.isOpen && (
                                <div className="flex items-center gap-2 flex-1">
                                    <Input
                                        type="time"
                                        value={businessHours[dayKey]?.openTime || '09:00'}
                                        onChange={(e) => handleHoursChange(dayKey, 'openTime', e.target.value)}
                                        disabled={!isEditing}
                                        className="text-sm"
                                    />
                                    <span className="text-muted-foreground text-sm">até</span>
                                    <Input
                                        type="time"
                                        value={businessHours[dayKey]?.closeTime || '18:00'}
                                        onChange={(e) => handleHoursChange(dayKey, 'closeTime', e.target.value)}
                                        disabled={!isEditing}
                                        className="text-sm"
                                    />
                                </div>
                            )}

                            {!businessHours[dayKey]?.isOpen && (
                                <div className="flex-1 text-sm text-muted-foreground">
                                    Fechado
                                </div>
                            )}
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    );

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2">
                    <SettingsIcon className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                    Configurações
                </h1>
                <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                    Configure sua conta e preferências da aplicação
                </p>
            </div>

            {/* Tabs */}
            <div className="border-b border-border">
                <div className="flex space-x-6 overflow-x-auto">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 py-3 px-1 border-b-2 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === tab.id
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground'
                                    }`}
                            >
                                <Icon size={16} className={activeTab === tab.id ? 'text-primary' : 'text-muted-foreground'} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'profile' && renderProfileTab()}
            {activeTab === 'account' && renderAccountTab()}
            {activeTab === 'billing' && renderBillingTab()}

            {renderModal()}
        </div>
    );
};

export default Settings;