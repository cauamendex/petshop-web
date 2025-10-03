import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Calendar, Download, CreditCard, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import apiClient from '@/lib/api';
import { toast } from 'react-hot-toast';
import type { FinancialOverview, MonthlyEarningsTrend, CategoryEarnings } from '@/types/api';
import PeriodFilter, { calculateDateRange } from '@/components/PeriodFilter';
import type { PeriodType, PeriodOffset } from '@/components/PeriodFilter';

const Finances = () => {
    const [periodType, setPeriodType] = useState<PeriodType>('month');
    const [periodOffset, setPeriodOffset] = useState<PeriodOffset>(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [isDarkMode, setIsDarkMode] = useState(false);

    // State for API data
    const [financialOverview, setFinancialOverview] = useState<FinancialOverview | null>(null);
    const [monthlyEarnings, setMonthlyEarnings] = useState<MonthlyEarningsTrend[]>([]);
    const [categoryEarnings, setCategoryEarnings] = useState<CategoryEarnings[]>([]);
    const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
    const [paymentPagination, setPaymentPagination] = useState<any>(null);
    const [availableBalance, setAvailableBalance] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check initial theme
        const checkTheme = () => {
            const isDark = document.documentElement.classList.contains('dark');
            setIsDarkMode(isDark);
        };

        checkTheme();

        // Watch for theme changes
        const observer = new MutationObserver(checkTheme);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        });

        return () => observer.disconnect();
    }, []);

    // Load data on component mount and when period changes
    useEffect(() => {
        loadFinancialData();
    }, [periodType, periodOffset, currentPage]);

    // Reset page when period changes
    useEffect(() => {
        setCurrentPage(1);
    }, [periodType, periodOffset]);

    const loadFinancialData = async () => {
        try {
            setIsLoading(true);

            // Calculate date range from period filter
            const { startDate, endDate } = calculateDateRange(periodType, periodOffset);
            const startDateStr = startDate.toISOString().split('T')[0];
            const endDateStr = endDate.toISOString().split('T')[0];

            // Load all financial data in parallel
            const [overview, earnings, categories, historyResponse, balance] = await Promise.all([
                apiClient.getFinancialOverview(startDateStr, endDateStr),
                apiClient.getMonthlyEarningsTrend(12),
                apiClient.getCategoryEarnings(startDateStr, endDateStr),
                apiClient.getPayoutHistory(startDateStr, endDateStr, currentPage, 10),
                apiClient.getAvailableBalance()
            ]);

            setFinancialOverview(overview);
            setMonthlyEarnings(earnings);
            setCategoryEarnings(categories);
            setPaymentHistory(historyResponse.data || []);
            setPaymentPagination(historyResponse.pagination || null);
            setAvailableBalance(balance);
        } catch (error) {
            console.error('Error loading financial data:', error);
            toast.error('Erro ao carregar dados financeiros');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePeriodChange = (newPeriodType: PeriodType, newPeriodOffset: PeriodOffset) => {
        setPeriodType(newPeriodType);
        setPeriodOffset(newPeriodOffset);
    };

    // Theme-aware colors for charts
    const chartColors = {
        grid: isDarkMode ? '#374151' : '#E5E7EB',
        text: isDarkMode ? '#D1D5DB' : '#374151',
        tooltip: {
            background: isDarkMode ? '#1F2937' : '#FFFFFF',
            border: isDarkMode ? '#374151' : '#E5E7EB',
            text: isDarkMode ? '#D1D5DB' : '#374151'
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'paid':
                return 'bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-300';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-300';
            case 'processing':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-300';
            case 'failed':
                return 'bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-300';
            default:
                return 'bg-muted text-muted-foreground';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'paid':
                return 'Pago';
            case 'pending':
                return 'Pendente';
            case 'processing':
                return 'Processando';
            case 'failed':
                return 'Falhou';
            default:
                return status;
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(amount);
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2">
                        <DollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                        Financeiro
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                        Controle suas receitas e pagamentos
                    </p>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4">
                    <PeriodFilter periodType={periodType} periodOffset={periodOffset} onPeriodChange={handlePeriodChange} />
                </div>
            </div>

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                <div className="card-mobile">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-muted-foreground">Receita Bruta</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground truncate">
                                {isLoading ? (
                                    <div className="animate-pulse bg-muted rounded h-8 w-24"></div>
                                ) : (
                                    formatCurrency(financialOverview?.grossRevenue || 0)
                                )}
                            </p>
                            <p className="text-xs sm:text-sm text-green-600 mt-1">
                                {isLoading ? (
                                    <div className="animate-pulse bg-muted rounded h-4 w-16"></div>
                                ) : (
                                    `${financialOverview?.growthPercentage ? `${financialOverview.growthPercentage > 0 ? '+' : ''}${financialOverview.growthPercentage}%` : '+0%'} do período anterior`
                                )}
                            </p>
                        </div>
                        <div className="p-2 sm:p-3 rounded-lg bg-green-50 text-green-500 dark:bg-green-950/20 dark:text-green-400 flex-shrink-0">
                            <TrendingUp size={16} className="sm:hidden" />
                            <TrendingUp size={20} className="hidden sm:block lg:hidden" />
                            <TrendingUp size={24} className="hidden lg:block" />
                        </div>
                    </div>
                </div>

                <div className="card-mobile">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-muted-foreground">Taxas da Plataforma</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground truncate">
                                {isLoading ? (
                                    <div className="animate-pulse bg-muted rounded h-8 w-24"></div>
                                ) : (
                                    formatCurrency(financialOverview?.platformFees || 0)
                                )}
                            </p>
                            <p className="text-xs sm:text-sm text-muted-foreground mt-1">10% de comissão</p>
                        </div>
                        <div className="p-2 sm:p-3 rounded-lg bg-orange-50 text-orange-500 dark:bg-orange-950/20 dark:text-orange-400 flex-shrink-0">
                            <CreditCard size={16} className="sm:hidden" />
                            <CreditCard size={20} className="hidden sm:block lg:hidden" />
                            <CreditCard size={24} className="hidden lg:block" />
                        </div>
                    </div>
                </div>

                <div className="card-mobile">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-muted-foreground">Receita Líquida</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground truncate">
                                {isLoading ? (
                                    <div className="animate-pulse bg-muted rounded h-8 w-24"></div>
                                ) : (
                                    formatCurrency(financialOverview?.netRevenue || 0)
                                )}
                            </p>
                            <p className="text-xs sm:text-sm text-blue-600 mt-1">Após taxas</p>
                        </div>
                        <div className="p-2 sm:p-3 rounded-lg bg-blue-50 text-blue-500 dark:bg-blue-950/20 dark:text-blue-400 flex-shrink-0">
                            <DollarSign size={16} className="sm:hidden" />
                            <DollarSign size={20} className="hidden sm:block lg:hidden" />
                            <DollarSign size={24} className="hidden lg:block" />
                        </div>
                    </div>
                </div>

                <div className="card-mobile">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-muted-foreground">Saldo Disponível</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground truncate">
                                {isLoading ? (
                                    <div className="animate-pulse bg-muted rounded h-8 w-24"></div>
                                ) : (
                                    formatCurrency(availableBalance?.availableBalance || 0)
                                )}
                            </p>
                            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                                {isLoading ? (
                                    <div className="animate-pulse bg-muted rounded h-4 w-16"></div>
                                ) : (
                                    `${availableBalance?.paymentsCount || 0} pagamentos`
                                )}
                            </p>
                        </div>
                        <div className="p-2 sm:p-3 rounded-lg bg-purple-50 text-purple-500 dark:bg-purple-950/20 dark:text-purple-400 flex-shrink-0">
                            <Clock size={16} className="sm:hidden" />
                            <Clock size={20} className="hidden sm:block lg:hidden" />
                            <Clock size={24} className="hidden lg:block" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Monthly Earnings Trend */}
                <div className="card-mobile">
                    <h3 className="text-base sm:text-lg font-semibold text-card-foreground mb-4">
                        Tendência de Receitas Mensais
                    </h3>
                    {monthlyEarnings.length === 0 ? (
                        <div className="flex items-center justify-center h-[250px]">
                            <div className="text-center">
                                <TrendingUp size={48} className="mx-auto mb-4 text-muted-foreground opacity-50" />
                                <h4 className="text-sm font-medium text-foreground mb-2">Nenhum dado disponível</h4>
                                <p className="text-xs text-muted-foreground">
                                    Não há dados de receitas mensais para exibir
                                </p>
                            </div>
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={monthlyEarnings}>
                                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fill: chartColors.text, fontSize: 10 }}
                                    axisLine={{ stroke: chartColors.grid }}
                                    tickLine={{ stroke: chartColors.grid }}
                                />
                                <YAxis
                                    tick={{ fill: chartColors.text, fontSize: 10 }}
                                    axisLine={{ stroke: chartColors.grid }}
                                    tickLine={{ stroke: chartColors.grid }}
                                />
                                <Tooltip
                                    formatter={(value, name) => [formatCurrency(Number(value)), name]}
                                    contentStyle={{
                                        backgroundColor: chartColors.tooltip.background,
                                        border: `1px solid ${chartColors.tooltip.border}`,
                                        borderRadius: '8px',
                                        color: chartColors.tooltip.text,
                                        fontSize: '12px'
                                    }}
                                />
                                <Line type="monotone" dataKey="gross" stroke="#3B82F6" strokeWidth={2} name="Bruto" />
                                <Line type="monotone" dataKey="net" stroke="#10B981" strokeWidth={2} name="Líquido" />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Earnings by Category */}
                <div className="card-mobile">
                    <h3 className="text-base sm:text-lg font-semibold text-card-foreground mb-4">
                        Receitas por Categoria
                    </h3>
                    {categoryEarnings.length === 0 ? (
                        <div className="flex items-center justify-center h-[250px]">
                            <div className="text-center">
                                <DollarSign size={48} className="mx-auto mb-4 text-muted-foreground opacity-50" />
                                <h4 className="text-sm font-medium text-foreground mb-2">Nenhum dado disponível</h4>
                                <p className="text-xs text-muted-foreground">
                                    Não há receitas por categoria para o período selecionado
                                </p>
                            </div>
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={categoryEarnings}>
                                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                                <XAxis
                                    dataKey="category"
                                    tick={{ fill: chartColors.text, fontSize: 10 }}
                                    axisLine={{ stroke: chartColors.grid }}
                                    tickLine={{ stroke: chartColors.grid }}
                                    angle={-45}
                                    textAnchor="end"
                                    height={60}
                                />
                                <YAxis
                                    tick={{ fill: chartColors.text, fontSize: 10 }}
                                    axisLine={{ stroke: chartColors.grid }}
                                    tickLine={{ stroke: chartColors.grid }}
                                />
                                <Tooltip
                                    formatter={(value) => [formatCurrency(Number(value)), 'Receita']}
                                    contentStyle={{
                                        backgroundColor: chartColors.tooltip.background,
                                        border: `1px solid ${chartColors.tooltip.border}`,
                                        borderRadius: '8px',
                                        color: chartColors.tooltip.text,
                                        fontSize: '12px'
                                    }}
                                />
                                <Bar dataKey="earnings" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {/* Payment History */}
            <div className="card-mobile overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 sm:mb-6">
                    <div>
                        <h3 className="text-base sm:text-lg font-semibold text-card-foreground">
                            Histórico de Pagamentos
                        </h3>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                            Filtrado por: {(() => {
                                const { startDate, endDate } = calculateDateRange(periodType, periodOffset);
                                if (periodType === 'week') {
                                    return `${startDate.toLocaleDateString('pt-BR')} - ${endDate.toLocaleDateString('pt-BR')}`;
                                } else if (periodType === 'month') {
                                    return startDate.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' });
                                } else if (periodType === 'quarter') {
                                    const quarter = Math.floor(startDate.getMonth() / 3) + 1;
                                    return `${quarter}º Trimestre ${startDate.getFullYear()}`;
                                } else {
                                    return startDate.getFullYear().toString();
                                }
                            })()}
                        </p>
                    </div>
                    <Button variant="outline" size="sm" className="btn-mobile w-full sm:w-auto">
                        <Download size={16} />
                        <span className="text-sm">Exportar</span>
                    </Button>
                </div>

                {/* Mobile Cards View */}
                <div className="block sm:hidden space-y-3">
                    {paymentHistory.length === 0 ? (
                        <div className="text-center py-8">
                            <div className="text-muted-foreground mb-2">
                                <Calendar size={48} className="mx-auto mb-4 opacity-50" />
                                <p className="text-sm">Nenhum pagamento encontrado para este período</p>
                                <p className="text-xs mt-1">Tente selecionar um período diferente</p>
                            </div>
                        </div>
                    ) : (
                        paymentHistory.map((payment) => (
                            <div key={payment.id} className="border border-border rounded-lg p-4">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Calendar size={14} />
                                            <span className="text-sm font-medium">
                                                {new Date(payment.createdAt).toLocaleDateString('pt-BR')}
                                            </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {payment.user?.name || 'Cliente'}
                                        </p>
                                    </div>
                                    <Badge className={`${getStatusColor(payment.status)} text-xs`}>
                                        {getStatusLabel(payment.status)}
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <p className="text-muted-foreground text-xs">Valor</p>
                                        <p className="font-medium">{formatCurrency(payment.amount)}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground text-xs">Taxa (10%)</p>
                                        <p className="font-medium text-red-600">-{formatCurrency(payment.amount * 0.10)}</p>
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-muted-foreground text-xs">Valor Líquido</p>
                                        <p className="font-semibold text-green-600 text-base">
                                            {formatCurrency(payment.amount * 0.90)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Pagination Mobile */}
                {paymentPagination && paymentPagination.totalPages > 1 && paymentHistory.length > 0 && (
                    <div className="block sm:hidden mt-4 pt-4 border-t border-border">
                        <div className="text-xs text-muted-foreground text-center mb-3">
                            Página {paymentPagination.currentPage} de {paymentPagination.totalPages} ({paymentPagination.totalItems} resultados)
                        </div>

                        <div className="flex items-center justify-center space-x-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(currentPage - 1)}
                                disabled={!paymentPagination.hasPreviousPage || isLoading}
                                className="btn-mobile"
                            >
                                <ChevronLeft size={16} />
                            </Button>

                            <span className="text-sm font-medium px-3">
                                {paymentPagination.currentPage}
                            </span>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(currentPage + 1)}
                                disabled={!paymentPagination.hasNextPage || isLoading}
                                className="btn-mobile"
                            >
                                <ChevronRight size={16} />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Desktop Table View */}
                <div className="hidden sm:block overflow-x-auto">
                    {paymentHistory.length === 0 ? (
                        <div className="text-center py-12">
                            <Calendar size={64} className="mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h4 className="text-lg font-medium text-foreground mb-2">Nenhum pagamento encontrado</h4>
                            <p className="text-sm text-muted-foreground mb-4">
                                Não há pagamentos registrados para o período selecionado
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Tente selecionar um período diferente ou verifique se há agendamentos concluídos
                            </p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-sm">Data</TableHead>
                                    <TableHead className="text-sm">Cliente</TableHead>
                                    <TableHead className="text-sm">Valor</TableHead>
                                    <TableHead className="text-sm">Taxa</TableHead>
                                    <TableHead className="text-sm">Líquido</TableHead>
                                    <TableHead className="text-sm">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paymentHistory.map((payment) => (
                                    <TableRow key={payment.id}>
                                        <TableCell>
                                            <div className="flex items-center text-card-foreground text-sm">
                                                <Calendar size={14} className="mr-2" />
                                                {new Date(payment.createdAt).toLocaleDateString('pt-BR')}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            {payment.user?.name || 'Cliente'}
                                        </TableCell>
                                        <TableCell className="font-medium text-sm">
                                            {formatCurrency(payment.amount)}
                                        </TableCell>
                                        <TableCell className="text-red-600 dark:text-red-400 text-sm">
                                            -{formatCurrency(payment.amount * 0.10)}
                                        </TableCell>
                                        <TableCell className="font-medium text-green-600 dark:text-green-400 text-sm">
                                            {formatCurrency(payment.amount * 0.90)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={`${getStatusColor(payment.status)} text-xs`}>
                                                {getStatusLabel(payment.status)}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </div>

                {/* Pagination Desktop */}
                {paymentPagination && paymentPagination.totalPages > 1 && paymentHistory.length > 0 && (
                    <div className="hidden sm:flex flex-col items-center gap-4 mt-6 pt-4 border-t border-border">
                        <div className="flex items-center space-x-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(currentPage - 1)}
                                disabled={!paymentPagination.hasPreviousPage || isLoading}
                                className="btn-mobile"
                            >
                                <ChevronLeft size={16} />
                                <span className="hidden sm:inline ml-1">Anterior</span>
                            </Button>

                            <div className="flex items-center space-x-1">
                                {/* Páginas próximas */}
                                {Array.from({ length: Math.min(5, paymentPagination.totalPages) }, (_, i) => {
                                    let pageNum;
                                    if (paymentPagination.totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (paymentPagination.currentPage <= 3) {
                                        pageNum = i + 1;
                                    } else if (paymentPagination.currentPage >= paymentPagination.totalPages - 2) {
                                        pageNum = paymentPagination.totalPages - 4 + i;
                                    } else {
                                        pageNum = paymentPagination.currentPage - 2 + i;
                                    }

                                    return (
                                        <Button
                                            key={pageNum}
                                            variant={pageNum === paymentPagination.currentPage ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => setCurrentPage(pageNum)}
                                            disabled={isLoading}
                                            className="w-8 h-8 p-0"
                                        >
                                            {pageNum}
                                        </Button>
                                    );
                                })}
                            </div>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(currentPage + 1)}
                                disabled={!paymentPagination.hasNextPage || isLoading}
                                className="btn-mobile"
                            >
                                <span className="hidden sm:inline mr-1">Próximo</span>
                                <ChevronRight size={16} />
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Finances;