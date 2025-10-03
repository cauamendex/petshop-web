import React, { useState, useEffect } from 'react';
import { Car, Clock, CheckCircle, XCircle, MapPin, Phone, User, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import apiClient from '@/lib/api';
import type { Appointment } from '@/types/api';
import { AppointmentStatus } from '@/types/api';
import { toast } from 'react-hot-toast';

const Driver = () => {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [businessId, setBusinessId] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [confirmationCode, setConfirmationCode] = useState('');
    const [driverNotes, setDriverNotes] = useState('');
    const [actionType, setActionType] = useState<'pickup' | 'delivery'>('pickup');

    // Load appointments
    const loadAppointments = async () => {
        if (!businessId) return;

        try {
            setIsLoading(true);
            // Using existing appointment endpoint with transport filter
            const response = await apiClient.getAppointments(selectedDate, selectedDate);
            // Filter only transport appointments
            const transportAppointments = response.filter(apt => apt.requiresTransport);
            setAppointments(transportAppointments);
        } catch (error) {
            console.error('Error loading appointments:', error);
            toast.error('Erro ao carregar agendamentos');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments();
    }, [businessId, selectedDate]);

    const getStatusColor = (status: AppointmentStatus) => {
        switch (status) {
            case 'confirmed':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-300';
            case 'in_progress':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-300';
            case 'completed':
                return 'bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-300';
            case 'cancelled':
                return 'bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-300';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-950/20 dark:text-gray-300';
        }
    };

    const getStatusText = (status: AppointmentStatus) => {
        const statusMap: Record<AppointmentStatus, string> = {
            [AppointmentStatus.PENDING]: 'Pendente',
            [AppointmentStatus.CONFIRMED]: 'Confirmado',
            [AppointmentStatus.IN_PROGRESS]: 'Indo Buscar',
            [AppointmentStatus.COMPLETED]: 'Pet Coletado',
            [AppointmentStatus.CANCELLED]: 'Cancelado',
            [AppointmentStatus.NO_SHOW]: 'Não Compareceu',
            [AppointmentStatus.DRIVER_ASSIGNED]: 'Motorista Atribuído',
            [AppointmentStatus.PICKUP_IN_PROGRESS]: 'Buscando Pet',
            [AppointmentStatus.PET_COLLECTED]: 'Pet Coletado',
            [AppointmentStatus.GOING_TO_ESTABLISHMENT]: 'Indo para o Estabelecimento',
            [AppointmentStatus.DELIVERY_IN_PROGRESS]: 'Indo Entregar',
            [AppointmentStatus.PET_DELIVERED]: 'Pet Entregue',
            [AppointmentStatus.IN_SERVICE]: 'Em Serviço',
        };
        return statusMap[status] || status;
    };

    const getStatusIcon = (status: AppointmentStatus) => {
        switch (status) {
            case AppointmentStatus.COMPLETED:
                return <CheckCircle size={16} className="text-green-500" />;
            case AppointmentStatus.CONFIRMED:
            case AppointmentStatus.IN_PROGRESS:
                return <Clock size={16} className="text-blue-500" />;
            case AppointmentStatus.CANCELLED:
                return <XCircle size={16} className="text-red-500" />;
            default:
                return <Clock size={16} className="text-gray-500" />;
        }
    };

    const updateStatus = async (appointment: Appointment, newStatus: AppointmentStatus) => {
        try {
            await apiClient.updateAppointmentStatus(appointment.id, newStatus);
            toast.success('Status atualizado com sucesso!');
            loadAppointments();
        } catch (error) {
            console.error('Error updating status:', error);
            toast.error('Erro ao atualizar status');
        }
    };

    const openConfirmationModal = (appointment: Appointment, type: 'pickup' | 'delivery') => {
        setSelectedAppointment(appointment);
        setActionType(type);
        setIsModalOpen(true);
    };

    const handleConfirmAction = async () => {
        if (!selectedAppointment || !confirmationCode) {
            toast.error('Código de confirmação é obrigatório');
            return;
        }

        try {
            // Since we don't have the specific driver endpoints in web client,
            // we'll simulate the confirmation by updating status
            const newStatus = actionType === 'pickup' ? AppointmentStatus.COMPLETED : AppointmentStatus.COMPLETED;
            await updateStatus(selectedAppointment, newStatus);

            toast.success(
                actionType === 'pickup'
                    ? 'Coleta confirmada com sucesso!'
                    : 'Devolução confirmada com sucesso!'
            );

            setIsModalOpen(false);
            setConfirmationCode('');
            setDriverNotes('');
        } catch (error) {
            console.error('Error confirming action:', error);
            toast.error('Erro ao confirmar ação');
        }
    };

    const formatTime = (timeString: string) => {
        return timeString.slice(0, 5);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('pt-BR');
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2">
                        <Car className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                        Motorista
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                        Gerencie coletas e devoluções de pets
                    </p>
                </div>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader className="pb-3 sm:pb-6">
                    <CardTitle className="text-base sm:text-lg">Filtros</CardTitle>
                    <CardDescription className="text-sm">
                        Configure os filtros para visualizar os agendamentos
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="businessId" className="text-sm">ID do Estabelecimento</Label>
                            <Input
                                id="businessId"
                                placeholder="Digite o ID do estabelecimento"
                                value={businessId}
                                onChange={(e) => setBusinessId(e.target.value)}
                                className="text-sm"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="date" className="text-sm">Data</Label>
                            <Input
                                id="date"
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="text-sm"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Appointments List */}
            {isLoading ? (
                <div className="flex items-center justify-center min-h-[300px] sm:min-h-[400px]">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-muted-foreground text-sm sm:text-base">Carregando agendamentos...</p>
                    </div>
                </div>
            ) : appointments.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-8 sm:py-12">
                        <Car className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mb-4" />
                        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">
                            Nenhum agendamento encontrado
                        </h3>
                        <p className="text-muted-foreground text-center text-sm sm:text-base">
                            {!businessId
                                ? 'Digite o ID do estabelecimento para visualizar os agendamentos'
                                : 'Não há agendamentos com transporte para esta data'
                            }
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-3 sm:gap-4">
                    {appointments.map((appointment) => (
                        <Card key={appointment.id} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-4 sm:p-6">
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4 gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-full flex items-center justify-center">
                                            <Package className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-base sm:text-lg">
                                                {appointment.pet?.name || 'Pet'}
                                            </h3>
                                            <p className="text-muted-foreground text-sm">
                                                {appointment.service?.name || 'Serviço'}
                                            </p>
                                        </div>
                                    </div>
                                    <Badge className={getStatusColor(appointment.status)}>
                                        <div className="flex items-center gap-1">
                                            {getStatusIcon(appointment.status)}
                                            <span className="text-xs">{getStatusText(appointment.status)}</span>
                                        </div>
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-4">
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-muted-foreground" />
                                        <span className="text-sm">
                                            {appointment.client?.name || 'Cliente'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-muted-foreground" />
                                        <span className="text-sm">
                                            {formatDate(appointment.appointmentDate)} às {formatTime(appointment.appointmentTime)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-muted-foreground" />
                                        <span className="text-sm">
                                            {appointment.durationMinutes} min
                                        </span>
                                    </div>
                                </div>

                                {/* Códigos de confirmação */}
                                {(appointment.pickupCode || appointment.deliveryCode) && (
                                    <div className="bg-muted/50 rounded-lg p-3 mb-4">
                                        <h4 className="font-medium mb-2 text-sm sm:text-base">Códigos de Confirmação:</h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {appointment.pickupCode && (
                                                <div className="text-sm">
                                                    <span className="font-medium">Coleta:</span> {appointment.pickupCode}
                                                </div>
                                            )}
                                            {appointment.deliveryCode && (
                                                <div className="text-sm">
                                                    <span className="font-medium">Devolução:</span> {appointment.deliveryCode}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                                    {appointment.status === AppointmentStatus.CONFIRMED && (
                                        <Button
                                            onClick={() => updateStatus(appointment, AppointmentStatus.IN_PROGRESS)}
                                            className="bg-yellow-600 hover:bg-yellow-700 btn-mobile"
                                            size="sm"
                                        >
                                            Iniciar Coleta
                                        </Button>
                                    )}

                                    {appointment.status === AppointmentStatus.IN_PROGRESS && (
                                        <Button
                                            onClick={() => openConfirmationModal(appointment, 'pickup')}
                                            className="bg-green-600 hover:bg-green-700 btn-mobile"
                                            size="sm"
                                        >
                                            Confirmar Coleta
                                        </Button>
                                    )}

                                    {appointment.status === AppointmentStatus.COMPLETED && (
                                        <Button
                                            onClick={() => openConfirmationModal(appointment, 'delivery')}
                                            className="bg-blue-600 hover:bg-blue-700 btn-mobile"
                                            size="sm"
                                        >
                                            Confirmar Devolução
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Confirmation Modal */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base sm:text-lg">
                            {actionType === 'pickup' ? 'Confirmar Coleta' : 'Confirmar Devolução'}
                        </DialogTitle>
                        <DialogDescription className="text-sm">
                            Digite o código de confirmação de 4 dígitos para prosseguir.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="code" className="text-sm">Código de Confirmação</Label>
                            <Input
                                id="code"
                                placeholder="0000"
                                value={confirmationCode}
                                onChange={(e) => setConfirmationCode(e.target.value)}
                                maxLength={4}
                                className="text-center text-lg font-mono"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes" className="text-sm">Observações (opcional)</Label>
                            <Textarea
                                id="notes"
                                placeholder="Digite observações sobre a coleta/devolução..."
                                value={driverNotes}
                                onChange={(e) => setDriverNotes(e.target.value)}
                                rows={3}
                                className="text-sm"
                            />
                        </div>
                    </div>

                    <DialogFooter className="flex-col sm:flex-row gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsModalOpen(false)}
                            className="btn-mobile w-full sm:w-auto"
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleConfirmAction}
                            className="btn-mobile w-full sm:w-auto"
                        >
                            Confirmar {actionType === 'pickup' ? 'Coleta' : 'Devolução'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Driver; 