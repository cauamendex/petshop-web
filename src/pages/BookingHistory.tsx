import React, { useState, useEffect } from 'react';
import { Calendar, Search, Filter, Eye, FileText, Clock, CheckCircle, XCircle, CalendarDays, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import apiClient from '@/lib/api';
import type { Appointment, AppointmentStatus, PaymentStatus, AppointmentsHistoryResponse, AppointmentsHistoryFilters } from '@/types/api';
import { toast } from 'react-hot-toast';

type PeriodType = 'all' | 'day' | 'week' | 'month';

interface DateFilter {
    type: PeriodType;
    specificDate?: string; // Para dia específico
    specificWeek?: string; // Para semana específica (formato YYYY-MM-DD da segunda-feira)
    specificMonth?: string; // Para mês específico (formato YYYY-MM)
}

const BookingHistory = () => {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });
    const [summary, setSummary] = useState({
        totalAppointments: 0,
        completedAppointments: 0,
        upcomingAppointments: 0,
        totalRevenue: 0
    });

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'all'>('all');
    const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | 'all'>('all');
    const [dateFilter, setDateFilter] = useState<DateFilter>({ type: 'all' });

    // Helper function to get current date in YYYY-MM-DD format
    const getCurrentDate = () => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    };

    // Helper function to get current week's Monday in YYYY-MM-DD format
    const getCurrentWeekMonday = () => {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const monday = new Date(today);
        monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        return monday.toISOString().split('T')[0];
    };

    // Helper function to get current month in YYYY-MM format
    const getCurrentMonth = () => {
        const today = new Date();
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    };

    // Helper function to get date range based on filter
    const getDateRange = (filter: DateFilter) => {
        switch (filter.type) {
            case 'day':
                const date = filter.specificDate || getCurrentDate();
                return {
                    startDate: date,
                    endDate: date
                };
            case 'week':
                const weekStart = filter.specificWeek || getCurrentWeekMonday();
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekEnd.getDate() + 6);
                return {
                    startDate: weekStart,
                    endDate: weekEnd.toISOString().split('T')[0]
                };
            case 'month':
                const monthStr = filter.specificMonth || getCurrentMonth();
                const [year, month] = monthStr.split('-').map(Number);
                const monthStart = new Date(year, month - 1, 1);
                const monthEnd = new Date(year, month, 0);
                return {
                    startDate: monthStart.toISOString().split('T')[0],
                    endDate: monthEnd.toISOString().split('T')[0]
                };
            default:
                return {};
        }
    };

    // Format date for display
    const formatDateForDisplay = (dateStr: string) => {
        const date = new Date(dateStr + 'T00:00:00');
        return date.toLocaleDateString('pt-BR');
    };

    // Format week for display
    const formatWeekForDisplay = (mondayStr: string) => {
        const monday = new Date(mondayStr + 'T00:00:00');
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        return `${formatDateForDisplay(mondayStr)} - ${formatDateForDisplay(sunday.toISOString().split('T')[0])}`;
    };

    // Format month for display
    const formatMonthForDisplay = (monthStr: string) => {
        const [year, month] = monthStr.split('-').map(Number);
        const date = new Date(year, month - 1, 1);
        return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    };

    // Get display text for current filter
    const getFilterDisplayText = () => {
        switch (dateFilter.type) {
            case 'day':
                const date = dateFilter.specificDate || getCurrentDate();
                return `Dia: ${formatDateForDisplay(date)}`;
            case 'week':
                const week = dateFilter.specificWeek || getCurrentWeekMonday();
                return `Semana: ${formatWeekForDisplay(week)}`;
            case 'month':
                const month = dateFilter.specificMonth || getCurrentMonth();
                return `Mês: ${formatMonthForDisplay(month)}`;
            default:
                return 'Todos os Períodos';
        }
    };

    // Fetch appointments data
    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                setIsLoading(true);

                const filters: AppointmentsHistoryFilters = {
                    page: pagination.page,
                    limit: pagination.limit,
                };

                if (searchTerm) filters.search = searchTerm;
                if (statusFilter !== 'all') filters.status = statusFilter as AppointmentStatus;
                if (paymentFilter !== 'all') filters.paymentStatus = paymentFilter as PaymentStatus;

                // Add date range filter based on period
                const dateRange = getDateRange(dateFilter);
                if (dateRange.startDate && dateRange.endDate) {
                    filters.startDate = dateRange.startDate;
                    filters.endDate = dateRange.endDate;
                }

                const response = await apiClient.getAppointmentsHistory(filters);

                setAppointments(response.data);
                setPagination({
                    page: response.page,
                    limit: response.limit,
                    total: response.total,
                    totalPages: response.totalPages
                });
                setSummary(response.summary);
            } catch (error) {
                console.error('Error fetching appointments:', error);
                toast.error('Erro ao carregar histórico de agendamentos');
            } finally {
                setIsLoading(false);
            }
        };

        fetchAppointments();
    }, [pagination.page, pagination.limit, searchTerm, statusFilter, paymentFilter, dateFilter]);

    // Debounced search
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (pagination.page !== 1) {
                setPagination(prev => ({ ...prev, page: 1 }));
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [searchTerm]);

    const getStatusIcon = (status: AppointmentStatus) => {
        switch (status) {
            case 'completed':
                return <CheckCircle size={16} className="text-green-500" />;
            case 'confirmed':
                return <Clock size={16} className="text-blue-500" />;
            case 'pending':
                return <Clock size={16} className="text-yellow-500" />;
            case 'cancelled':
                return <XCircle size={16} className="text-red-500" />;
            case 'no_show':
                return <XCircle size={16} className="text-orange-500" />;
            default:
                return null;
        }
    };

    const getStatusColor = (status: AppointmentStatus) => {
        switch (status) {
            case 'completed':
                return 'bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-300';
            case 'confirmed':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-300';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-300';
            case 'cancelled':
                return 'bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-300';
            case 'no_show':
                return 'bg-orange-100 text-orange-800 dark:bg-orange-950/20 dark:text-orange-300';
            default:
                return 'bg-muted text-muted-foreground';
        }
    };

    const getPaymentStatusColor = (status: PaymentStatus) => {
        switch (status) {
            case 'paid':
                return 'bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-300';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-300';
            case 'refunded':
                return 'bg-muted text-muted-foreground';
            default:
                return 'bg-muted text-muted-foreground';
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('pt-BR');
    };

    const getStatusDisplayName = (status: AppointmentStatus) => {
        const statusMap = {
            'pending': 'Pendente',
            'confirmed': 'Confirmado',
            'completed': 'Concluído',
            'cancelled': 'Cancelado',
            'no_show': 'Não Compareceu',
            'in_progress': 'Em Andamento',
            'driver_assigned': 'Motorista Atribuído',
            'pickup_in_progress': 'Coleta em Andamento',
            'delivery_in_progress': 'Entrega em Andamento',
            'pet_collected': 'Pet Coletado',
            'pet_delivered': 'Pet Entregue',
            'going_to_establishment': 'Indo para o Estabelecimento',
            'in_service': 'Em Serviço'
        };
        return statusMap[status] || status;
    };

    const getPaymentStatusDisplayName = (status: PaymentStatus) => {
        const statusMap = {
            'pending': 'Pendente',
            'paid': 'Pago',
            'refunded': 'Reembolsado'
        };
        return statusMap[status] || status;
    };

    const clearFilters = () => {
        setSearchTerm('');
        setStatusFilter('all');
        setPaymentFilter('all');
        setDateFilter({ type: 'all' });
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    if (isLoading && appointments.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Carregando histórico...</p>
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
                        <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                        Histórico de Agendamentos
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                        Visualize o histórico completo de agendamentos
                    </p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                <div className="card-mobile">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground truncate">
                                {summary.totalAppointments}
                            </p>
                        </div>
                        <Calendar className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-blue-500 flex-shrink-0" />
                    </div>
                </div>

                <div className="card-mobile">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-muted-foreground">Concluídos</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground truncate">
                                {summary.completedAppointments}
                            </p>
                        </div>
                        <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-green-500 flex-shrink-0" />
                    </div>
                </div>

                <div className="card-mobile">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-muted-foreground">Próximos</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground truncate">
                                {summary.upcomingAppointments}
                            </p>
                        </div>
                        <Clock className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-blue-500 flex-shrink-0" />
                    </div>
                </div>

                <div className="card-mobile">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-muted-foreground">Receita Total</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground truncate">
                                {formatCurrency(summary.totalRevenue)}
                            </p>
                        </div>
                        <FileText className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-purple-500 flex-shrink-0" />
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="card-mobile">
                <div className="space-y-4 sm:space-y-0 sm:grid sm:gap-4" style={{
                    gridTemplateColumns: dateFilter.type !== 'all'
                        ? 'repeat(auto-fit, minmax(200px, 1fr))'
                        : 'repeat(auto-fit, minmax(180px, 1fr))'
                }}>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                        <Input
                            placeholder="Buscar agendamentos..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 text-sm"
                        />
                    </div>

                    <Select value={dateFilter.type} onValueChange={(value) => setDateFilter({ type: value as PeriodType })}>
                        <SelectTrigger className="w-full h-10 px-3 bg-background border border-input rounded-md text-sm">
                            <SelectValue placeholder="Período" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="text-sm">
                                <div className="flex items-center gap-2">
                                    <CalendarDays size={14} />
                                    Todos os Períodos
                                </div>
                            </SelectItem>
                            <SelectItem value="day" className="text-sm">
                                <div className="flex items-center gap-2">
                                    <CalendarDays size={14} />
                                    Dia
                                </div>
                            </SelectItem>
                            <SelectItem value="week" className="text-sm">
                                <div className="flex items-center gap-2">
                                    <CalendarDays size={14} />
                                    Semana
                                </div>
                            </SelectItem>
                            <SelectItem value="month" className="text-sm">
                                <div className="flex items-center gap-2">
                                    <CalendarDays size={14} />
                                    Mês
                                </div>
                            </SelectItem>
                        </SelectContent>
                    </Select>

                    {/* Date-specific selector */}
                    {dateFilter.type !== 'all' && (
                        <div className="w-full">
                            {dateFilter.type === 'day' && (
                                <Input
                                    type="date"
                                    value={dateFilter.specificDate || getCurrentDate()}
                                    onChange={(e) => setDateFilter({ ...dateFilter, specificDate: e.target.value })}
                                    className="text-sm"
                                />
                            )}
                            {dateFilter.type === 'week' && (
                                <Input
                                    type="date"
                                    value={dateFilter.specificWeek || getCurrentWeekMonday()}
                                    onChange={(e) => {
                                        // Converter a data selecionada para a segunda-feira da semana
                                        const selectedDate = new Date(e.target.value + 'T00:00:00');
                                        const dayOfWeek = selectedDate.getDay();
                                        const monday = new Date(selectedDate);
                                        monday.setDate(selectedDate.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
                                        setDateFilter({ ...dateFilter, specificWeek: monday.toISOString().split('T')[0] });
                                    }}
                                    className="text-sm"
                                    placeholder="Selecione uma data da semana"
                                />
                            )}
                            {dateFilter.type === 'month' && (
                                <Input
                                    type="month"
                                    value={dateFilter.specificMonth || getCurrentMonth()}
                                    onChange={(e) => setDateFilter({ ...dateFilter, specificMonth: e.target.value })}
                                    className="text-sm"
                                />
                            )}
                        </div>
                    )}

                    <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as AppointmentStatus | 'all')}>
                        <SelectTrigger className="w-full h-10 px-3 bg-background border border-input rounded-md text-sm">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="text-sm">Todos os Status</SelectItem>
                            <SelectItem value="completed" className="text-sm">Concluído</SelectItem>
                            <SelectItem value="confirmed" className="text-sm">Confirmado</SelectItem>
                            <SelectItem value="pending" className="text-sm">Pendente</SelectItem>
                            <SelectItem value="cancelled" className="text-sm">Cancelado</SelectItem>
                            <SelectItem value="no_show" className="text-sm">Não Compareceu</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={paymentFilter} onValueChange={(value) => setPaymentFilter(value as PaymentStatus | 'all')}>
                        <SelectTrigger className="w-full h-10 px-3 bg-background border border-input rounded-md text-sm">
                            <SelectValue placeholder="Pagamento" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="text-sm">Todos os Pagamentos</SelectItem>
                            <SelectItem value="paid" className="text-sm">Pago</SelectItem>
                            <SelectItem value="pending" className="text-sm">Pendente</SelectItem>
                            <SelectItem value="refunded" className="text-sm">Reembolsado</SelectItem>
                        </SelectContent>
                    </Select>

                    <Button variant="outline" onClick={clearFilters} className="btn-mobile w-full sm:w-auto">
                        <Filter size={16} className="mr-2" />
                        <span className="text-sm">Limpar Filtros</span>
                    </Button>
                </div>

                {/* Filter indicator */}
                {dateFilter.type !== 'all' && (
                    <div className="mt-3 pt-3 border-t border-border">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar size={14} />
                            <span>Filtrando por <strong className="text-foreground">{getFilterDisplayText()?.toLocaleLowerCase()}</strong></span>
                        </div>
                    </div>
                )}
            </div>

            {/* Bookings Content */}
            <div className="card-mobile overflow-hidden">
                {appointments.length === 0 ? (
                    <div className="text-center py-8 sm:py-12">
                        <Calendar className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">
                            Nenhum agendamento encontrado
                        </h3>
                        <p className="text-muted-foreground text-sm sm:text-base">
                            Tente ajustar os filtros ou aguarde novos agendamentos
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Mobile Cards View */}
                        <div className="block lg:hidden space-y-3">
                            {appointments.map((appointment) => (
                                <div key={appointment.id} className="border border-border rounded-lg p-4">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Badge className={`${getStatusColor(appointment.status)} text-xs`}>
                                                    <div className="flex items-center gap-1">
                                                        {getStatusIcon(appointment.status)}
                                                        {getStatusDisplayName(appointment.status)}
                                                    </div>
                                                </Badge>
                                            </div>
                                            <h3 className="font-semibold text-base truncate">
                                                {appointment.pet?.name || 'Pet'}
                                            </h3>
                                            <p className="text-sm text-muted-foreground truncate">
                                                {appointment.client?.name || 'Cliente'}
                                            </p>
                                        </div>
                                        <Button variant="ghost" size="sm" className="p-2">
                                            <Eye size={16} />
                                        </Button>
                                    </div>

                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center justify-between">
                                            <span className="text-muted-foreground">Serviço:</span>
                                            <span className="font-medium">{appointment.service?.name || 'Serviço'}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-muted-foreground">Data:</span>
                                            <span className="font-medium">
                                                {formatDate(appointment.appointmentDate)} às {appointment.appointmentTime.slice(0, 5)}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-muted-foreground">Pagamento:</span>
                                            <Badge className={`${getPaymentStatusColor(appointment.paymentStatus)} text-xs`}>
                                                {getPaymentStatusDisplayName(appointment.paymentStatus)}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-muted-foreground">Valor:</span>
                                            <span className="font-semibold text-base">
                                                {formatCurrency(appointment.totalAmount || 0)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Desktop Table View */}
                        <div className="hidden lg:block overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="text-sm">Pet e Cliente</TableHead>
                                        <TableHead className="text-sm">Serviço</TableHead>
                                        <TableHead className="text-sm">Data e Hora</TableHead>
                                        <TableHead className="text-sm">Status</TableHead>
                                        <TableHead className="text-sm">Pagamento</TableHead>
                                        <TableHead className="text-sm">Valor</TableHead>
                                        <TableHead className="text-sm">Ações</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {appointments.map((appointment) => (
                                        <TableRow key={appointment.id}>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium text-sm">{appointment.pet?.name || 'Pet'}</p>
                                                    <p className="text-xs text-muted-foreground">{appointment.client?.name || 'Cliente'}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-sm">{appointment.service?.name || 'Serviço'}</TableCell>
                                            <TableCell>
                                                <div>
                                                    <p className="text-sm">{formatDate(appointment.appointmentDate)}</p>
                                                    <p className="text-xs text-muted-foreground">{appointment.appointmentTime.slice(0, 5)}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={`${getStatusColor(appointment.status)} text-xs`}>
                                                    <div className="flex items-center gap-1">
                                                        {getStatusIcon(appointment.status)}
                                                        {getStatusDisplayName(appointment.status)}
                                                    </div>
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={`${getPaymentStatusColor(appointment.paymentStatus)} text-xs`}>
                                                    {getPaymentStatusDisplayName(appointment.paymentStatus)}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="font-medium text-sm">
                                                {formatCurrency(appointment.totalAmount || 0)}
                                            </TableCell>
                                            <TableCell>
                                                <Button variant="ghost" size="sm" title="Ver detalhes">
                                                    <Eye size={16} />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </>
                )}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className="p-4 border-t">
                        <Pagination>
                            <PaginationContent className="flex-wrap justify-center gap-1">
                                <PaginationItem>
                                    <PaginationPrevious
                                        onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                                        className={`${pagination.page === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'} text-sm`}
                                    />
                                </PaginationItem>
                                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                                    const page = pagination.page <= 3 ? i + 1 : pagination.page - 2 + i;
                                    if (page > pagination.totalPages) return null;
                                    return (
                                        <PaginationItem key={page}>
                                            <PaginationLink
                                                onClick={() => setPagination(prev => ({ ...prev, page }))}
                                                isActive={pagination.page === page}
                                                className="cursor-pointer text-sm"
                                            >
                                                {page}
                                            </PaginationLink>
                                        </PaginationItem>
                                    );
                                }).filter(Boolean)}
                                <PaginationItem>
                                    <PaginationNext
                                        onClick={() => setPagination(prev => ({ ...prev, page: Math.min(pagination.totalPages, prev.page + 1) }))}
                                        className={`${pagination.page === pagination.totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'} text-sm`}
                                    />
                                </PaginationItem>
                            </PaginationContent>
                        </Pagination>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BookingHistory;