import React, { useState, useEffect } from 'react';
import { Car, MapPin, Clock, Package, CheckCircle, AlertCircle, Navigation, Phone, Key, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'react-hot-toast';
import apiClient from '@/lib/api';
import { AppointmentStatus } from '@/types/api';
import type { Appointment, ApiError } from '@/types/api';

interface DriverData {
    name: string;
    business: string;
    role: string;
}

const DriverDashboard = () => {
    const [driverData, setDriverData] = useState<DriverData | null>(null);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [isCodeDialogOpen, setIsCodeDialogOpen] = useState(false);
    const [confirmationCode, setConfirmationCode] = useState('');
    const [actionType, setActionType] = useState<'pickup' | 'delivery'>('pickup');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        // Load driver data from localStorage
        const staffData = localStorage.getItem('staff_data');
        const businessData = localStorage.getItem('staff_business');

        if (staffData && businessData) {
            const staff = JSON.parse(staffData);
            const business = JSON.parse(businessData);

            setDriverData({
                name: staff.name,
                business: business.name,
                role: 'Motorista'
            });
        }

        loadAppointments();
    }, []);

    const loadAppointments = async () => {
        try {
            setIsLoading(true);
            // Carregar agendamentos que requerem transporte
            const response = await apiClient.getTransportAppointments();
            setAppointments(response);
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao carregar entregas');
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed':
            case 'driver_assigned':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-300';
            case 'pickup_in_progress':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-300';
            case 'pet_collected':
            case 'going_to_establishment':
            case 'in_service':
                return 'bg-orange-100 text-orange-800 dark:bg-orange-950/20 dark:text-orange-300';
            case 'delivery_in_progress':
                return 'bg-purple-100 text-purple-800 dark:bg-purple-950/20 dark:text-purple-300';
            case 'completed':
            case 'pet_delivered':
                return 'bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-300';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-950/20 dark:text-gray-300';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'confirmed':
                return 'Confirmado';
            case 'driver_assigned':
                return 'Motorista Designado';
            case 'pickup_in_progress':
                return 'Coleta em Andamento';
            case 'pet_collected':
                return 'Pet Coletado';
            case 'going_to_establishment':
                return 'Indo ao Estabelecimento';
            case 'in_service':
                return 'Em Atendimento';
            case 'delivery_in_progress':
                return 'Entrega em Andamento';
            case 'completed':
            case 'pet_delivered':
                return 'Concluído';
            default:
                return status;
        }
    };

    const getTypeIcon = (appointment: Appointment) => {
        if (appointment.status === 'confirmed' || appointment.status === 'driver_assigned' || appointment.status === 'pickup_in_progress') {
            return <Package size={16} />;
        }
        return <Car size={16} />;
    };

    const getTypeText = (appointment: Appointment) => {
        if (appointment.status === 'confirmed' || appointment.status === 'driver_assigned' || appointment.status === 'pickup_in_progress') {
            return 'Coleta';
        }
        return 'Entrega';
    };

    const handleStartPickup = async (appointment: Appointment) => {
        try {
            await apiClient.updateTransportStatus(appointment.id, { status: AppointmentStatus.PICKUP_IN_PROGRESS });
            toast.success('Coleta iniciada!');
            loadAppointments();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao iniciar coleta');
        }
    };

    const handleStartDelivery = async (appointment: Appointment) => {
        try {
            await apiClient.updateTransportStatus(appointment.id, { status: AppointmentStatus.DELIVERY_IN_PROGRESS });
            toast.success('Entrega iniciada!');
            loadAppointments();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao iniciar entrega');
        }
    };

    const handleGoToEstablishment = async (appointment: Appointment) => {
        try {
            await apiClient.updateTransportStatus(appointment.id, { status: AppointmentStatus.GOING_TO_ESTABLISHMENT });
            toast.success('Indo ao estabelecimento!');
            loadAppointments();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao atualizar status');
        }
    };

    const handleArriveAtEstablishment = async (appointment: Appointment) => {
        try {
            await apiClient.updateTransportStatus(appointment.id, { status: AppointmentStatus.IN_SERVICE });
            toast.success('Pet entregue ao estabelecimento!');
            loadAppointments();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao atualizar status');
        }
    };

    const handleConfirmAction = (appointment: Appointment, type: 'pickup' | 'delivery') => {
        setSelectedAppointment(appointment);
        setActionType(type);
        setConfirmationCode('');
        setIsCodeDialogOpen(true);
    };

    const handleSubmitCode = async () => {
        if (!selectedAppointment || !confirmationCode.trim()) {
            toast.error('Código de confirmação é obrigatório');
            return;
        }

        try {
            setIsSubmitting(true);

            if (actionType === 'pickup') {
                await apiClient.confirmPickup(selectedAppointment.id, {
                    code: confirmationCode.trim()
                });
                toast.success('Coleta confirmada com sucesso!');
            } else {
                await apiClient.confirmDelivery(selectedAppointment.id, {
                    code: confirmationCode.trim()
                });
                toast.success('Entrega confirmada com sucesso!');
            }

            setIsCodeDialogOpen(false);
            setConfirmationCode('');
            setSelectedAppointment(null);
            loadAppointments();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Código inválido');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getAddressForAppointment = (appointment: Appointment) => {
        // For pickup phase (going to collect pet), show client address
        if (appointment.status === 'confirmed' || appointment.status === 'driver_assigned' || appointment.status === 'pickup_in_progress') {
            const primaryAddress = appointment.client?.addresses?.find(addr => addr.isPrimary);
            const address = primaryAddress || appointment.client?.addresses?.[0];
            if (address) {
                return `${address.street}, ${address.number}${address.complement ? ` - ${address.complement}` : ''}, ${address.neighborhood}, ${address.city} - ${address.state}`;
            }
            return 'Endereço do cliente não disponível';
        }

        // For going to establishment phase, show business address
        if (appointment.status === 'going_to_establishment' || appointment.status === 'in_service') {
            if (appointment.business?.address) {
                const addr = appointment.business.address;
                return `${addr.street}, ${addr.number}${addr.complement ? ` - ${addr.complement}` : ''}, ${addr.neighborhood}, ${addr.city} - ${addr.state}`;
            }
            return 'Endereço do estabelecimento não disponível';
        }

        // For delivery phase (going back to client), show client address again
        if (appointment.status === 'delivery_in_progress' || appointment.status === 'pet_delivered') {
            const primaryAddress = appointment.client?.addresses?.find(addr => addr.isPrimary);
            const address = primaryAddress || appointment.client?.addresses?.[0];
            if (address) {
                return `${address.street}, ${address.number}${address.complement ? ` - ${address.complement}` : ''}, ${address.neighborhood}, ${address.city} - ${address.state}`;
            }
            return 'Endereço do cliente não disponível';
        }

        return 'Endereço não disponível';
    };

    const getNavigationAddress = (appointment: Appointment) => {
        // For pickup phase (going to collect pet), navigate to client address
        if (appointment.status === 'confirmed' || appointment.status === 'driver_assigned' || appointment.status === 'pickup_in_progress') {
            const primaryAddress = appointment.client?.addresses?.find(addr => addr.isPrimary);
            const address = primaryAddress || appointment.client?.addresses?.[0];
            if (address) {
                return `${address.street}, ${address.number}, ${address.neighborhood}, ${address.city} - ${address.state}`;
            }
            return '';
        }

        // For going to establishment phase, navigate to business address
        if (appointment.status === 'going_to_establishment' || appointment.status === 'in_service') {
            if (appointment.business?.address) {
                const addr = appointment.business.address;
                return `${addr.street}, ${addr.number}, ${addr.neighborhood}, ${addr.city} - ${addr.state}`;
            }
            return '';
        }

        // For delivery phase (going back to client), navigate to client address again
        if (appointment.status === 'delivery_in_progress' || appointment.status === 'pet_delivered') {
            const primaryAddress = appointment.client?.addresses?.find(addr => addr.isPrimary);
            const address = primaryAddress || appointment.client?.addresses?.[0];
            if (address) {
                return `${address.street}, ${address.number}, ${address.neighborhood}, ${address.city} - ${address.state}`;
            }
            return '';
        }

        return '';
    };

    const openGoogleMaps = (appointment: Appointment) => {
        const address = getNavigationAddress(appointment);
        if (address) {
            const encodedAddress = encodeURIComponent(address);
            window.open(`https://maps.google.com/?q=${encodedAddress}`, '_blank');
        }
    };

    const pendingAppointments = appointments.filter(a =>
        a.status === 'confirmed' || a.status === 'driver_assigned'
    ).length;

    const inProgressAppointments = appointments.filter(a =>
        a.status === 'pickup_in_progress' || a.status === 'delivery_in_progress'
    ).length;

    const completedAppointments = appointments.filter(a =>
        a.status === 'completed' || a.status === 'pet_delivered'
    ).length;

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
                        <Clock className="h-4 w-4 text-yellow-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pendingAppointments}</div>
                        <p className="text-xs text-muted-foreground">
                            Entregas aguardando
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Em Andamento</CardTitle>
                        <Navigation className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{inProgressAppointments}</div>
                        <p className="text-xs text-muted-foreground">
                            Entregas ativas
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Concluídas</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{completedAppointments}</div>
                        <p className="text-xs text-muted-foreground">
                            Entregas finalizadas hoje
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Deliveries List */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MapPin className="w-5 h-5" />
                        Entregas do Dia
                    </CardTitle>
                    <CardDescription>
                        Gerencie suas coletas e entregas
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {appointments.length === 0 ? (
                        <div className="text-center py-8">
                            <Car className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                Nenhuma entrega hoje
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                                Você não tem entregas programadas para hoje.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {appointments.map((appointment) => (
                                <div
                                    key={appointment.id}
                                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-2">
                                                {getTypeIcon(appointment)}
                                                <span className="font-medium text-sm">
                                                    {getTypeText(appointment)}
                                                </span>
                                            </div>
                                            <Badge className={`${getStatusColor(appointment.status)} text-xs`}>
                                                {getStatusText(appointment.status)}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                            <Clock size={14} />
                                            {appointment.appointmentTime}
                                        </div>
                                    </div>

                                    <div className="space-y-2 mb-4">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">{appointment.client?.name || 'Cliente'}</span>
                                            <span className="text-gray-600 dark:text-gray-400">•</span>
                                            <span className="text-gray-600 dark:text-gray-400">{appointment.pet?.name || 'Pet'}</span>
                                        </div>

                                        {/* Address Section */}
                                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 space-y-2">
                                            <div className="flex items-start gap-2 text-sm">
                                                <MapPin size={14} className="mt-0.5 flex-shrink-0 text-blue-600" />
                                                <div className="flex-1">
                                                    <div className="font-medium text-gray-900 dark:text-white">
                                                        {(appointment.status === 'confirmed' || appointment.status === 'driver_assigned' || appointment.status === 'pickup_in_progress')
                                                            ? 'Endereço de Coleta:'
                                                            : (appointment.status === 'going_to_establishment' || appointment.status === 'in_service')
                                                                ? 'Endereço do Estabelecimento:'
                                                                : 'Endereço de Entrega:'
                                                        }
                                                    </div>
                                                    <div className="text-gray-600 dark:text-gray-400">
                                                        {getAddressForAppointment(appointment)}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Phone number for contact */}
                                            {appointment.client && (
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <Phone size={14} className="flex-shrink-0" />
                                                    <span>Contato: {appointment.client.email}</span>
                                                </div>
                                            )}
                                        </div>

                                        {appointment.notes && (
                                            <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                                                <span>{appointment.notes}</span>
                                            </div>
                                        )}

                                        {/* Pet Information for Security */}
                                        {appointment.pet && (
                                            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <User size={14} className="text-blue-600" />
                                                    <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                                                        Informações do Pet
                                                    </span>
                                                </div>
                                                <div className="space-y-1 text-sm">
                                                    <div className="flex justify-between">
                                                        <span className="text-blue-700 dark:text-blue-300">Nome:</span>
                                                        <span className="font-medium text-blue-800 dark:text-blue-200">
                                                            {appointment.pet.name}
                                                        </span>
                                                    </div>
                                                    {appointment.pet.breed && (
                                                        <div className="flex justify-between">
                                                            <span className="text-blue-700 dark:text-blue-300">Raça:</span>
                                                            <span className="font-medium text-blue-800 dark:text-blue-200">
                                                                {appointment.pet.breed}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {appointment.pet.size && (
                                                        <div className="flex justify-between">
                                                            <span className="text-blue-700 dark:text-blue-300">Porte:</span>
                                                            <span className="font-medium text-blue-800 dark:text-blue-200">
                                                                {appointment.pet.size === 'SMALL' ? 'Pequeno' :
                                                                    appointment.pet.size === 'MEDIUM' ? 'Médio' :
                                                                        appointment.pet.size === 'LARGE' ? 'Grande' :
                                                                            appointment.pet.size === 'EXTRA_LARGE' ? 'Extra Grande' :
                                                                                appointment.pet.size}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {appointment.pet.type && (
                                                        <div className="flex justify-between">
                                                            <span className="text-blue-700 dark:text-blue-300">Tipo:</span>
                                                            <span className="font-medium text-blue-800 dark:text-blue-200">
                                                                {appointment.pet.type === 'dog' ? 'Cão' :
                                                                    appointment.pet.type === 'cat' ? 'Gato' :
                                                                        appointment.pet.type}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <User size={14} />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                {appointment.business?.name || 'Estabelecimento'}
                                            </span>
                                        </div>
                                        <div className="flex gap-2">
                                            {appointment.status === 'confirmed' && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleStartPickup(appointment)}
                                                    className="bg-blue-600 hover:bg-blue-700"
                                                >
                                                    Iniciar Coleta
                                                </Button>
                                            )}
                                            {appointment.status === 'pickup_in_progress' && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleConfirmAction(appointment, 'pickup')}
                                                    className="bg-green-600 hover:bg-green-700"
                                                >
                                                    Confirmar Coleta
                                                </Button>
                                            )}
                                            {appointment.status === 'pet_collected' && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleGoToEstablishment(appointment)}
                                                    className="bg-orange-600 hover:bg-orange-700"
                                                >
                                                    Indo ao Estabelecimento
                                                </Button>
                                            )}
                                            {appointment.status === 'going_to_establishment' && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleArriveAtEstablishment(appointment)}
                                                    className="bg-purple-600 hover:bg-purple-700"
                                                >
                                                    Chegou ao Estabelecimento
                                                </Button>
                                            )}
                                            {appointment.status === 'in_service' && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleStartDelivery(appointment)}
                                                    className="bg-blue-600 hover:bg-blue-700"
                                                >
                                                    Iniciar Entrega
                                                </Button>
                                            )}
                                            {appointment.status === 'delivery_in_progress' && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleConfirmAction(appointment, 'delivery')}
                                                    className="bg-green-600 hover:bg-green-700"
                                                >
                                                    Confirmar Entrega
                                                </Button>
                                            )}
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => openGoogleMaps(appointment)}
                                            >
                                                <Navigation size={14} />
                                                Navegar
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Confirmation Code Dialog */}
            <Dialog open={isCodeDialogOpen} onOpenChange={setIsCodeDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Key className="w-5 h-5" />
                            {actionType === 'pickup' ? 'Confirmar Coleta' : 'Confirmar Entrega'}
                        </DialogTitle>
                        <DialogDescription>
                            {actionType === 'pickup'
                                ? 'Digite o código de confirmação fornecido pelo cliente para confirmar a coleta do pet.'
                                : 'Digite o código de confirmação fornecido pelo cliente para confirmar a entrega do pet.'
                            }
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="code" className="text-sm font-medium">
                                Código de Confirmação
                            </Label>
                            <Input
                                id="code"
                                value={confirmationCode}
                                onChange={(e) => setConfirmationCode(e.target.value)}
                                placeholder="Digite o código"
                                className="text-center text-lg tracking-widest"
                                maxLength={6}
                            />
                        </div>

                        {selectedAppointment && (
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                                <div className="text-sm">
                                    <p><strong>Cliente:</strong> {selectedAppointment.client?.name}</p>
                                    <p><strong>Pet:</strong> {selectedAppointment.pet?.name}</p>
                                    <p><strong>Horário:</strong> {selectedAppointment.appointmentTime}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsCodeDialogOpen(false)}
                            disabled={isSubmitting}
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleSubmitCode}
                            disabled={isSubmitting || !confirmationCode.trim()}
                        >
                            {isSubmitting ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Confirmando...
                                </div>
                            ) : (
                                'Confirmar'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default DriverDashboard; 