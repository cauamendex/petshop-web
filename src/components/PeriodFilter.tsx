import React from 'react';
import { Calendar, Calendar1, CalendarDays, ChevronDown } from 'lucide-react';

export type PeriodType = 'week' | 'month' | 'quarter' | 'year';
export type PeriodOffset = 'current' | 'previous' | 'next' | -2 | -1 | 0 | 1 | 2;

export interface PeriodFilterProps {
    periodType: PeriodType;
    periodOffset: PeriodOffset;
    onPeriodChange: (periodType: PeriodType, periodOffset: PeriodOffset) => void;
}

interface DateRange {
    startDate: Date;
    endDate: Date;
}

// Função para calcular o range de datas baseado no tipo e offset
export function calculateDateRange(periodType: PeriodType, periodOffset: PeriodOffset): DateRange {
    const today = new Date();
    let offset = 0;

    // Converter periodOffset para número
    if (periodOffset === 'current') offset = 0;
    else if (periodOffset === 'previous') offset = -1;
    else if (periodOffset === 'next') offset = 1;
    else offset = typeof periodOffset === 'number' ? periodOffset : 0;

    let startDate: Date;
    let endDate: Date;

    switch (periodType) {
        case 'week':
            // Começar a semana na segunda-feira
            const dayOfWeek = today.getDay() === 0 ? 7 : today.getDay(); // Domingo = 7
            const startOfCurrentWeek = new Date(today);
            startOfCurrentWeek.setDate(today.getDate() - dayOfWeek + 1);
            startOfCurrentWeek.setHours(0, 0, 0, 0);

            startDate = new Date(startOfCurrentWeek);
            startDate.setDate(startOfCurrentWeek.getDate() + (offset * 7));

            endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + 6);
            endDate.setHours(23, 59, 59, 999);
            break;

        case 'month':
            startDate = new Date(today.getFullYear(), today.getMonth() + offset, 1);
            endDate = new Date(today.getFullYear(), today.getMonth() + offset + 1, 0, 23, 59, 59, 999);
            break;

        case 'quarter':
            const currentQuarter = Math.floor(today.getMonth() / 3);
            const targetQuarter = currentQuarter + offset;
            const targetYear = today.getFullYear() + Math.floor(targetQuarter / 4);
            const quarterInYear = ((targetQuarter % 4) + 4) % 4;

            startDate = new Date(targetYear, quarterInYear * 3, 1);
            endDate = new Date(targetYear, quarterInYear * 3 + 3, 0, 23, 59, 59, 999);
            break;

        case 'year':
            startDate = new Date(today.getFullYear() + offset, 0, 1);
            endDate = new Date(today.getFullYear() + offset, 11, 31, 23, 59, 59, 999);
            break;

        default:
            startDate = new Date(today.getFullYear(), today.getMonth(), 1);
            endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    return { startDate, endDate };
}

// Função para formatar o label do período
function formatPeriodLabel(periodType: PeriodType, periodOffset: PeriodOffset): string {
    const { startDate, endDate } = calculateDateRange(periodType, periodOffset);

    const formatOptions: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short',
        day: periodType === 'week' ? 'numeric' : undefined,
        timeZone: 'America/Sao_Paulo'
    };

    switch (periodType) {
        case 'week':
            return `${startDate.toLocaleDateString('pt-BR', formatOptions)} - ${endDate.toLocaleDateString('pt-BR', formatOptions)}`;
        case 'month':
            return startDate.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' });
        case 'quarter':
            const quarter = Math.floor(startDate.getMonth() / 3) + 1;
            return `${quarter}º Trimestre ${startDate.getFullYear()}`;
        case 'year':
            return startDate.getFullYear().toString();
        default:
            return 'Período';
    }
}

