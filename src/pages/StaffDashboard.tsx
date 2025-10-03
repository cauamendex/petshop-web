import React, { useState, useEffect } from 'react';
import { Users, Calendar, Clock, CheckCircle, AlertCircle, Star, TrendingUp, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { toast } from 'react-hot-toast';
import apiClient from '@/lib/api';
import type { Appointment, ApiError } from '@/types/api';

interface StaffData {
    name: string;
    business: string;
    role: string;
    permissions: string[];
}

const StaffDashboard = () => {
    const [staffData, setStaffData] = useState<StaffData | null>(null);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Load staff data from localStorage
        const staffDataLocal = localStorage.getItem('staff_data');
        const businessData = localStorage.getItem('staff_business');
        const permissions = localStorage.getItem('staff_permissions');

        if (staffDataLocal && businessData && permissions) {
            const staff = JSON.parse(staffDataLocal);
            const business = JSON.parse(businessData);
            const perms = JSON.parse(permissions);

            setStaffData({
                name: staff.name,
                business: business.name,
                role: getRoleDisplayName(staff.role),
                permissions: perms
            });
        }

        loadInServiceAppointments();
    }, []);

    const loadInServiceAppointments = async () => {
        try {
            setIsLoading(true);
            const response = await apiClient.getInServiceAppointments();
            setAppointments(response);
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao carregar agendamentos');
        } finally {
            setIsLoading(false);
        }
    };

    const getRoleDisplayName = (role: string) => {
        const roleMap: Record<string, string> = {
            'driver': 'Motorista',
            'groomer': 'Tosador',
            'veterinarian': 'Veterinário',
            'receptionist': 'Recepcionista',
            'manager': 'Gerente'
        };
        return roleMap[role] || role;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'scheduled':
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

    const getStatusText = (status: string) => {
        switch (status) {
            case 'scheduled':
                return 'Agendado';
            case 'in_progress':
                return 'Em Andamento';
            case 'completed':
                return 'Concluído';
            case 'cancelled':
                return 'Cancelado';
            default:
                return status;
        }
    };

    const handleStartAppointment = (appointmentId: string) => {
        // This would be handled by the service staff in reality
        // For transport appointments, this transition is managed by the driver
        console.log('Transição de status é gerenciada pelo sistema de transporte');
    };

    const handleCompleteAppointment = (appointmentId: string) => {
        // This would be handled by the service staff in reality
        // For transport appointments, this transition is managed by the driver
        console.log('Transição de status é gerenciada pelo sistema de transporte');
    };

    const handleMarkReadyForDelivery = async (appointmentId: string) => {
        try {
            await apiClient.markReadyForDelivery(appointmentId);
            toast.success('Pet marcado como pronto para entrega!');
            loadInServiceAppointments();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao marcar como pronto');
        }
    };

    const formatTime = (timeString: string) => {
        return timeString.slice(0, 5);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('pt-BR');
    };

    const inServiceAppointments = appointments.filter(a => a.status === 'in_service').length;

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Agendados</CardTitle>
                        <Calendar className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{inServiceAppointments}</div>
                        <p className="text-xs text-muted-foreground">
                            Atendimentos hoje
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Em Andamento</CardTitle>
                        <Clock className="h-4 w-4 text-yellow-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{inServiceAppointments}</div>
                        <p className="text-xs text-muted-foreground">
                            Atendimentos ativos
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Concluídos</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{inServiceAppointments}</div>
                        <p className="text-xs text-muted-foreground">
                            Finalizados hoje
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avaliação</CardTitle>
                        <Star className="h-4 w-4 text-yellow-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">4.8</div>
                        <p className="text-xs text-muted-foreground">
                            Média de avaliações
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Ações Rápidas</CardTitle>
                    <CardDescription>
                        Acesso rápido às principais funcionalidades
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {staffData?.permissions.includes('view_appointments') && (
                            <Button variant="outline" className="h-20 flex flex-col gap-2">
                                <Calendar className="w-6 h-6" />
                                <span className="text-sm">Ver Agenda</span>
                            </Button>
                        )}
                        {staffData?.permissions.includes('view_clients') && (
                            <Button variant="outline" className="h-20 flex flex-col gap-2">
                                <Users className="w-6 h-6" />
                                <span className="text-sm">Clientes</span>
                            </Button>
                        )}
                        {staffData?.permissions.includes('view_services') && (
                            <Button variant="outline" className="h-20 flex flex-col gap-2">
                                <Star className="w-6 h-6" />
                                <span className="text-sm">Serviços</span>
                            </Button>
                        )}
                        {staffData?.permissions.includes('view_finances') && (
                            <Button variant="outline" className="h-20 flex flex-col gap-2">
                                <TrendingUp className="w-6 h-6" />
                                <span className="text-sm">Financeiro</span>
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Appointments List */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Atendimentos de Hoje
                    </CardTitle>
                    <CardDescription>
                        Gerencie seus atendimentos do dia
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {appointments.length === 0 ? (
                        <div className="text-center py-8">
                            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                Nenhum atendimento hoje
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                                Você não tem atendimentos programados para hoje.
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
                                            <Badge className={`${getStatusColor(appointment.status)} text-xs`}>
                                                {getStatusText(appointment.status)}
                                            </Badge>
                                            <span className="text-sm font-medium">{appointment.service?.name || 'Serviço'}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                            <Clock size={14} />
                                            {formatTime(appointment.appointmentTime)} • {appointment.durationMinutes}min
                                        </div>
                                    </div>

                                    <div className="space-y-2 mb-4">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">{appointment.client?.name || 'Cliente'}</span>
                                            <span className="text-gray-600 dark:text-gray-400">•</span>
                                            <span className="text-gray-600 dark:text-gray-400">{appointment.pet?.name || 'Pet'}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-end gap-2">
                                        {appointment.status === 'in_service' && (
                                            <Button
                                                size="sm"
                                                onClick={() => handleMarkReadyForDelivery(appointment.id)}
                                                className="bg-blue-600 hover:bg-blue-700"
                                            >
                                                Pronto para Entrega
                                            </Button>
                                        )}
                                        <Button size="sm" variant="outline">
                                            Ver Detalhes
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default StaffDashboard; 