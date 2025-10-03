import React, { useState, useEffect } from 'react';
import { TrendingUp, Users, Calendar, DollarSign, PawPrint, Percent } from 'lucide-react';
import StatCard from '../components/StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import apiClient from '@/lib/api';
import type { DashboardStats, Appointment } from '@/types/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'react-hot-toast';

const Dashboard = () => {
    const { business } = useAuth();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setIsLoading(true);
                const [dashboardStats, upcoming] = await Promise.all([
                    apiClient.getDashboardStats(),
                    apiClient.getUpcomingAppointments(3)
                ]);

                setStats(dashboardStats);
                setUpcomingAppointments(upcoming);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
                toast.error('Erro ao carregar dados do dashboard');
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('pt-BR', {
            weekday: 'short',
            day: '2-digit',
            month: '2-digit'
        });
    };

    const notices: { title: string; message: string }[] = [
        {
            title: "Sistema Atualizado",
            message: "Dashboard conectado com dados reais",
        },
        {
            title: "Nova notificacao",
            message: "bla bla bla",
        },
    ];

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Carregando dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">
                        Bem-vindo, {business?.ownerName?.split(' ')[0] || 'Usuário'}!
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                        {business?.name || 'Seu negócio'} - Dashboard
                    </p>
                </div>
                <div className="text-left sm:text-right">
                    <p className="text-xs sm:text-sm text-muted-foreground">Hoje</p>
                    <p className="text-lg sm:text-xl font-semibold text-foreground">
                        {new Date().toLocaleDateString('pt-BR')}
                    </p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                <StatCard
                    title="Hoje"
                    value={stats?.todayAppointments?.toString() || '0'}
                    change={stats?.todayAppointments && stats.todayAppointments > 0
                        ? `${stats.todayAppointments} agendamento${stats.todayAppointments > 1 ? 's' : ''}`
                        : 'Nenhum agendamento'
                    }
                    changeType={stats?.todayAppointments && stats.todayAppointments > 0 ? "positive" : "neutral"}
                    icon={Calendar}
                    iconColor="text-blue-500"
                />
                <StatCard
                    title="Receita"
                    value={formatCurrency(stats?.monthlyRevenue || 0)}
                    change={`${stats?.monthlyRevenue ? 'Este mês' : 'Sem faturamento'}`}
                    changeType={stats?.monthlyRevenue && stats.monthlyRevenue > 0 ? "positive" : "neutral"}
                    icon={DollarSign}
                    iconColor="text-green-500"
                />
                <StatCard
                    title='Pets'
                    value={stats?.monthlyPetsServed.toString() || '0'}
                    change={`${stats?.monthlyPetsServed || 0} atendidos`}
                    changeType={stats?.monthlyPetsServed && stats.monthlyPetsServed > 0 ? "positive" : "neutral"}
                    icon={PawPrint}
                    iconColor="text-purple-500"
                />
                <StatCard
                    title='Ocupação'
                    value={`${stats?.weeklyOccupancyRate || 0}%`}
                    change={`Esta semana`}
                    changeType={stats?.weeklyOccupancyRate && stats.weeklyOccupancyRate > 50 ? "positive" : stats?.weeklyOccupancyRate && stats.weeklyOccupancyRate > 25 ? "neutral" : "negative"}
                    icon={Percent}
                    iconColor="text-yellow-500"
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Weekly Bookings Chart */}
                <div className="card-mobile">
                    <h3 className="text-base sm:text-lg font-semibold text-card-foreground mb-4">
                        Agendamentos Semanais
                    </h3>
                    {stats?.weeklyBookings && stats.weeklyBookings.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={stats.weeklyBookings}>
                                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                                <XAxis
                                    dataKey="week"
                                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                                />
                                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                                <Tooltip
                                    formatter={(value) => [value, 'Agendamentos']}
                                    contentStyle={{
                                        backgroundColor: 'hsl(var(--background))',
                                        border: '1px solid hsl(var(--border))',
                                        borderRadius: '8px',
                                        fontSize: '14px'
                                    }}
                                />
                                <Bar dataKey="bookings" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                            <p className="text-sm">Nenhum dado disponível</p>
                        </div>
                    )}
                </div>

                {/* Revenue by Service */}
                <div className="card-mobile">
                    <h3 className="text-base sm:text-lg font-semibold text-card-foreground mb-4">
                        Receita por Serviço
                    </h3>
                    {stats?.revenueByService && stats.revenueByService.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={stats.revenueByService}>
                                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                                <XAxis
                                    dataKey="service"
                                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                                    angle={-45}
                                    textAnchor="end"
                                    height={60}
                                />
                                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                                <Tooltip
                                    formatter={(value) => [formatCurrency(Number(value)), 'Receita']}
                                    contentStyle={{
                                        backgroundColor: 'hsl(var(--background))',
                                        border: '1px solid hsl(var(--border))',
                                        borderRadius: '8px',
                                        fontSize: '14px'
                                    }}
                                />
                                <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                            <p className="text-sm">Nenhum dado disponível</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Upcoming Appointments & Notices */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                {/* Upcoming Appointments */}
                <div className="lg:col-span-2 card-mobile">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-base sm:text-lg font-semibold text-card-foreground">
                            Próximos Agendamentos
                        </h3>
                        <button className="text-primary hover:text-primary/80 text-xs sm:text-sm font-medium">
                            Ver todos
                        </button>
                    </div>
                    {upcomingAppointments.length > 0 ? (
                        <div className="space-y-3">
                            {upcomingAppointments.map((appointment) => (
                                <div key={appointment.id} className="flex items-center justify-between p-3 sm:p-4 bg-muted/30 rounded-lg">
                                    <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                                                <Calendar size={20} className="text-primary" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-medium text-card-foreground">
                                                {appointment.pet?.name} ({appointment.pet?.type})
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {appointment.service?.name || 'Serviço'} • {appointment.client?.name || 'Cliente'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-card-foreground">
                                            {appointment.appointmentTime.slice(0, 5)}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(appointment.appointmentDate)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <Calendar size={48} className="mx-auto text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">Nenhum agendamento próximo</p>
                        </div>
                    )}
                </div>

                {/* Notices */}
                <div className="bg-card rounded-xl shadow-sm border border-border p-6">
                    <h3 className="text-lg font-semibold text-card-foreground mb-4">
                        Avisos
                    </h3>
                    <div className="space-y-4">
                        {
                            notices?.map(notice => (
                                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg dark:bg-blue-950/20 dark:border-blue-800">
                                    <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
                                        {notice.title}
                                    </p>
                                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                        {notice.message}
                                    </p>
                                </div>
                            ))
                        }
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