const PeriodFilter: React.FC<PeriodFilterProps> = ({
    periodType,
    periodOffset,
    onPeriodChange
}) => {
    const periodTypeOptions = [
        { value: 'week' as PeriodType, label: 'Semana' },
        { value: 'month' as PeriodType, label: 'Mês' },
        { value: 'quarter' as PeriodType, label: 'Trimestre' },
        { value: 'year' as PeriodType, label: 'Ano' }
    ];

    // Opções dinâmicas baseadas no tipo de período
    const getPeriodOffsetOptions = (type: PeriodType) => {
        const baseOptions = [
            { value: -2 as PeriodOffset, label: 'Anterior ao anterior' },
            { value: -1 as PeriodOffset, label: 'Anterior' },
            { value: 0 as PeriodOffset, label: 'Atual' },
            { value: 1 as PeriodOffset, label: 'Próximo' },
            { value: 2 as PeriodOffset, label: 'Próximo ao próximo' }
        ];

        switch (type) {
            case 'week':
                return baseOptions.map(opt => ({
                    ...opt,
                    label: opt.label.replace('Anterior ao anterior', '2 semanas atrás')
                        .replace('Anterior', 'Semana passada')
                        .replace('Atual', 'Esta semana')
                        .replace('Próximo ao próximo', 'Em 2 semanas')
                        .replace('Próximo', 'Próxima semana')
                }));
            case 'month':
                return baseOptions.map(opt => ({
                    ...opt,
                    label: opt.label.replace('Anterior ao anterior', 'Há 2 meses')
                        .replace('Anterior', 'Mês passado')
                        .replace('Atual', 'Este mês')
                        .replace('Próximo ao próximo', 'Em 2 meses')
                        .replace('Próximo', 'Próximo mês')
                }));
            case 'quarter':
                return baseOptions.map(opt => ({
                    ...opt,
                    label: opt.label.replace('Anterior ao anterior', 'Há 2 trimestres')
                        .replace('Anterior', 'Trimestre passado')
                        .replace('Atual', 'Este trimestre')
                        .replace('Próximo ao próximo', 'Em 2 trimestres')
                        .replace('Próximo', 'Próximo trimestre')
                }));
            case 'year':
                return baseOptions.map(opt => ({
                    ...opt,
                    label: opt.label.replace('Anterior ao anterior', 'Há 2 anos')
                        .replace('Anterior', 'Ano passado')
                        .replace('Atual', 'Este ano')
                        .replace('Próximo ao próximo', 'Em 2 anos')
                        .replace('Próximo', 'Próximo ano')
                }));
            default:
                return baseOptions;
        }
    };

    const periodOffsetOptions = getPeriodOffsetOptions(periodType);
    const currentPeriodLabel = formatPeriodLabel(periodType, periodOffset);

    return (
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 p-2 sm:p-0">
            <div className="flex items-center gap-2">
                <Calendar1 className="h-6 w-6 text-primary" />
                <span className="text-sm font-medium text-foreground hidden sm:inline">Período</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {/* Seletor de Tipo de Período */}
                <div className="relative">
                    <select
                        value={periodType}
                        onChange={(e) => onPeriodChange(e.target.value as PeriodType, periodOffset)}
                        className="appearance-none bg-background border border-input rounded-md py-2 pl-3 pr-8 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer min-w-[100px]"
                    >
                        {periodTypeOptions.map(option => (
                            <option key={option.value} value={option.value} className="bg-background text-foreground">
                                {option.label}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                </div>

                {/* Seletor de Qual Período */}
                <div className="relative">
                    <select
                        value={periodOffset}
                        onChange={(e) => {
                            const value = e.target.value;
                            const offset = value === 'current' ? 0 :
                                value === 'previous' ? -1 :
                                    value === 'next' ? 1 :
                                        parseInt(value) as PeriodOffset;
                            onPeriodChange(periodType, offset);
                        }}
                        className="appearance-none bg-background border border-input rounded-md py-2 pl-3 pr-8 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer min-w-[120px]"
                    >
                        {periodOffsetOptions.map(option => (
                            <option key={option.value} value={option.value} className="bg-background text-foreground">
                                {option.label}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                </div>
            </div>

            {/* Label do período atual */}
            <div className="px-3 py-1 bg-blue-300 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-md text-sm font-medium mt-2 sm:mt-0 w-full sm:w-auto text-center">
                {currentPeriodLabel}
            </div>
        </div>
    );
};

export default PeriodFilter; 