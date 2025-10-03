import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, Calendar, Star, Shield, Clock, Heart, Eye, EyeOff, Mail, Lock, Building2, Phone, Sun, Moon, DollarSign, TrendingUp, CreditCard, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from 'next-themes';
import { BusinessType } from '@/types/api';
import GoogleIcon from '@/components/GoogleIcon';
import logoLight from '@/assets/logo_light.png';
import logoDark from '@/assets/logo_dark.png';
import carouselImage from '@/assets/carousel_login_1_dark.png';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const Auth = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { login, register, staffLogin } = useAuth();
    const { theme, setTheme } = useTheme();
    const [carouselIndex, setCarouselIndex] = useState(0);

    // Mock data for carousel indicators
    const mockMonthlyEarnings = [
        { month: 'Jan', gross: 15000, net: 13500 },
        { month: 'Fev', gross: 18000, net: 16200 },
        { month: 'Mar', gross: 22000, net: 19800 },
        { month: 'Abr', gross: 19500, net: 17550 },
        { month: 'Mai', gross: 25000, net: 22500 },
        { month: 'Jun', gross: 28000, net: 25200 }
    ];

    const mockCategoryEarnings = [
        { category: 'Banho e Tosa', earnings: 8500 },
        { category: 'Consultas', earnings: 12000 },
        { category: 'Vacinação', earnings: 4500 },
        { category: 'Cirurgias', earnings: 15000 },
        { category: 'Exames', earnings: 6000 }
    ];

    const mockWeeklyBookings = [
        { week: '15/04', bookings: 12 },
        { week: '22/04', bookings: 18 },
        { week: '29/04', bookings: 15 },
        { week: '06/05', bookings: 22 }
    ];

    const mockRevenueByService = [
        { service: 'Banho', revenue: 8500 },
        { service: 'Tosa Bebe', revenue: 6200 },
        { service: 'Tosa Adulto', revenue: 4800 },
        { service: 'Hotel', revenue: 12000 }
    ];

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(amount);
    };

    // Auto-advance carousel
    useEffect(() => {
        const interval = setInterval(() => {
            setCarouselIndex((prev) => (prev + 1) % 2);
        }, 8000); // Change slide every 8 seconds

        return () => clearInterval(interval);
    }, []);

    const nextSlide = () => {
        setCarouselIndex((prev) => (prev + 1) % 2);
    };

    const prevSlide = () => {
        setCarouselIndex((prev) => (prev - 1 + 2) % 2);
    };

    // Detect which tab to show based on current URL or search params
    const getDefaultTab = () => {
        const currentPath = window.location.pathname;
        const tabParam = searchParams.get('tab');

        if (tabParam) return tabParam;

        switch (currentPath) {
            case '/signup':
                return 'register';
            case '/login':
            default:
                return 'login';
        }
    };

    const [activeTab, setActiveTab] = useState(getDefaultTab());
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isStaffLogin, setIsStaffLogin] = useState(true);

    // Login State (unified for business and staff)
    const [loginData, setLoginData] = useState({
        email: '',
        password: ''
    });

    // Business Register State
    const [businessRegisterData, setBusinessRegisterData] = useState({
        businessName: '',
        ownerName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        type: BusinessType.PETSHOP
    });

    const businessTypes = [
        { value: BusinessType.PETSHOP, label: 'Pet Shop' },
        { value: BusinessType.VETERINARIA, label: 'Veterinária' },
        { value: BusinessType.HOTEL, label: 'Hotel' },
        { value: BusinessType.CRECHE, label: 'Creche' },
        { value: BusinessType.ADESTRAMENTO, label: 'Adestramento' },
        { value: BusinessType.OUTROS, label: 'Outros' }
    ];

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (isStaffLogin) {
                await staffLogin(loginData);
                // Redirect all staff to transport dashboard
                navigate('/app/transport');
            } else {
                await login(loginData);
                navigate('/app');
            }
        } catch (error: any) {
            console.error('Login error:', error);
            // Error toast is handled by AuthContext
        } finally {
            setIsLoading(false);
        }
    };

    const handleBusinessRegister = async (e: React.FormEvent) => {
        e.preventDefault();

        if (businessRegisterData.password !== businessRegisterData.confirmPassword) {
            toast.error('As senhas não coincidem');
            return;
        }

        if (businessRegisterData.password.length < 6) {
            toast.error('A senha deve ter pelo menos 6 caracteres');
            return;
        }

        setIsLoading(true);

        try {
            const { confirmPassword, ...registerData } = businessRegisterData;
            await register(registerData);
            navigate('/app');
        } catch (error: any) {
            console.error('Register error:', error);
            // Error toast is handled by AuthContext
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        // TODO: Implementar login com Google
        toast.success('Login com Google será implementado em breve!');
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'login':
                return (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                                <input
                                    id="email"
                                    type="email"
                                    value={loginData.email}
                                    onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors placeholder-gray-500 dark:placeholder-gray-400"
                                    placeholder={isStaffLogin ? "seu@email.com" : "seu@email.com"}
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Senha
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={loginData.password}
                                    onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                                    className="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors placeholder-gray-500 dark:placeholder-gray-400"
                                    placeholder="••••••••"
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                                    disabled={isLoading}
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={isStaffLogin}
                                    onChange={(e) => setIsStaffLogin(e.target.checked)}
                                    className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 bg-white dark:bg-gray-800"
                                />
                                <span className="ml-2 text-xs text-gray-600 dark:text-gray-400">Login de funcionário</span>
                            </label>
                            <Link to="/forgot-password" className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                                Esqueci minha senha
                            </Link>
                        </div>

                        {isStaffLogin && (
                            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                                <p className="text-xs text-blue-800 dark:text-blue-200">
                                    <strong>Funcionários:</strong> Use o email onde você recebeu o convite
                                </p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#3B82F6] text-white py-2.5 px-4 text-sm rounded-lg font-medium hover:bg-[#2563EB] transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            {isLoading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                    <span>Entrando...</span>
                                </div>
                            ) : (
                                'Entrar'
                            )}
                        </button>
                    </form>
                );

            case 'register':
                return (
                    <form onSubmit={handleBusinessRegister} className="space-y-3">
                        <div>
                            <label htmlFor="business-name" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Nome do Negócio
                            </label>
                            <div className="relative">
                                <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                                <input
                                    id="business-name"
                                    value={businessRegisterData.businessName}
                                    onChange={(e) => setBusinessRegisterData(prev => ({ ...prev, businessName: e.target.value }))}
                                    className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors placeholder-gray-500 dark:placeholder-gray-400"
                                    placeholder="Pet Shop ABC"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="owner-name" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Proprietário
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                                <input
                                    id="owner-name"
                                    value={businessRegisterData.ownerName}
                                    onChange={(e) => setBusinessRegisterData(prev => ({ ...prev, ownerName: e.target.value }))}
                                    className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors placeholder-gray-500 dark:placeholder-gray-400"
                                    placeholder="João Silva"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="register-email" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                                <input
                                    id="register-email"
                                    type="email"
                                    value={businessRegisterData.email}
                                    onChange={(e) => setBusinessRegisterData(prev => ({ ...prev, email: e.target.value }))}
                                    className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors placeholder-gray-500 dark:placeholder-gray-400"
                                    placeholder="seu@email.com"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label htmlFor="phone" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Telefone
                                </label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                                    <input
                                        id="phone"
                                        value={businessRegisterData.phone}
                                        onChange={(e) => setBusinessRegisterData(prev => ({ ...prev, phone: e.target.value }))}
                                        className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors placeholder-gray-500 dark:placeholder-gray-400"
                                        placeholder="(11) 99999-9999"
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="business-type" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Tipo de Negócio
                                </label>
                                <div className="relative">
                                    <select
                                        value={businessRegisterData.type}
                                        onChange={(e) => setBusinessRegisterData(prev => ({ ...prev, type: e.target.value as BusinessType }))}
                                        className="w-full px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors appearance-none"
                                        disabled={isLoading}
                                    >
                                        {businessTypes.map((type) => (
                                            <option key={type.value} value={type.value}>
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                        <svg className="w-4 h-4 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="register-password" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Senha
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                                <input
                                    id="register-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={businessRegisterData.password}
                                    onChange={(e) => setBusinessRegisterData(prev => ({ ...prev, password: e.target.value }))}
                                    className="w-full pl-10 pr-10 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors placeholder-gray-500 dark:placeholder-gray-400"
                                    placeholder="Mín. 6 caracteres"
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                                    disabled={isLoading}
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="confirm-password" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Confirmar Senha
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                                <input
                                    id="confirm-password"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={businessRegisterData.confirmPassword}
                                    onChange={(e) => setBusinessRegisterData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                    className="w-full pl-10 pr-10 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors placeholder-gray-500 dark:placeholder-gray-400"
                                    placeholder="Repita a senha"
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                                    disabled={isLoading}
                                >
                                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#3B82F6] text-white py-2 px-4 text-sm rounded-lg font-medium hover:bg-[#2563EB] transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            {isLoading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                    <span>Criando conta...</span>
                                </div>
                            ) : (
                                'Criar Conta'
                            )}
                        </button>
                    </form>
                );

            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen flex bg-white dark:bg-gray-900 relative">
            {/* Theme Toggle Button */}
            <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm border border-gray-5ß00/20 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white/20 dark:hover:bg-gray-700/50 transition-all"
                aria-label="Alternar tema"
            >
                {theme === 'dark' ? (
                    <Sun size={20} />
                ) : (
                    <Moon size={20} />
                )}
            </button>

            {/* Left Section - 60% */}
            <div className={`flex-1 lg:flex-[0.6] relative overflow-hidden hidden lg:block m-4 rounded-lg ${theme === 'dark' ? 'bg-white' : 'bg-gray-900'
                }`}>
                {/* Carousel Container */}
                <div className="relative h-full">
                    {/* Slide 1 - Dashboard Indicators */}
                    <div className={`absolute inset-0 transition-transform duration-500 px-28 mt-12 ease-in-out ${carouselIndex === 0 ? 'translate-x-0' : '-translate-x-full'}`}>
                        <div className="h-full p-4 overflow-y-auto">
                            {/* Top Section: Calendar + Stats Cards */}
                            <div className="grid grid-cols-3 gap-4 mb-4">
                                {/* Calendar - Takes 2 columns */}
                                <div className={`col-span-2 card-mobile ${theme === 'dark' ? 'bg-white/10 border-gray-200' : 'bg-gray-900/10 border-gray-700'
                                    }`}>
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className={`text-base font-semibold ${theme === 'dark' ? 'text-gray-900' : 'text-white'
                                            }`}>
                                            Maio 2024
                                        </h3>
                                    </div>

                                    {/* Calendar Grid */}
                                    <div className="grid grid-cols-7 gap-1">
                                        {/* Header */}
                                        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
                                            <div key={day} className={`text-center text-xs font-medium p-1 ${theme === 'dark' ? 'text-gray-600' : 'text-white/70'
                                                }`}>
                                                {day}
                                            </div>
                                        ))}

                                        {/* Calendar Days */}
                                        {Array.from({ length: 35 }, (_, i) => {
                                            const dayNumber = i - 2; // Start from day 1 (May 1st is on a Wednesday)
                                            const isCurrentMonth = dayNumber > 0 && dayNumber <= 31;
                                            const hasAppointments = isCurrentMonth && [3, 7, 10, 15, 18, 22, 25, 28].includes(dayNumber);
                                            const isToday = dayNumber === 15;

                                            return (
                                                <div key={i} className={`relative text-center text-xs p-1 h-6 flex items-center justify-center rounded transition-colors ${!isCurrentMonth
                                                    ? (theme === 'dark' ? 'text-gray-400' : 'text-white/30')
                                                    : isToday
                                                        ? 'bg-blue-500 text-white font-bold'
                                                        : hasAppointments
                                                            ? (theme === 'dark' ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-green-500/20 text-green-300 hover:bg-green-500/30')
                                                            : (theme === 'dark' ? 'text-gray-900 hover:bg-gray-100' : 'text-white hover:bg-white/10')
                                                    }`}>
                                                    {isCurrentMonth ? dayNumber : ''}
                                                    {hasAppointments && (
                                                        <div className={`absolute bottom-0 right-0 w-1 h-1 rounded-full ${isToday ? 'bg-yellow-400' : 'bg-blue-500'
                                                            }`}></div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Stats Cards - Takes 1 column */}
                                <div className="space-y-2">
                                    <div className={`card-mobile hover:shadow-md transition-shadow ${theme === 'dark' ? 'bg-white/10 border-gray-200' : 'bg-gray-900/10 border-gray-700'
                                        }`}>
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-xs font-medium mb-1 ${theme === 'dark' ? 'text-gray-600' : 'text-white/70'
                                                    }`}>
                                                    Receita Mensal
                                                </p>
                                                <p className={`text-lg font-bold mb-1 ${theme === 'dark' ? 'text-gray-900' : 'text-white'
                                                    }`}>
                                                    {formatCurrency(28000)}
                                                </p>
                                                <p className={`text-xs ${theme === 'dark' ? 'text-green-600' : 'text-green-300'
                                                    }`}>
                                                    +12% vs mês anterior
                                                </p>
                                            </div>
                                            <div className={`p-2 rounded-lg flex-shrink-0 ml-2 ${theme === 'dark' ? 'bg-gray-100' : 'bg-white/10'
                                                }`}>
                                                <DollarSign size={14} className="text-green-500" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className={`card-mobile hover:shadow-md transition-shadow ${theme === 'dark' ? 'bg-white/10 border-gray-200' : 'bg-gray-900/10 border-gray-700'
                                        }`}>
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-xs font-medium mb-1 ${theme === 'dark' ? 'text-gray-600' : 'text-white/70'
                                                    }`}>
                                                    Pets Atendidos
                                                </p>
                                                <p className={`text-lg font-bold mb-1 ${theme === 'dark' ? 'text-gray-900' : 'text-white'
                                                    }`}>
                                                    147
                                                </p>
                                                <p className={`text-xs ${theme === 'dark' ? 'text-green-600' : 'text-green-300'
                                                    }`}>
                                                    +8% vs mês anterior
                                                </p>
                                            </div>
                                            <div className={`p-2 rounded-lg flex-shrink-0 ml-2 ${theme === 'dark' ? 'bg-gray-100' : 'bg-white/10'
                                                }`}>
                                                <Heart size={14} className="text-pink-500" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Charts Section - 2x2 Grid */}
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                {/* Weekly Bookings */}
                                <div className={`card-mobile ${theme === 'dark' ? 'bg-white/10 border-gray-200' : 'bg-gray-900/10 border-gray-700'
                                    }`}>
                                    <h3 className={`text-xs font-semibold mb-2 ${theme === 'dark' ? 'text-gray-900' : 'text-white'
                                        }`}>
                                        Agendamentos Semanais
                                    </h3>
                                    <ResponsiveContainer width="100%" height={120}>
                                        <BarChart data={mockWeeklyBookings}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={
                                                theme === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'
                                            } />
                                            <XAxis
                                                dataKey="week"
                                                tick={{
                                                    fill: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: 9
                                                }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <YAxis
                                                tick={{
                                                    fill: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: 9
                                                }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.8)',
                                                    border: 'none',
                                                    borderRadius: '8px',
                                                    color: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: '11px'
                                                }}
                                            />
                                            <Bar dataKey="bookings" fill="#3B82F6" radius={[2, 2, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Revenue by Service */}
                                <div className={`card-mobile ${theme === 'dark' ? 'bg-white/10 border-gray-200' : 'bg-gray-900/10 border-gray-700'
                                    }`}>
                                    <h3 className={`text-xs font-semibold mb-2 ${theme === 'dark' ? 'text-gray-900' : 'text-white'
                                        }`}>
                                        Receita por Serviço
                                    </h3>
                                    <ResponsiveContainer width="100%" height={120}>
                                        <BarChart data={mockRevenueByService}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={
                                                theme === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'
                                            } />
                                            <XAxis
                                                dataKey="service"
                                                tick={{
                                                    fill: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: 8
                                                }}
                                                axisLine={false}
                                                tickLine={false}
                                                angle={-45}
                                                textAnchor="end"
                                                height={35}
                                            />
                                            <YAxis
                                                tick={{
                                                    fill: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: 9
                                                }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <Tooltip
                                                formatter={(value) => [formatCurrency(Number(value)), 'Receita']}
                                                contentStyle={{
                                                    backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.8)',
                                                    border: 'none',
                                                    borderRadius: '8px',
                                                    color: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: '11px'
                                                }}
                                            />
                                            <Bar dataKey="revenue" fill="#10B981" radius={[2, 2, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Monthly Earnings Trend */}
                                <div className={`card-mobile ${theme === 'dark' ? 'bg-white/10 border-gray-200' : 'bg-gray-900/10 border-gray-700'
                                    }`}>
                                    <h3 className={`text-xs font-semibold mb-2 ${theme === 'dark' ? 'text-gray-900' : 'text-white'
                                        }`}>
                                        Tendência de Receitas
                                    </h3>
                                    <ResponsiveContainer width="100%" height={120}>
                                        <LineChart data={mockMonthlyEarnings}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={
                                                theme === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'
                                            } />
                                            <XAxis
                                                dataKey="month"
                                                tick={{
                                                    fill: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: 9
                                                }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <YAxis
                                                tick={{
                                                    fill: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: 9
                                                }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <Tooltip
                                                formatter={(value, name) => [formatCurrency(Number(value)), name === 'gross' ? 'Bruto' : 'Líquido']}
                                                contentStyle={{
                                                    backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.8)',
                                                    border: 'none',
                                                    borderRadius: '8px',
                                                    color: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: '11px'
                                                }}
                                            />
                                            <Line type="monotone" dataKey="gross" stroke="#3B82F6" strokeWidth={2} name="Bruto" />
                                            <Line type="monotone" dataKey="net" stroke="#10B981" strokeWidth={2} name="Líquido" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Category Earnings */}
                                <div className={`card-mobile ${theme === 'dark' ? 'bg-white/10 border-gray-200' : 'bg-gray-900/10 border-gray-700'
                                    }`}>
                                    <h3 className={`text-xs font-semibold mb-2 ${theme === 'dark' ? 'text-gray-900' : 'text-white'
                                        }`}>
                                        Receitas por Categoria
                                    </h3>
                                    <ResponsiveContainer width="100%" height={120}>
                                        <BarChart data={mockCategoryEarnings}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={
                                                theme === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'
                                            } />
                                            <XAxis
                                                dataKey="category"
                                                tick={{
                                                    fill: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: 8
                                                }}
                                                axisLine={false}
                                                tickLine={false}
                                                angle={-45}
                                                textAnchor="end"
                                                height={35}
                                            />
                                            <YAxis
                                                tick={{
                                                    fill: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: 9
                                                }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <Tooltip
                                                formatter={(value) => [formatCurrency(Number(value)), 'Receita']}
                                                contentStyle={{
                                                    backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.8)',
                                                    border: 'none',
                                                    borderRadius: '8px',
                                                    color: theme === 'dark' ? '#1f2937' : 'white',
                                                    fontSize: '11px'
                                                }}
                                            />
                                            <Bar dataKey="earnings" fill="#10B981" radius={[2, 2, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Final Text Section */}
                            <div className="text-center">
                                <h2 className={`text-2xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-900' : 'text-white'
                                    }`}>
                                    Controle seu negócio por completo
                                </h2>
                                <p className={`text-md ${theme === 'dark' ? 'text-gray-600' : 'text-white/80'
                                    }`}>
                                    De dashboards inteligentes a controle de agenda e serviços, tudo que você precisa está aqui.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Slide 2 - Image */}
                    <div className={`absolute inset-0 transition-transform duration-500 ease-in-out ${carouselIndex === 1 ? 'translate-x-0' : 'translate-x-full'}`}>
                        <div className="h-full flex items-center justify-center p-8">
                            <img
                                src={carouselImage}
                                alt="Kiba Platform Preview"
                                className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
                            />
                        </div>
                    </div>

                    {/* Carousel Indicators */}
                    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
                        {[0, 1].map((index) => (
                            <button
                                key={index}
                                onClick={() => setCarouselIndex(index)}
                                className={`w-2 h-2 rounded-full transition-colors ${carouselIndex === index
                                    ? (theme === 'dark' ? 'bg-gray-900' : 'bg-white')
                                    : (theme === 'dark' ? 'bg-gray-900/50' : 'bg-white/50')
                                    }`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Section - 40% */}
            <div className="flex-1 lg:flex-[0.4] bg-white dark:bg-gray-900 flex items-center justify-center p-6">
                <div className="w-full max-w-md">
                    {/* Logo + Portal de negócios */}
                    <div className="flex items-center justify-center mb-1">
                        <img
                            src={theme === 'dark' ? logoDark : logoLight}
                            alt="Kiba Logo"
                            className="h-28 w-auto"
                        />
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Portal de negócios</h1>
                    </div>

                    {/* Header */}
                    <div className="text-center mb-4">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                            {activeTab === 'login' ? 'Bem-vindo de volta' : 'Crie sua conta'}
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            {activeTab === 'login' ? 'Faça login para acessar seu painel' : 'Registre seu negócio na plataforma'}
                        </p>
                    </div>

                    {/* Tabs */}
                    <div className="mb-4">
                        <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                            <button
                                onClick={() => setActiveTab('login')}
                                className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors ${activeTab === 'login'
                                    ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                    }`}
                            >
                                Entrar
                            </button>
                            <button
                                onClick={() => setActiveTab('register')}
                                className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors ${activeTab === 'register'
                                    ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                    }`}
                            >
                                Cadastrar
                            </button>
                        </div>
                    </div>

                    {/* Form Content */}
                    {renderTabContent()}

                    {/* Divider */}
                    <div className="mt-4 mb-3">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300 dark:border-gray-600" />
                            </div>
                            <div className="relative flex justify-center text-xs">
                                <span className="px-2 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400">ou</span>
                            </div>
                        </div>
                    </div>

                    {/* Google Login Button */}
                    <button
                        onClick={handleGoogleLogin}
                        className="w-full flex items-center justify-center gap-3 py-2 px-4 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                        <GoogleIcon className="w-4 h-4" />
                        <span className="font-medium">Continuar com Google</span>
                    </button>

                    {/* Bottom Text */}
                    <div className="text-center mt-4">
                        {activeTab === 'login' ? (
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                                Não tem uma conta ainda?{' '}
                                <button
                                    onClick={() => setActiveTab('register')}
                                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                                >
                                    Cadastre-se aqui
                                </button>
                            </p>
                        ) : (
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                                Já tem uma conta?{' '}
                                <button
                                    onClick={() => setActiveTab('login')}
                                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                                >
                                    Faça login aqui
                                </button>
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Auth;