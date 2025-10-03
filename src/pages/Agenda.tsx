import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, Clock, Plus, ChevronLeft, ChevronRight, Filter, X, CalendarX2, Lock, User, Phone, MapPin, DollarSign, FileText, CheckCircle, Play, Pause } from 'lucide-react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, addWeeks, subWeeks, addDays, subDays, addMonths, subMonths, startOfMonth, endOfMonth, eachWeekOfInterval, getWeeksInMonth, isToday, isSameDay, isSameMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import apiClient from '@/lib/api';
import type { Appointment, AppointmentStatus, BusinessOperatingHour, CreateBreakTimeRequest } from '@/types/api';
import { DayOfWeek } from '@/types/api';
import { toast } from 'react-hot-toast';
import BreakTimeModal from '@/components/BreakTimeModal';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

type ViewType = 'day' | 'week' | 'month';

const Agenda = () => {
    const { business } = useAuth();
    const [currentView, setCurrentView] = useState<ViewType>('week');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isBreakTimeModalOpen, setIsBreakTimeModalOpen] = useState(false);
    const [isDeleteConfirmModalOpen, setIsDeleteConfirmModalOpen] = useState(false);
    const [breakTimeToDelete, setBreakTimeToDelete] = useState<string | null>(null);

    // Appointment Details Modal
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

    // Memoize calculated dates based on current view
    const { displayDates, periodStart, periodEnd } = useMemo(() => {
        switch (currentView) {
            case 'day':
                return {
                    displayDates: [currentDate],
                    periodStart: currentDate,
                    periodEnd: currentDate
                };
            case 'week':
                const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
                const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
                return {
                    displayDates: eachDayOfInterval({ start: weekStart, end: weekEnd }),
                    periodStart: weekStart,
                    periodEnd: weekEnd
                };
            case 'month':
                const monthStart = startOfMonth(currentDate);
                const monthEnd = endOfMonth(currentDate);
                return {
                    displayDates: eachDayOfInterval({ start: monthStart, end: monthEnd }),
                    periodStart: monthStart,
                    periodEnd: monthEnd
                };
            default:
                return {
                    displayDates: [],
                    periodStart: currentDate,
                    periodEnd: currentDate
                };
        }
    }, [currentDate, currentView]);

    // Generate time slots dynamically based on business operating hours
    const timeSlots = useMemo(() => {
        if (!business?.operatingHours) {
            // Default slots (9 AM to 6 PM) if no operating hours are defined
            return ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
        }

        // Find the earliest opening time and latest closing time across all days
        const validOperatingHours = business.operatingHours.filter(oh => oh.isOpen);

        if (validOperatingHours.length === 0) {
            // No operating days, return default slots
            return ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
        }

        const earliestOpen = validOperatingHours.reduce((earliest, current) => {
            return current.openTime < earliest ? current.openTime : earliest;
        }, validOperatingHours[0].openTime);

        const latestClose = validOperatingHours.reduce((latest, current) => {
            return current.closeTime > latest ? current.closeTime : latest;
        }, validOperatingHours[0].closeTime);

        // Parse times to get hour numbers
        const startHour = parseInt(earliestOpen.split(':')[0]);
        const endHour = parseInt(latestClose.split(':')[0]);

        // Generate hourly slots from earliest open to latest close (inclusive)
        // If business closes at 22h, show slots until 22:00
        const slots: string[] = [];
        for (let hour = startHour; hour < endHour; hour++) {
            slots.push(`${hour.toString().padStart(2, '0')}:00`);
        }

        return slots;
    }, [business?.operatingHours]);

    // Helper function to map day of week to DayOfWeek enum
    const mapDayOfWeekToDayOfWeek = (dayIndex: number): DayOfWeek => {
        const dayMap: Record<number, DayOfWeek> = {
            1: DayOfWeek.MONDAY,     // Monday
            2: DayOfWeek.TUESDAY,    // Tuesday
            3: DayOfWeek.WEDNESDAY,  // Wednesday
            4: DayOfWeek.THURSDAY,   // Thursday
            5: DayOfWeek.FRIDAY,     // Friday
            6: DayOfWeek.SATURDAY,   // Saturday
            0: DayOfWeek.SUNDAY      // Sunday
        };
        return dayMap[dayIndex];
    };

    // Check if a time slot is available
    const isTimeSlotAvailable = (date: Date, timeSlot: string): boolean => {
        if (!business?.operatingHours) return true; // Default to available if no operating hours

        const dayOfWeek = mapDayOfWeekToDayOfWeek(date.getDay());
        const operatingHour = business.operatingHours.find((oh: BusinessOperatingHour) => oh.dayOfWeek === dayOfWeek);

        if (!operatingHour || !operatingHour.isOpen) {
            return false; // Day is closed
        }

        // Helper function to convert time string to minutes since midnight
        const timeToMinutes = (timeStr: string): number => {
            const [hours, minutes] = timeStr.split(':').map(Number);
            return hours * 60 + minutes;
        };

        // Check if time slot is within operating hours
        // Each time slot represents a 1-hour period (e.g., "17:00" means 17:00-18:00)
        const slotStartMinutes = timeToMinutes(timeSlot);
        const slotEndMinutes = slotStartMinutes + 60; // Add 1 hour

        const openMinutes = timeToMinutes(operatingHour.openTime);
        const closeMinutes = timeToMinutes(operatingHour.closeTime);

        // The slot is available if it starts at or after opening time AND ends at or before closing time
        return slotStartMinutes >= openMinutes && slotEndMinutes <= closeMinutes;
    };

    // Helper function to add one hour to a time string
    const addOneHour = (timeString: string): string => {
        const [hours, minutes] = timeString.split(':').map(Number);
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        date.setHours(date.getHours() + 1);
        return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    };

    // Helper function to calculate end time based on start time and duration
    const calculateEndTime = (startTime: string, durationMinutes: number): string => {
        const [hours, minutes] = startTime.split(':').map(Number);
        const startDate = new Date();
        startDate.setHours(hours, minutes, 0, 0);

        const endDate = new Date(startDate.getTime() + durationMinutes * 60000);

        return `${endDate.getHours().toString().padStart(2, '0')}:${endDate.getMinutes().toString().padStart(2, '0')}`;
    };

    // Helper function to format appointment time range
    const formatTimeRange = (startTime: string, durationMinutes: number): string => {
        const endTime = calculateEndTime(startTime, durationMinutes);
        return `${startTime.slice(0, 5)} - ${endTime}`;
    };

    // Get CSS classes for unavailable time slots
    const getTimeSlotClasses = (date: Date, timeSlot: string): string => {
        const isAvailable = isTimeSlotAvailable(date, timeSlot);
        return isAvailable
            ? "p-2 border-r border-b border-border/50 min-h-[80px] relative overflow-visible"
            : "p-2 border-r border-b border-border/50 min-h-[80px] relative overflow-visible bg-gray-100 dark:bg-gray-800 opacity-60";
    };

    // Render unavailable time slot content
    const renderUnavailableSlot = (date: Date, timeSlot: string) => {
        if (isTimeSlotAvailable(date, timeSlot)) return null;

        const dayOfWeek = mapDayOfWeekToDayOfWeek(date.getDay());
        const operatingHour = business?.operatingHours?.find((oh: BusinessOperatingHour) => oh.dayOfWeek === dayOfWeek);

        if (!operatingHour || !operatingHour.isOpen) {
            return (
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                        Fechado
                    </span>
                </div>
            );
        }

        return (
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex items-center gap-1 text-xs font-medium truncate">
                    <Clock size={12} />
                    <span>Pausa</span>
                </div>
            </div>
        );
    };

    // Fetch appointments data based on current view
    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                setIsLoading(true);
                let appointmentsData: Appointment[] = [];

                switch (currentView) {
                    case 'day':
                        appointmentsData = await apiClient.getDayAppointments(
                            format(currentDate, 'yyyy-MM-dd')
                        );
                        break;
                    case 'week':
                        appointmentsData = await apiClient.getWeekAppointments(
                            format(currentDate, 'yyyy-MM-dd')
                        );
                        break;
                    case 'month':
                        appointmentsData = await apiClient.getMonthAppointments(
                            currentDate.getFullYear(),
                            currentDate.getMonth() + 1
                        );
                        break;
                }

                setAppointments(appointmentsData);
            } catch (error) {
                console.error('Error fetching appointments:', error);
                toast.error('Erro ao carregar agendamentos');
            } finally {
                setIsLoading(false);
            }
        };

        fetchAppointments();
    }, [currentDate, currentView]);

    // Handle ESC key for closing delete confirmation modal
    useEffect(() => {
        const handleEscKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && isDeleteConfirmModalOpen) {
                handleCancelDeleteBreakTime();
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [isDeleteConfirmModalOpen]);

    const getStatusColor = (status: AppointmentStatus) => {
        switch (status) {
            case 'confirmed':
                return 'bg-green-100 border-green-300 text-green-800 dark:bg-green-950/20 dark:border-green-800 dark:text-green-300';
            case 'pending':
                return 'bg-yellow-100 border-yellow-300 text-yellow-800 dark:bg-yellow-950/20 dark:border-yellow-800 dark:text-yellow-300';
            case 'cancelled':
                return 'bg-red-100 border-red-300 text-red-800 dark:bg-red-950/20 dark:border-red-800 dark:text-red-300';
            case 'completed':
                return 'bg-blue-100 border-blue-300 text-blue-800 dark:bg-blue-950/20 dark:border-blue-800 dark:text-blue-300';
            case 'in_progress':
                return 'bg-purple-100 border-purple-300 text-purple-800 dark:bg-purple-950/20 dark:border-purple-800 dark:text-purple-300';
            case 'no_show':
                return 'bg-gray-100 border-gray-300 text-gray-800 dark:bg-gray-950/20 dark:border-gray-800 dark:text-gray-300';
            default:
                return 'bg-muted border-border text-muted-foreground';
        }
    };

    const getBreakTimeColor = () => {
        return 'bg-orange-100 border-orange-300 text-orange-800 dark:bg-orange-950/20 dark:border-orange-800 dark:text-orange-300';
    };

    const isBreakTime = (appointment: Appointment) => {
        return appointment.type === 'owner_break_time';
    };

    // Navigation functions
    const goToPrevious = () => {
        switch (currentView) {
            case 'day':
                setCurrentDate(prev => subDays(prev, 1));
                break;
            case 'week':
                setCurrentDate(prev => subWeeks(prev, 1));
                break;
            case 'month':
                setCurrentDate(prev => subMonths(prev, 1));
                break;
        }
    };

    const goToNext = () => {
        switch (currentView) {
            case 'day':
                setCurrentDate(prev => addDays(prev, 1));
                break;
            case 'week':
                setCurrentDate(prev => addWeeks(prev, 1));
                break;
            case 'month':
                setCurrentDate(prev => addMonths(prev, 1));
                break;
        }
    };

    const goToToday = () => {
        setCurrentDate(new Date());
    };

    const getAppointmentsForDateTime = (date: Date, timeSlot: string) => {
        const filteredAppointments = appointments.filter(appointment => {
            // Fix timezone issue with robust date parsing
            const [year, month, day] = appointment.appointmentDate.split('-').map(Number);
            const appointmentDate = new Date(year, month - 1, day);

            const appointmentTime = appointment.appointmentTime.slice(0, 5); // "HH:mm"

            // Convert timeSlot to hour number for comparison (e.g., "11:00" -> 11)
            const slotHour = parseInt(timeSlot.split(':')[0]);
            const slotMinute = 0; // Time slots always start at the top of the hour

            // Convert appointment time to hour and minute
            const [appointmentHour, appointmentMinute] = appointmentTime.split(':').map(Number);

            // Check if appointment starts within this hour slot
            const isInTimeSlot = appointmentHour === slotHour;
            const isSameDate = isSameDay(appointmentDate, date);

            return isSameDate && isInTimeSlot;
        });

        return filteredAppointments;
    };

    const getAppointmentsForDate = (date: Date) => {
        return appointments.filter(appointment => {
            const [year, month, day] = appointment.appointmentDate.split('-').map(Number);
            const appointmentDate = new Date(year, month - 1, day);
            return isSameDay(appointmentDate, date);
        });
    };

    // Helper function to calculate appointment height based on duration
    const getAppointmentHeight = (durationMinutes: number) => {
        // Each hour slot is 80px (from min-h-[80px])
        // Calculate exact pixel height based on duration
        const hoursDecimal = durationMinutes / 60;
        const pixelHeight = hoursDecimal * 80;
        return `${pixelHeight}px`;
    };

    // Helper function to get appointment position within the slot
    const getAppointmentPosition = (appointmentTime: string) => {
        const [hour, minute] = appointmentTime.slice(0, 5).split(':').map(Number);
        // Calculate position within the hour (0-80px for the 80px slot height)
        const positionPixels = (minute / 60) * 80;
        return `${positionPixels}px`;
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(amount);
    };

    // Filter only real client appointments (exclude break times)
    const realAppointments = appointments.filter(apt => !isBreakTime(apt));

    // Calculate stats based on current view
    const currentStats = useMemo(() => {
        return {
            total: realAppointments.length,
            confirmed: realAppointments.filter(apt => apt.status === 'confirmed').length,
            pending: realAppointments.filter(apt => apt.status === 'pending').length,
            revenue: realAppointments.reduce((sum, apt) => sum + (apt.totalAmount || 0), 0)
        };
    }, [realAppointments]);

    // Get period title for summary
    const getPeriodTitle = () => {
        switch (currentView) {
            case 'day':
                return `Resumo do Dia ${format(currentDate, 'dd', { locale: ptBR })} de ${format(currentDate, 'MMMM', { locale: ptBR })}`;
            case 'week':
                return `Resumo da Semana ${format(periodStart, 'dd', { locale: ptBR })} de ${format(periodStart, 'MMMM', { locale: ptBR })} - ${format(periodEnd, 'dd', { locale: ptBR })} de ${format(periodEnd, 'MMMM', { locale: ptBR })}`;
            case 'month':
                return `Resumo de ${format(currentDate, 'MMMM', { locale: ptBR })} de ${format(currentDate, 'yyyy', { locale: ptBR })}`;
            default:
                return 'Resumo';
        }
    };

    const handleCreateBreakTime = async (breakTimeData: CreateBreakTimeRequest) => {
        try {
            const newBreakTimes = await apiClient.createBreakTime(breakTimeData);

            // Add the new break times to the appointments list
            setAppointments(prev => [...prev, ...newBreakTimes]);

            toast.success('Horário de pausa criado com sucesso');
        } catch (error) {
            console.error('Error creating break time:', error);
            toast.error('Erro ao criar horário de pausa');
        }
    };

    const handleDeleteBreakTime = async (appointmentId: string) => {
        // Open confirmation modal instead of window.confirm
        setBreakTimeToDelete(appointmentId);
        setIsDeleteConfirmModalOpen(true);
    };

    const handleConfirmDeleteBreakTime = async () => {
        if (!breakTimeToDelete) return;

        try {
            await apiClient.deleteBreakTime(breakTimeToDelete);

            // Remove the break time from the appointments list
            setAppointments(prev => prev.filter(apt => apt.id !== breakTimeToDelete));

            toast.success('Horário de pausa removido com sucesso');
        } catch (error) {
            console.error('Error deleting break time:', error);
            toast.error('Erro ao remover horário de pausa');
        } finally {
            setIsDeleteConfirmModalOpen(false);
            setBreakTimeToDelete(null);
        }
    };

    const handleCancelDeleteBreakTime = () => {
        setIsDeleteConfirmModalOpen(false);
        setBreakTimeToDelete(null);
    };

    // Appointment Details Modal Functions
    const handleAppointmentClick = (appointment: Appointment) => {
        // Don't open modal for break times
        if (isBreakTime(appointment)) return;

        setSelectedAppointment(appointment);
        setIsAppointmentModalOpen(true);
    };

    // Handle day click in month view
    const handleDayClick = (date: Date) => {
        setCurrentDate(date);
        setCurrentView('day');
    };

    const handleCloseAppointmentModal = () => {
        setIsAppointmentModalOpen(false);
        setSelectedAppointment(null);
    };

    const handleUpdateAppointmentStatus = async (newStatus: AppointmentStatus) => {
        if (!selectedAppointment) return;

        try {
            setIsUpdatingStatus(true);
            await apiClient.updateAppointmentStatus(selectedAppointment.id, newStatus);

            // Update local state
            setAppointments(prev =>
                prev.map(apt =>
                    apt.id === selectedAppointment.id
                        ? { ...apt, status: newStatus }
                        : apt
                )
            );

            const statusMessages: Record<string, string> = {
                'in_progress': 'Atendimento iniciado!',
                'completed': 'Atendimento finalizado!',
                'cancelled': 'Agendamento cancelado!',
                'no_show': 'Marcado como não compareceu!'
            };

            toast.success(statusMessages[newStatus] || 'Status atualizado com sucesso!');
            handleCloseAppointmentModal();
        } catch (error) {
            console.error('Error updating appointment status:', error);
            toast.error('Erro ao atualizar status do agendamento');
        } finally {
            setIsUpdatingStatus(false);
        }
    };

    const getStatusDisplayName = (status: AppointmentStatus) => {
        const statusMap: Record<string, string> = {
            'pending': 'Pendente',
            'confirmed': 'Confirmado',
            'in_service': 'Em Atendimento',
            'completed': 'Concluído',
            'cancelled': 'Cancelado',
            'no_show': 'Não Compareceu',
            'driver_assigned': 'Motorista Atribuído',
            'pickup_in_progress': 'Coleta em Andamento',
            'delivery_in_progress': 'Entrega em Andamento',
            'pet_collected': 'Pet Coletado',
            'pet_delivered': 'Pet Entregue',
            'going_to_establishment': 'Indo para o Estabelecimento'
        };
        return statusMap[status] || status;
    };

    const getAvailableStatusTransitions = (currentStatus: AppointmentStatus, requiresTransport: boolean) => {
        // For appointments with transport, status is managed by driver
        if (requiresTransport) {
            return { primary: [], secondary: [] };
        }

        // For appointments without transport, business can manage status
        switch (currentStatus) {
            case 'confirmed':
                return {
                    primary: [
                        { status: 'in_service', label: 'Iniciar Atendimento', icon: Play, color: 'bg-blue-600 hover:bg-blue-700' }
                    ],
                    secondary: [
                        { status: 'cancelled', label: 'Cancelar', icon: X, color: 'bg-red-600 hover:bg-red-700' },
                        { status: 'no_show', label: 'Não Compareceu', icon: X, color: 'bg-orange-600 hover:bg-orange-700' }
                    ]
                };
            case 'in_service':
                return {
                    primary: [
                        { status: 'completed', label: 'Finalizar Atendimento', icon: CheckCircle, color: 'bg-green-600 hover:bg-green-700' }
                    ],
                    secondary: []
                };
            default:
                return { primary: [], secondary: [] };
        }
    };

    // Render different calendar views
    const renderCalendarView = () => {
        switch (currentView) {
            case 'day':
                return renderDayView();
            case 'week':
                return renderWeekView();
            case 'month':
                return renderMonthView();
            default:
                return renderWeekView();
        }
    };

    const renderDayView = () => (
        <div className="overflow-visible">
            {/* Legend - mobile friendly */}
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm mb-4 p-2 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-background border border-border rounded"></div>
                    <span className="text-muted-foreground">Disponível</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-gray-100 dark:bg-gray-800 border border-border rounded opacity-60"></div>
                    <span className="text-muted-foreground">Fechado</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-orange-100 border-orange-300 rounded"></div>
                    <span className="text-muted-foreground">Pausa</span>
                </div>
            </div>

            {/* Desktop View - Two columns layout */}
            <div className="hidden md:block">
                <div className="grid grid-cols-2 gap-0 min-w-full">
                    {/* Time column header */}
                    <div className="p-4 border-b border-border text-center">
                        <div className="font-medium text-base">Horário</div>
                    </div>

                    {/* Day header */}
                    <div className="p-4 border-b border-border text-center">
                        <div className={`font-medium text-base ${isToday(currentDate) ? 'text-primary' : 'text-card-foreground'}`}>
                            {format(currentDate, 'EEEE, dd/MM', { locale: ptBR })}
                        </div>
                    </div>

                    {/* Time slots */}
                    {timeSlots.map((time, index) => (
                        <React.Fragment key={time}>
                            {/* Time label - aligned with top of slot */}
                            <div className="relative p-4 border-r border-b border-border text-sm text-muted-foreground font-medium">
                                <div className="absolute -top-2 left-4 bg-background px-1">
                                    {time}
                                </div>
                                {/* Add closing time after the last slot */}
                                {index === timeSlots.length - 1 && (
                                    <div className="absolute -bottom-2 left-4 bg-background px-1 text-xs">
                                        {addOneHour(time)}
                                    </div>
                                )}
                            </div>

                            {/* Day cell */}
                            <div className={`${getTimeSlotClasses(currentDate, time)} min-h-[100px]`}>
                                {renderUnavailableSlot(currentDate, time)}
                                {getAppointmentsForDateTime(currentDate, time).map((appointment) => {
                                    const appointmentHeight = getAppointmentHeight(appointment.durationMinutes || 60);
                                    const appointmentPosition = getAppointmentPosition(appointment.appointmentTime);

                                    return (
                                        <div
                                            key={appointment.id}
                                            className={`absolute rounded-lg border cursor-pointer hover:shadow-md transition-shadow group ${isBreakTime(appointment) ? getBreakTimeColor() : getStatusColor(appointment.status)}`}
                                            style={{
                                                top: appointmentPosition,
                                                height: appointmentHeight,
                                                left: '4px',
                                                right: '4px',
                                                minHeight: '40px',
                                                zIndex: 20
                                            }}
                                            onClick={() => handleAppointmentClick(appointment)}
                                            title={isBreakTime(appointment)
                                                ? appointment.notes || 'Horário de pausa'
                                                : `${appointment.pet?.name} - ${appointment.service?.name} - ${appointment.client?.name} (${appointment.durationMinutes || 60}min)`
                                            }
                                        >
                                            {isBreakTime(appointment) ? (
                                                <div className="p-2 h-full flex flex-col justify-center">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDeleteBreakTime(appointment.id);
                                                        }}
                                                        className="absolute top-1 right-1 w-5 h-5 text-red-500 rounded-full flex items-center justify-center opacity-70 group-hover:opacity-100 transition-opacity hover:bg-red-600 hover:text-white shadow-sm"
                                                        title="Remover horário de pausa"
                                                    >
                                                        <X size={10} />
                                                    </button>
                                                    <div className="text-sm font-medium truncate flex items-center gap-1">
                                                        <Clock size={14} />
                                                        <span>Pausa</span>
                                                    </div>
                                                    <div className="text-xs truncate">{appointment.notes || 'Horário de pausa'}</div>
                                                </div>
                                            ) : (
                                                <div className="p-2 h-full flex items-center">
                                                    {/* Layout horizontal para aproveitar a largura */}
                                                    <div className="flex items-center justify-between w-full min-h-0 gap-2">
                                                        {/* Informações principais à esquerda */}
                                                        <div className="flex-1 min-w-0">
                                                            {(appointment.durationMinutes || 60) >= 30 ? (
                                                                // Layout padrão para agendamentos de 30min+
                                                                <div className="flex items-center gap-2">
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="text-sm font-medium truncate">
                                                                            {appointment.pet?.name || 'Pet'}
                                                                        </div>
                                                                        <div className="text-xs truncate text-muted-foreground">
                                                                            {appointment.client?.name || 'Cliente'}
                                                                        </div>
                                                                    </div>
                                                                    {/* Valor e horário à direita */}
                                                                    <div className="text-right flex-shrink-0">
                                                                        <div className="text-xs font-medium text-green-600">
                                                                            {formatCurrency(appointment.totalAmount)}
                                                                        </div>
                                                                        <div className="text-xs text-muted-foreground">
                                                                            {formatTimeRange(appointment.appointmentTime, appointment.durationMinutes || 60)}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                // Layout compacto para agendamentos curtos (< 30min)
                                                                <div className="flex items-center justify-between w-full">
                                                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                                                        <span className="text-sm font-medium truncate">
                                                                            {appointment.pet?.name || 'Pet'}
                                                                        </span>
                                                                        <span className="text-xs text-muted-foreground">
                                                                            {formatTimeRange(appointment.appointmentTime, appointment.durationMinutes || 60)}
                                                                        </span>
                                                                    </div>
                                                                    <div className="text-xs font-medium text-green-600 flex-shrink-0">
                                                                        {formatCurrency(appointment.totalAmount)}
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {/* Serviço embaixo apenas se houver espaço suficiente */}
                                                            {(appointment.durationMinutes || 60) >= 45 && (
                                                                <div className="text-xs truncate text-muted-foreground mt-1">
                                                                    {appointment.service?.name || 'Serviço'}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Mobile View - List layout */}
            <div className="block md:hidden">
                <div className="space-y-4">
                    {/* Day header */}
                    <div className="p-4 border border-border rounded-lg text-center bg-muted/30">
                        <div className={`font-medium text-base ${isToday(currentDate) ? 'text-primary' : 'text-card-foreground'}`}>
                            {format(currentDate, 'EEEE, dd/MM', { locale: ptBR })}
                        </div>
                    </div>

                    {/* Time slots */}
                    {timeSlots.map((time) => {
                        const timeAppointments = getAppointmentsForDateTime(currentDate, time);
                        const isAvailable = isTimeSlotAvailable(currentDate, time);

                        return (
                            <div key={time} className="border border-border rounded-lg overflow-hidden">
                                <div className="p-3 bg-muted/20 border-b border-border">
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium text-sm">{time}</span>
                                        {!isAvailable && (
                                            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                                                Fechado
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="p-3">
                                    {!isAvailable ? (
                                        <div className="text-center py-4 text-muted-foreground">
                                            <Lock size={24} className="mx-auto mb-2 text-muted-foreground/60" />
                                            <p className="text-sm">Horário não disponível</p>
                                        </div>
                                    ) : timeAppointments.length === 0 ? (
                                        <div className="text-center py-4 text-muted-foreground">
                                            <CalendarX2 size={24} className="mx-auto mb-2 text-muted-foreground/60" />
                                            <p className="text-sm">Horário livre</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {timeAppointments.map((appointment) => (
                                                <div
                                                    key={appointment.id}
                                                    onClick={() => handleAppointmentClick(appointment)}
                                                    className={`p-3 rounded-lg border cursor-pointer hover:shadow-md transition-shadow ${isBreakTime(appointment) ? getBreakTimeColor() : getStatusColor(appointment.status)}`}
                                                >
                                                    {isBreakTime(appointment) ? (
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <Clock size={18} className="text-orange-600" />
                                                                <div>
                                                                    <div className="font-medium text-sm">Horário de Pausa</div>
                                                                    <div className="text-xs text-muted-foreground">
                                                                        {formatTimeRange(appointment.appointmentTime, appointment.durationMinutes || 60)}
                                                                    </div>
                                                                    {appointment.notes && (
                                                                        <div className="text-xs mt-1">{appointment.notes}</div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteBreakTime(appointment.id);
                                                                }}
                                                                className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-950/20 rounded"
                                                                title="Remover horário de pausa"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-2">
                                                            <div className="flex items-center justify-between">
                                                                <div className="font-medium text-sm">
                                                                    {appointment.pet?.name || 'Pet'}
                                                                </div>
                                                                <div className="text-sm font-medium text-green-600">
                                                                    {formatCurrency(appointment.totalAmount)}
                                                                </div>
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {appointment.service?.name || 'Serviço'}
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {appointment.client?.name || 'Cliente'}
                                                            </div>
                                                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                                                <span>
                                                                    {formatTimeRange(appointment.appointmentTime, appointment.durationMinutes || 60)}
                                                                </span>
                                                                <Badge className={getStatusColor(appointment.status)}>
                                                                    {getStatusDisplayName(appointment.status)}
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    const renderWeekView = () => (
        <div className="overflow-visible">
            {/* Legend - mobile friendly */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs mb-4 p-2 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-background border border-border rounded"></div>
                    <span className="text-muted-foreground">Disponível</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-gray-100 dark:bg-gray-800 border border-border rounded opacity-60"></div>
                    <span className="text-muted-foreground">Fechado</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-orange-100 border-orange-300 rounded"></div>
                    <span className="text-muted-foreground">Pausa</span>
                </div>
            </div>

            {/* Mobile Week View - Stacked Days */}
            <div className="block sm:hidden space-y-4">
                {displayDates.map((date) => {
                    const dayOfWeek = mapDayOfWeekToDayOfWeek(date.getDay());
                    const operatingHour = business?.operatingHours?.find((oh: BusinessOperatingHour) => oh.dayOfWeek === dayOfWeek);
                    const isDayClosed = !operatingHour || !operatingHour.isOpen;
                    const dayAppointments = getAppointmentsForDate(date);

                    return (
                        <div key={date.toString()} className="border border-border rounded-lg overflow-hidden">
                            {/* Day Header */}
                            <div className={`p-3 border-b border-border ${isToday(date) ? 'bg-primary/10' : 'bg-muted/30'}`}>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className={`font-semibold text-sm ${isToday(date) ? 'text-primary' : isDayClosed ? 'text-gray-400 dark:text-gray-600' : 'text-card-foreground'}`}>
                                            {format(date, 'EEEE', { locale: ptBR })}
                                        </div>
                                        <div className={`text-xs ${isToday(date) ? 'text-primary' : isDayClosed ? 'text-gray-400 dark:text-gray-600' : 'text-muted-foreground'}`}>
                                            {format(date, 'dd/MM', { locale: ptBR })}
                                        </div>
                                    </div>
                                    {isDayClosed && (
                                        <div className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                                            Fechado
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Day Content */}
                            <div className="p-3">
                                {isDayClosed ? (
                                    <div className="text-center py-8 text-gray-500">
                                        <Lock size={32} className="mx-auto mb-2 text-gray-500/60" />
                                        <p className="text-sm">Estabelecimento fechado</p>
                                    </div>
                                ) : dayAppointments.length === 0 ? (
                                    <div className="text-center py-8 text-muted-foreground">
                                        <CalendarX2 size={32} className="mx-auto mb-2 text-muted-foreground/60" />
                                        <p className="text-sm">Nenhum agendamento</p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {dayAppointments
                                            .sort((a, b) => a.appointmentTime.localeCompare(b.appointmentTime))
                                            .map((appointment) => (
                                                <div
                                                    key={appointment.id}
                                                    onClick={() => handleAppointmentClick(appointment)}
                                                    className={`p-3 rounded-lg border cursor-pointer hover:shadow-md transition-shadow ${isBreakTime(appointment) ? getBreakTimeColor() : getStatusColor(appointment.status)}`}
                                                >
                                                    {isBreakTime(appointment) ? (
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <Clock size={18} className="text-orange-600" />
                                                                <div>
                                                                    <div className="font-medium text-sm">Horário de Pausa</div>
                                                                    <div className="text-xs text-muted-foreground">
                                                                        {formatTimeRange(appointment.appointmentTime, appointment.durationMinutes || 60)}
                                                                    </div>
                                                                    {appointment.notes && (
                                                                        <div className="text-xs mt-1">{appointment.notes}</div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteBreakTime(appointment.id);
                                                                }}
                                                                className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-950/20 rounded"
                                                                title="Remover horário de pausa"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div>
                                                            <div className="flex items-start justify-between mb-2">
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="font-medium text-sm truncate">
                                                                        {appointment.pet?.name || 'Pet'}
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground truncate">
                                                                        {appointment.service?.name || 'Serviço'}
                                                                    </div>
                                                                </div>
                                                                <div className="text-right ml-2">
                                                                    <div className="font-medium text-sm">
                                                                        {formatCurrency(appointment.totalAmount)}
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground">
                                                                        {formatTimeRange(appointment.appointmentTime, appointment.durationMinutes || 60)}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center justify-between text-xs">
                                                                <span className="text-muted-foreground">
                                                                    {appointment.client?.name || 'Cliente'}
                                                                </span>
                                                                <span className="text-muted-foreground">
                                                                    {appointment.durationMinutes || 60}min
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Desktop Week View - Grid Layout */}
            <div className="hidden sm:block">
                <div className="grid grid-cols-8 gap-0 min-w-[800px]">
                    {/* Time column header */}
                    <div className="p-2 sm:p-4 border-b border-border"></div>

                    {/* Day headers */}
                    {displayDates.map((date) => {
                        const dayOfWeek = mapDayOfWeekToDayOfWeek(date.getDay());
                        const operatingHour = business?.operatingHours?.find((oh: BusinessOperatingHour) => oh.dayOfWeek === dayOfWeek);
                        const isDayClosed = !operatingHour || !operatingHour.isOpen;

                        return (
                            <div key={date.toString()} className="p-2 sm:p-4 border-b border-border text-center">
                                <div className={`font-medium text-xs sm:text-sm ${isToday(date) ? 'text-primary' : isDayClosed ? 'text-gray-400 dark:text-gray-600' : 'text-card-foreground'}`}>
                                    {format(date, 'E', { locale: ptBR })}
                                    {isDayClosed && <span className="ml-1 text-xs">(Fechado)</span>}
                                </div>
                                <div className={`text-xs sm:text-sm ${isToday(date) ? 'text-primary font-medium' : isDayClosed ? 'text-gray-400 dark:text-gray-600' : 'text-muted-foreground'}`}>
                                    {format(date, 'd')}
                                </div>
                            </div>
                        );
                    })}

                    {/* Time slots */}
                    {timeSlots.map((time, index) => (
                        <React.Fragment key={time}>
                            {/* Time label - aligned with top of slot */}
                            <div className="relative p-2 sm:p-4 border-r border-b border-border text-xs sm:text-sm text-muted-foreground font-medium">
                                <div className="absolute -top-2 left-2 sm:left-4 bg-background px-1">
                                    {time}
                                </div>
                                {/* Add closing time after the last slot */}
                                {index === timeSlots.length - 1 && (
                                    <div className="absolute -bottom-2 left-2 sm:left-4 bg-background px-1 text-xs">
                                        {addOneHour(time)}
                                    </div>
                                )}
                            </div>

                            {/* Day cells */}
                            {displayDates.map((date) => {
                                const dayAppointments = getAppointmentsForDateTime(date, time);

                                return (
                                    <div key={`${time}-${date.toString()}`} className={`${getTimeSlotClasses(date, time)} min-h-[50px] sm:min-h-[80px]`}>
                                        {renderUnavailableSlot(date, time)}
                                        {dayAppointments.map((appointment) => {
                                            const appointmentHeight = getAppointmentHeight(appointment.durationMinutes || 60);
                                            const appointmentPosition = getAppointmentPosition(appointment.appointmentTime);

                                            return (
                                                <div
                                                    key={appointment.id}
                                                    onClick={() => handleAppointmentClick(appointment)}
                                                    className={`absolute rounded-lg border cursor-pointer hover:shadow-md transition-shadow group ${isBreakTime(appointment) ? getBreakTimeColor() : getStatusColor(appointment.status)}`}
                                                    style={{
                                                        top: appointmentPosition,
                                                        height: appointmentHeight,
                                                        left: '1px',
                                                        right: '1px',
                                                        minHeight: '24px',
                                                        zIndex: 20
                                                    }}
                                                    title={isBreakTime(appointment)
                                                        ? appointment.notes || 'Horário de pausa'
                                                        : `${appointment.pet?.name} - ${appointment.service?.name} - ${appointment.client?.name} (${appointment.durationMinutes || 60}min)`
                                                    }
                                                >
                                                    {isBreakTime(appointment) ? (
                                                        <div className="p-0.5 sm:p-1 pr-4 h-full flex flex-col justify-center">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteBreakTime(appointment.id);
                                                                }}
                                                                className="absolute top-0.5 right-0.5 w-4 h-4 text-red-500 rounded-full flex items-center justify-center opacity-70 group-hover:opacity-100 transition-opacity hover:bg-red-600 hover:text-white shadow-sm"
                                                                title="Remover horário de pausa"
                                                            >
                                                                <X size={8} />
                                                            </button>
                                                            <div className="flex items-center justify-center text-xs font-medium truncate">
                                                                <Clock size={10} />
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="p-0.5 sm:p-1 h-full flex flex-col justify-center">
                                                            <div className="text-xs font-medium truncate">
                                                                {appointment.pet?.name || 'Pet'}
                                                            </div>
                                                            {appointment.durationMinutes >= 45 && (
                                                                <div className="text-xs truncate">{appointment.client?.name || 'Cliente'}</div>
                                                            )}
                                                            <div className="text-xs text-gray-600 dark:text-gray-400">
                                                                {formatTimeRange(appointment.appointmentTime, appointment.durationMinutes || 60)}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </React.Fragment>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderMonthView = () => {
        // Create a grid of weeks for the month
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(currentDate);
        const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
        const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
        const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

        return (
            <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
                {/* Day headers */}
                {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((day) => (
                    <div key={day} className="p-2 sm:p-3 text-center font-medium text-muted-foreground border-b border-border text-xs sm:text-sm">
                        {day}
                    </div>
                ))}

                {/* Calendar days */}
                {calendarDays.map((date) => {
                    const dayAppointments = getAppointmentsForDate(date);
                    const isCurrentMonth = isSameMonth(date, currentDate);
                    const isCurrentDay = isToday(date);

                    return (
                        <div
                            key={date.toString()}
                            onClick={() => handleDayClick(date)}
                            className={`min-h-[80px] sm:min-h-[120px] p-1 sm:p-2 border border-border/50 cursor-pointer hover:bg-muted/50 transition-colors ${isCurrentMonth ? 'bg-background' : 'bg-muted/30'
                                } ${isCurrentDay ? 'ring-1 sm:ring-2 ring-primary' : ''}`}
                            title={`Clique para ver os agendamentos de ${format(date, 'dd/MM/yyyy', { locale: ptBR })}`}
                        >
                            <div className={`text-xs sm:text-sm font-medium mb-1 sm:mb-2 ${isCurrentDay ? 'text-primary' :
                                isCurrentMonth ? 'text-foreground' : 'text-muted-foreground'
                                }`}>
                                {format(date, 'd')}
                            </div>

                            <div className="space-y-0.5 sm:space-y-1">
                                {dayAppointments.slice(0, 2).map((appointment) => (
                                    <div
                                        key={appointment.id}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleAppointmentClick(appointment);
                                        }}
                                        className={`text-xs p-0.5 sm:p-1 rounded truncate cursor-pointer hover:opacity-80 transition-opacity ${isBreakTime(appointment) ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'
                                            }`}
                                        title={isBreakTime(appointment)
                                            ? appointment.notes || 'Horário de pausa'
                                            : `${appointment.pet?.name} - ${appointment.service?.name}`
                                        }
                                    >
                                        {isBreakTime(appointment) ? (
                                            <div className="flex items-center gap-1 text-xs font-medium truncate">
                                                <Clock size={12} />
                                                <span>Pausa</span>
                                            </div>
                                        ) : (
                                            <span className="block sm:hidden">
                                                {formatTimeRange(appointment.appointmentTime, appointment.durationMinutes || 60)}
                                            </span>
                                        )}
                                        <span className="hidden sm:block">
                                            {isBreakTime(appointment) ? (
                                                <div className="flex items-center gap-1">
                                                    <Clock size={10} />
                                                    <span>Pausa</span>
                                                </div>
                                            ) : (
                                                `${formatTimeRange(appointment.appointmentTime, appointment.durationMinutes || 60)} ${appointment.pet?.name}`
                                            )}
                                        </span>
                                    </div>
                                ))}
                                {dayAppointments.length > 2 && (
                                    <div className="text-xs text-muted-foreground">
                                        +{dayAppointments.length - 2} mais
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Carregando agendamentos...</p>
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
                        Agenda
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                        Gerencie seus agendamentos e horários
                    </p>
                </div>
                <button
                    onClick={() => setIsBreakTimeModalOpen(true)}
                    className="btn-mobile bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2 w-full sm:w-auto"
                >
                    <Plus size={16} />
                    <span className="text-sm">Criar Intervalo</span>
                </button>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
                {/* View Toggle */}
                <div className="flex bg-muted rounded-lg p-1 w-full sm:w-auto">
                    {(['day', 'week', 'month'] as ViewType[]).map((view) => (
                        <button
                            key={view}
                            onClick={() => setCurrentView(view)}
                            className={`flex-1 sm:flex-none px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${currentView === view
                                ? 'bg-background text-foreground shadow-sm'
                                : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            {view === 'day' ? 'Dia' : view === 'week' ? 'Semana' : 'Mês'}
                        </button>
                    ))}
                </div>

                {/* Navigation */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={goToPrevious}
                        className="p-2 hover:bg-muted rounded-lg transition-colors"
                        aria-label="Período anterior"
                    >
                        <ChevronLeft size={16} />
                    </button>

                    <div className="flex-1 sm:flex-none text-center">
                        <h2 className="text-base sm:text-lg font-semibold text-foreground min-w-[200px]">
                            {getPeriodTitle()}
                        </h2>
                        {/* <p className="text-xs sm:text-sm text-muted-foreground">
                            {getNavigationText()}
                        </p> */}
                    </div>

                    <button
                        onClick={goToNext}
                        className="p-2 hover:bg-muted rounded-lg transition-colors"
                        aria-label="Próximo período"
                    >
                        <ChevronRight size={16} />
                    </button>

                    <button
                        onClick={goToToday}
                        className="ml-2 px-3 py-2 text-xs sm:text-sm font-medium bg-muted hover:bg-muted/80 rounded-lg transition-colors"
                    >
                        Hoje
                    </button>
                </div>
            </div>

            {/* Calendar Content */}
            <div className="card-mobile overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center min-h-[300px] sm:min-h-[400px]">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-muted-foreground text-sm sm:text-base">Carregando agenda...</p>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-visible">
                        {renderCalendarView()}
                    </div>
                )}
            </div>

            {/* Summary and Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Period Summary */}
                <div className="bg-card rounded-xl shadow-sm border border-border p-6">
                    <h3 className="text-lg font-semibold text-card-foreground mb-4">{getPeriodTitle()}</h3>
                    {currentStats.total === 0 ? (
                        <div className="text-center py-8">
                            <CalendarX2 size={48} className="mx-auto text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">Nenhum agendamento para este período</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Total de Agendamentos</span>
                                <span className="font-semibold text-card-foreground">{currentStats.total}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Confirmados</span>
                                <span className="font-semibold text-green-600">{currentStats.confirmed}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Pendentes</span>
                                <span className="font-semibold text-yellow-600">{currentStats.pending}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Receita Esperada</span>
                                <span className="font-semibold text-card-foreground">{formatCurrency(currentStats.revenue)}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="bg-card rounded-xl shadow-sm border border-border p-6">
                    <h3 className="text-lg font-semibold text-card-foreground mb-4">Ações Rápidas</h3>
                    <div className="space-y-3">
                        <button
                            onClick={() => setIsBreakTimeModalOpen(true)}
                            className="w-full text-left p-3 bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition-colors"
                        >
                            <div className="flex items-center space-x-3">
                                <Clock size={20} />
                                <span className="font-medium">Definir Horário de Pausa</span>
                            </div>
                        </button>
                        <button className="w-full text-left p-3 bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition-colors">
                            <div className="flex items-center space-x-3">
                                <Filter size={20} />
                                <span className="font-medium">Filtrar Agendamentos</span>
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* Appointment Details Modal */}
            <Dialog open={isAppointmentModalOpen} onOpenChange={setIsAppointmentModalOpen}>
                <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Calendar className="w-5 h-5" />
                            Detalhes do Agendamento
                        </DialogTitle>
                        <DialogDescription>
                            Visualize e gerencie os detalhes deste agendamento
                        </DialogDescription>
                    </DialogHeader>

                    {selectedAppointment && (
                        <div className="space-y-6">
                            {/* Status Badge */}
                            <div className="flex items-center gap-2">
                                <Badge className={getStatusColor(selectedAppointment.status)}>
                                    {getStatusDisplayName(selectedAppointment.status)}
                                </Badge>
                                {selectedAppointment.requiresTransport && (
                                    <Badge variant="outline" className="text-blue-600 border-blue-200">
                                        Com Transporte
                                    </Badge>
                                )}
                            </div>

                            {/* Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Cliente</p>
                                            <p className="font-medium">{selectedAppointment.client?.name || 'N/A'}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Pet</p>
                                            <p className="font-medium">{selectedAppointment.pet?.name || 'N/A'}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Serviço</p>
                                            <p className="font-medium">{selectedAppointment.service?.name || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Data</p>
                                            <p className="font-medium">
                                                {format(new Date(selectedAppointment.appointmentDate + 'T00:00:00'), 'dd/MM/yyyy', { locale: ptBR })}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Horário</p>
                                            <p className="font-medium">
                                                {formatTimeRange(selectedAppointment.appointmentTime, selectedAppointment.durationMinutes || 60)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <DollarSign className="w-4 h-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Valor</p>
                                            <p className="font-medium">{formatCurrency(selectedAppointment.totalAmount)}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Info */}
                            {selectedAppointment.client && (
                                <div className="border-t pt-4">
                                    <h4 className="font-medium mb-3">Informações de Contato</h4>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <Phone className="w-4 h-4 text-muted-foreground" />
                                            <span className="text-sm">{selectedAppointment.client.email}</span>
                                        </div>
                                        {selectedAppointment.client.addresses && selectedAppointment.client.addresses.length > 0 && (
                                            <div className="flex items-start gap-2">
                                                <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                                                <div className="text-sm">
                                                    {selectedAppointment.client.addresses.find(addr => addr.isPrimary) || selectedAppointment.client.addresses[0] ? (
                                                        <div>
                                                            {(() => {
                                                                const address = selectedAppointment.client.addresses.find(addr => addr.isPrimary) || selectedAppointment.client.addresses[0];
                                                                return `${address.street}, ${address.number}${address.complement ? ` - ${address.complement}` : ''}, ${address.neighborhood}, ${address.city} - ${address.state}`;
                                                            })()}
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted-foreground">Endereço não disponível</span>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Notes */}
                            {selectedAppointment.notes && (
                                <div className="border-t pt-4">
                                    <h4 className="font-medium mb-2">Observações</h4>
                                    <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                                        {selectedAppointment.notes}
                                    </p>
                                </div>
                            )}

                            {/* Status Management */}
                            {!selectedAppointment.requiresTransport && (
                                <div className="border-t pt-4">
                                    <h4 className="font-medium mb-3">Gerenciar Status</h4>

                                    {/* Primary Actions */}
                                    <div className="space-y-2 mb-4">
                                        {getAvailableStatusTransitions(selectedAppointment.status, selectedAppointment.requiresTransport || false).primary.map((transition) => {
                                            const Icon = transition.icon;
                                            return (
                                                <Button
                                                    key={transition.status}
                                                    onClick={() => handleUpdateAppointmentStatus(transition.status as AppointmentStatus)}
                                                    disabled={isUpdatingStatus}
                                                    className={`w-full justify-start ${transition.color}`}
                                                >
                                                    <Icon size={16} className="mr-2" />
                                                    {transition.label}
                                                </Button>
                                            );
                                        })}
                                    </div>

                                    {/* Secondary Actions */}
                                    {getAvailableStatusTransitions(selectedAppointment.status, selectedAppointment.requiresTransport || false).secondary.length > 0 && (
                                        <div className="space-y-2">
                                            <div className="text-sm text-muted-foreground mb-2">Outras ações:</div>
                                            {getAvailableStatusTransitions(selectedAppointment.status, selectedAppointment.requiresTransport || false).secondary.map((transition) => {
                                                const Icon = transition.icon;
                                                return (
                                                    <Button
                                                        key={transition.status}
                                                        onClick={() => handleUpdateAppointmentStatus(transition.status as AppointmentStatus)}
                                                        disabled={isUpdatingStatus}
                                                        variant="outline"
                                                        className={`w-full justify-start ${transition.color}`}
                                                    >
                                                        <Icon size={16} className="mr-2" />
                                                        {transition.label}
                                                    </Button>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {selectedAppointment.requiresTransport && (
                                        <p className="text-sm text-muted-foreground mt-2">
                                            Este agendamento possui transporte. O status é gerenciado automaticamente pelo sistema de entrega.
                                        </p>
                                    )}

                                    {(() => {
                                        const transitions = getAvailableStatusTransitions(selectedAppointment.status, selectedAppointment.requiresTransport || false);
                                        return transitions.primary.length === 0 && transitions.secondary.length === 0 && !selectedAppointment.requiresTransport;
                                    })() && (
                                            <p className="text-sm text-muted-foreground">
                                                Nenhuma ação disponível para o status atual.
                                            </p>
                                        )}
                                </div>
                            )}

                            {selectedAppointment.requiresTransport && (
                                <div className="border-t pt-4">
                                    <h4 className="font-medium mb-2">Transporte</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Este agendamento possui transporte. O status é gerenciado automaticamente pelo sistema de entrega.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    <DialogFooter>
                        {/* Removed Close button as requested */}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Modal */}
            {isDeleteConfirmModalOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-in fade-in duration-200"
                    onClick={handleCancelDeleteBreakTime}
                >
                    <div
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md mx-4 animate-in zoom-in duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6">
                            <div className="flex items-center justify-center mb-4">
                                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                                    <X size={24} className="text-red-600 dark:text-red-400" />
                                </div>
                            </div>

                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white text-center mb-2">
                                Remover horário de pausa
                            </h3>

                            <p className="text-gray-600 dark:text-gray-300 text-center mb-6">
                                Tem certeza que deseja remover este horário de pausa?
                            </p>

                            <div className="flex space-x-3">
                                <button
                                    type="button"
                                    onClick={handleCancelDeleteBreakTime}
                                    className="flex-1 py-2 px-4 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmDeleteBreakTime}
                                    className="flex-1 py-2 px-4 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
                                >
                                    Remover
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {isBreakTimeModalOpen && (
                <BreakTimeModal
                    isOpen={isBreakTimeModalOpen}
                    onClose={() => setIsBreakTimeModalOpen(false)}
                    onSubmit={handleCreateBreakTime}
                />
            )}
        </div>
    );
};

export default Agenda;