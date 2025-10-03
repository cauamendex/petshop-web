import React, { useState } from 'react';
import { X, Clock, Calendar, Repeat } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { DayOfWeek, type CreateBreakTimeRequest } from '@/types/api';

interface BreakTimeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (breakTimeData: CreateBreakTimeRequest) => void;
    selectedDate?: Date;
}

const BreakTimeModal: React.FC<BreakTimeModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    selectedDate = new Date()
}) => {
    const [error, setError] = useState<string>('');
    const [formData, setFormData] = useState({
        date: format(selectedDate, 'yyyy-MM-dd'),
        startTime: '12:00',
        endTime: '13:00',
        description: '',
        isRecurring: false,
        recurringDays: [] as DayOfWeek[]
    });

    const dayOptions = [
        { value: DayOfWeek.MONDAY, label: 'Segunda-feira' },
        { value: DayOfWeek.TUESDAY, label: 'Terça-feira' },
        { value: DayOfWeek.WEDNESDAY, label: 'Quarta-feira' },
        { value: DayOfWeek.THURSDAY, label: 'Quinta-feira' },
        { value: DayOfWeek.FRIDAY, label: 'Sexta-feira' },
        { value: DayOfWeek.SATURDAY, label: 'Sábado' },
        { value: DayOfWeek.SUNDAY, label: 'Domingo' }
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); // Clear any previous errors

        // Validation for recurring break times
        if (formData.isRecurring && formData.recurringDays.length === 0) {
            setError('Selecione pelo menos um dia');
            return;
        }

        onSubmit(formData);
        onClose();
        // Reset form
        setFormData({
            date: format(selectedDate, 'yyyy-MM-dd'),
            startTime: '12:00',
            endTime: '13:00',
            description: '',
            isRecurring: false,
            recurringDays: []
        });
        setError('');
    };

    const handleDayToggle = (day: DayOfWeek) => {
        setError(''); // Clear error when user makes changes
        setFormData(prev => ({
            ...prev,
            recurringDays: prev.recurringDays.includes(day)
                ? prev.recurringDays.filter(d => d !== day)
                : [...prev.recurringDays, day]
        }));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md mx-4">
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                        <Clock size={24} />
                        <span>Definir horário de pausa</span>
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Date - Only show for non-recurring */}
                    {!formData.isRecurring && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                <Calendar size={16} className="inline mr-2" />
                                Data
                            </label>
                            <input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                required
                            />
                        </div>
                    )}

                    {/* Time Range */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Inicio da pausa
                            </label>
                            <input
                                type="time"
                                value={formData.startTime}
                                onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Fim da pausa
                            </label>
                            <input
                                type="time"
                                value={formData.endTime}
                                onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                required
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Descrição
                        </label>
                        <input
                            type="text"
                            value={formData.description}
                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            placeholder={'Ex: Horário de almoço'}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                    </div>

                    {/* Recurring Option */}
                    <div className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            id="isRecurring"
                            checked={formData.isRecurring}
                            onChange={(e) => setFormData(prev => ({ ...prev, isRecurring: e.target.checked }))}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor="isRecurring" className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center space-x-2">
                            <Repeat size={16} />
                            <span>Recorrente</span>
                        </label>
                    </div>

                    {/* Help text */}
                    <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 p-3 rounded-md">
                        {formData.isRecurring ? (
                            <span>💡 Pausas recorrentes são aplicadas automaticamente nos dias selecionados, todas as semanas.</span>
                        ) : (
                            <span>💡 Pausas pontuais são aplicadas apenas na data específica selecionada.</span>
                        )}
                    </div>

                    {/* Recurring Days */}
                    {formData.isRecurring && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Dias da semana
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                {dayOptions.map((day) => (
                                    <label key={day.value} className="flex items-center space-x-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.recurringDays.includes(day.value)}
                                            onChange={() => handleDayToggle(day.value)}
                                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                        <span className="text-sm text-gray-700 dark:text-gray-300">{day.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className="p-3 bg-red-100 border border-red-300 text-red-700 rounded-md text-sm">
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex space-x-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2 px-4 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            Criar pausa
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BreakTimeModal; 