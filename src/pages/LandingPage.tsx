import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { toast } from 'react-hot-toast';
import {
    Calendar,
    Plus,
    CreditCard,
    FileText,
    Users,
    Star,
    Sun,
    Moon,
    ArrowRight,
    Check,
    PawPrint,
    Clock,
    Shield,
    Smartphone,
    TrendingUp,
    Heart,
    Award,
    Zap,
    X,
    Eye,
    EyeOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import apiClient from '@/lib/api';
import { BusinessType } from '@/types/api';
import Logo from '@/components/Logo';
import scheduleImage from '@/assets/schedule_section_landing_page.png';
import servicesImage from '@/assets/services_section_landing_page.png';
import paymentsImage from '@/assets/payments_section_landing_page.png';
import historyImage from '@/assets/history_section_landing_page.png';
import teamImage from '@/assets/team_management_section_landing_page.png';
import reviewImage from '@/assets/review_section_landing_page.png';

const LandingPage = () => {
    const navigate = useNavigate();
    const { theme, setTheme } = useTheme();
    const { login, register, staffLogin } = useAuth();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loginForm, setLoginForm] = useState({ email: '', password: '' });
    const [registerForm, setRegisterForm] = useState({
        ownerName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const features = [
        {
            icon: Calendar,
            title: 'Agenda Inteligente',
            description: 'Sistema completo de agendamento com confirmação automática, lembretes e gestão de horários em tempo real.',
            color: 'text-blue-500',
            bgColor: 'bg-blue-50 dark:bg-blue-950/20',
            benefits: ['Agendamento 24/7', 'Confirmação automática', 'Gestão de disponibilidade', 'Lembretes por SMS/Email']
        },
        {
            icon: Plus,
            title: 'Gestão de Serviços',
            description: 'Cadastre e gerencie todos os seus serviços com preços dinâmicos por porte do pet e categoria.',
            color: 'text-green-500',
            bgColor: 'bg-green-50 dark:bg-green-950/20',
            benefits: ['Preços personalizados', 'Categorização automática', 'Tempo estimado', 'Promoções e descontos']
        },
        {
            icon: CreditCard,
            title: 'Pagamentos Seguros',
            description: 'Integração completa com Pagar.me, split automático, reembolsos e gestão financeira avançada.',
            color: 'text-purple-500',
            bgColor: 'bg-purple-50 dark:bg-purple-950/20',
            benefits: ['Pagamento online', 'Split automático', 'Reembolsos', 'Relatórios financeiros']
        },
        {
            icon: FileText,
            title: 'Controle de Agendamentos',
            description: 'Histórico completo, status em tempo real e relatórios detalhados de todos os atendimentos.',
            color: 'text-orange-500',
            bgColor: 'bg-orange-50 dark:bg-orange-950/20',
            benefits: ['Histórico completo', 'Status em tempo real', 'Relatórios detalhados', 'Análise de performance']
        },
        {
            icon: Users,
            title: 'Gestão de Equipe',
            description: 'Sistema completo de funcionários com permissões granulares e controle de acesso.',
            color: 'text-indigo-500',
            bgColor: 'bg-indigo-50 dark:bg-indigo-950/20',
            benefits: ['Permissões personalizadas', 'Controle de acesso', 'Gestão de horários', 'Relatórios individuais']
        },
        {
            icon: Star,
            title: 'Sistema de Avaliações',
            description: 'Colete feedback dos clientes, melhore seus serviços e construa uma reputação sólida.',
            color: 'text-yellow-500',
            bgColor: 'bg-yellow-50 dark:bg-yellow-950/20',
            benefits: ['Avaliações automáticas', 'Resposta a reviews', 'Análise de satisfação', 'Melhoria contínua']
        }
    ];

    // Function to open register modal directly
    const openRegisterModal = () => {
        setIsRegisterModalOpen(true);
    };

    // Unified login function that tries both business and staff
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!loginForm.email || !loginForm.password) {
            toast.error('Email e senha são obrigatórios');
            return;
        }

        setIsLoading(true);
        try {
            // First try business login
            try {
                await login(loginForm);
                setIsLoginModalOpen(false);
                navigate('/app');
                return;
            } catch (businessError) {
                // If business login fails, try staff login
                try {
                    await staffLogin(loginForm);
                    setIsLoginModalOpen(false);
                    navigate('/app/transport');
                    return;
                } catch (staffError) {
                    // If both fail, show error
                    toast.error('Email ou senha incorretos');
                }
            }
        } catch (error: any) {
            toast.error('Erro ao fazer login');
        } finally {
            setIsLoading(false);
        }
    };

    // Register function
    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!registerForm.ownerName || !registerForm.email || !registerForm.password || !registerForm.confirmPassword) {
            toast.error('Todos os campos são obrigatórios');
            return;
        }

        if (registerForm.password !== registerForm.confirmPassword) {
            toast.error('As senhas não coincidem');
            return;
        }

        if (registerForm.password.length < 6) {
            toast.error('A senha deve ter pelo menos 6 caracteres');
            return;
        }

        setIsLoading(true);
        try {
            const registerData = {
                businessName: `${registerForm.ownerName} - Negócio`, // Nome temporário
                ownerName: registerForm.ownerName,
                email: registerForm.email,
                password: registerForm.password,
                phone: '(00) 00000-0000', // Telefone temporário
                type: BusinessType.PETSHOP
            };

            await register(registerData);
            setIsRegisterModalOpen(false);
            navigate('/onboarding');
        } catch (error: any) {
            console.error('Register error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#1a1a1a]">
            {/* Navbar */}
            <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled
                ? 'bg-white dark:bg-[#101727] backdrop-blur-md border-b border-border shadow-sm'
                : 'bg-white dark:bg-[#101727]'
                }`}>
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16 w-full">
                        {/* Logo */}
                        <div className="flex items-center">
                            <Logo
                                variant="horizontal"
                                size="xl"
                            />
                        </div>

                        {/* Navigation */}
                        <div className="hidden md:flex items-center space-x-8 absolute left-1/2 transform -translate-x-1/2">
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-4">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                                className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                            >
                                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                            </Button>

                            {/* Login Popover */}
                            <Popover open={isLoginModalOpen} onOpenChange={setIsLoginModalOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                                    >
                                        Entrar
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-96" align="end">
                                    <div className="space-y-4">
                                        <div className="text-center">
                                            <h3 className="text-lg font-semibold">Entrar na sua conta</h3>
                                        </div>
                                        <form onSubmit={handleLogin} className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="login-email">Email</Label>
                                                <Input
                                                    id="login-email"
                                                    type="email"
                                                    placeholder="seu@email.com"
                                                    value={loginForm.email}
                                                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                                                    disabled={isLoading}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="login-password">Senha</Label>
                                                <div className="relative">
                                                    <Input
                                                        id="login-password"
                                                        type={showPassword ? "text" : "password"}
                                                        placeholder="Sua senha"
                                                        value={loginForm.password}
                                                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                                                        disabled={isLoading}
                                                        required
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        disabled={isLoading}
                                                    >
                                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                    </Button>
                                                </div>
                                            </div>
                                            <Button
                                                type="submit"
                                                className="w-full bg-primary hover:bg-primary/90"
                                                disabled={isLoading}
                                            >
                                                {isLoading ? (
                                                    <div className="flex items-center">
                                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                                                        Entrando...
                                                    </div>
                                                ) : (
                                                    'Entrar'
                                                )}
                                            </Button>
                                        </form>
                                        <div className="text-center text-sm text-muted-foreground">
                                            Não tem uma conta?{' '}
                                            <button
                                                className="text-primary hover:underline"
                                                onClick={() => {
                                                    setIsLoginModalOpen(false);
                                                    setIsRegisterModalOpen(true);
                                                }}
                                                disabled={isLoading}
                                            >
                                                Cadastre-se
                                            </button>
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>

                            {/* Register Popover */}
                            <Popover open={isRegisterModalOpen} onOpenChange={setIsRegisterModalOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        className="bg-primary hover:bg-primary/90 text-primary-foreground"
                                    >
                                        Cadastrar
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-96" align="end">
                                    <div className="space-y-4">
                                        <div className="text-center">
                                            <h3 className="text-lg font-semibold">Criar sua conta</h3>
                                        </div>
                                        <form onSubmit={handleRegister} className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="register-name">Nome completo</Label>
                                                <Input
                                                    id="register-name"
                                                    type="text"
                                                    placeholder="Seu nome completo"
                                                    value={registerForm.ownerName}
                                                    onChange={(e) => setRegisterForm({ ...registerForm, ownerName: e.target.value })}
                                                    disabled={isLoading}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="register-email">Email</Label>
                                                <Input
                                                    id="register-email"
                                                    type="email"
                                                    placeholder="seu@email.com"
                                                    value={registerForm.email}
                                                    onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                                                    disabled={isLoading}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="register-password">Senha</Label>
                                                <div className="relative">
                                                    <Input
                                                        id="register-password"
                                                        type={showPassword ? "text" : "password"}
                                                        placeholder="Crie uma senha forte"
                                                        value={registerForm.password}
                                                        onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                                                        disabled={isLoading}
                                                        required
                                                        minLength={6}
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        disabled={isLoading}
                                                    >
                                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                    </Button>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="register-confirm-password">Confirmar senha</Label>
                                                <Input
                                                    id="register-confirm-password"
                                                    type="password"
                                                    placeholder="Confirme sua senha"
                                                    value={registerForm.confirmPassword}
                                                    onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                                                    disabled={isLoading}
                                                    required
                                                />
                                            </div>
                                            <Button
                                                type="submit"
                                                className="w-full bg-primary hover:bg-primary/90"
                                                disabled={isLoading}
                                            >
                                                {isLoading ? (
                                                    <div className="flex items-center">
                                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                                                        Criando conta...
                                                    </div>
                                                ) : (
                                                    'Começar Teste Grátis'
                                                )}
                                            </Button>
                                        </form>
                                        <div className="text-center text-sm text-muted-foreground">
                                            Já tem uma conta?{' '}
                                            <button
                                                className="text-primary hover:underline"
                                                onClick={() => {
                                                    setIsRegisterModalOpen(false);
                                                    setIsLoginModalOpen(true);
                                                }}
                                                disabled={isLoading}
                                            >
                                                Faça login
                                            </button>
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-24 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center">
                        {/* Badge */}
                        <Badge variant="secondary" className="mb-6 px-4 py-2">
                            <Zap size={16} className="mr-2" />
                            Lançamento oficial
                        </Badge>

                        {/* Title */}
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6">
                            Transforme seu
                            <span className="block text-primary">
                                Negócio Pet
                            </span>
                        </h1>

                        {/* Subtitle */}
                        <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
                            A plataforma completa para negócios pet.
                            Agende, gerencie e receba pagamentos de forma automática.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row gap-2 justify-center items-center mb-12">
                            <Button
                                size="lg"
                                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg"
                                onClick={openRegisterModal}
                            >
                                Teste por 7 Dias Grátis
                            </Button>
                        </div>

                        {/* Social Proof */}
                        <div className="flex flex-col md:flex-row items-center justify-center gap-8 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <Shield size={16} className="text-green-500" />
                                100% Seguro
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock size={16} className="text-blue-500" />
                                Configuração em 5 minutos
                            </div>
                            <div className="flex items-center gap-2">
                                <Heart size={16} className="text-red-500" />
                                Suporte 24/7
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Overview Section */}
            <section id="funcionalidades" className="py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                            Tudo que você precisa em um só lugar
                        </h2>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            Funcionalidades completas para modernizar seu negócio e aumentar sua receita
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <div key={index} className="group text-center p-6 rounded-lg hover:bg-muted/50 transition-all duration-300 cursor-pointer">
                                    <div className={`w-16 h-16 rounded-lg ${feature.bgColor} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                                        <Icon size={32} className={feature.color} />
                                    </div>
                                    <h3 className="text-sm font-semibold text-foreground">{feature.title}</h3>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Agenda Inteligente Section */}
            <section className="py-20 bg-gray-50 dark:bg-gray-900/50 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="w-16 h-16 rounded-lg bg-blue-50 dark:bg-blue-950/20 flex items-center justify-center mb-6">
                                <Calendar size={32} className="text-blue-500" />
                            </div>
                            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                                Chega de caderno e papel!
                            </h2>
                            <p className="text-lg text-muted-foreground mb-8">
                                Pare de anotar agendamentos no caderno e esquecer de ligar para confirmar.
                                Nossa agenda inteligente automatiza tudo: confirmação, lembretes e gestão completa dos seus horários.
                            </p>
                            <div className="space-y-4">
                                {['Agendamento online 24/7', 'Confirmação automática por SMS', 'Lembretes para cliente e profissional', 'Sincronização em tempo real'].map((benefit, idx) => (
                                    <div key={idx} className="flex items-center">
                                        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                                            <Check size={14} className="text-white" />
                                        </div>
                                        <span className="text-foreground">{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="relative">
                            <div className="rounded-2xl overflow-hidden shadow-2xl">
                                <img
                                    src={scheduleImage}
                                    alt="Sistema de agendamento inteligente"
                                    className="w-full h-auto object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Gestão de Serviços Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="relative order-2 lg:order-1">
                            <div className="rounded-2xl overflow-hidden shadow-2xl">
                                <img
                                    src={servicesImage}
                                    alt="Sistema de gestão de serviços"
                                    className="w-full h-auto object-cover"
                                />
                            </div>
                        </div>
                        <div className="order-1 lg:order-2">
                            <div className="w-16 h-16 rounded-lg bg-green-50 dark:bg-green-950/20 flex items-center justify-center mb-6">
                                <Plus size={32} className="text-green-500" />
                            </div>
                            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                                Transforme a gestão dos seus serviços
                            </h2>
                            <p className="text-lg text-muted-foreground mb-8">
                                Configure preços inteligentes por porte do pet, organize por categorias e defina tempo estimado para cada serviço.
                                Um Yorkshire não precisa do mesmo tempo que um Golden Retriever - e seus preços podem refletir isso!
                            </p>
                            <div className="space-y-4">
                                {['Preços por porte do pet (P, M, G)', 'Categorias personalizadas', 'Tempo estimado automático', 'Promoções e pacotes'].map((benefit, idx) => (
                                    <div key={idx} className="flex items-center">
                                        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center mr-3">
                                            <Check size={14} className="text-white" />
                                        </div>
                                        <span className="text-foreground">{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pagamentos Seguros Section */}
            <section className="py-20 bg-gray-50 dark:bg-gray-900/50 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="w-16 h-16 rounded-lg bg-purple-50 dark:bg-purple-950/20 flex items-center justify-center mb-6">
                                <CreditCard size={32} className="text-purple-500" />
                            </div>
                            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                                Receba seus pagamentos sem complicação
                            </h2>
                            <p className="text-lg text-muted-foreground mb-8">
                                Chega de correr atrás de cliente para receber! Pagamento automático no agendamento,
                                recebimento direto na sua conta. Sem burocracia, sem atraso.
                            </p>
                            <div className="space-y-4">
                                {['Pagamento no ato do agendamento', 'Recebimento automático', 'Relatórios financeiros completos', 'Reembolsos automáticos'].map((benefit, idx) => (
                                    <div key={idx} className="flex items-center">
                                        <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3">
                                            <Check size={14} className="text-white" />
                                        </div>
                                        <span className="text-foreground">{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="relative">
                            <div className="rounded-2xl overflow-hidden shadow-2xl">
                                <img
                                    src={paymentsImage}
                                    alt="Sistema de pagamentos seguros"
                                    className="w-full h-auto object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Controle de Agendamentos Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="relative order-2 lg:order-1">
                            <div className="rounded-2xl overflow-hidden shadow-2xl">
                                <img
                                    src={historyImage}
                                    alt="Histórico e controle de agendamentos"
                                    className="w-full h-auto object-cover"
                                />
                            </div>
                        </div>
                        <div className="order-1 lg:order-2">
                            <div className="w-16 h-16 rounded-lg bg-orange-50 dark:bg-orange-950/20 flex items-center justify-center mb-6">
                                <FileText size={32} className="text-orange-500" />
                            </div>
                            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                                Tenha total controle do seu histórico
                            </h2>
                            <p className="text-lg text-muted-foreground mb-8">
                                Acompanhe todos os agendamentos em tempo real, acesse o histórico completo de cada cliente
                                e tenha relatórios detalhados para tomar as melhores decisões no seu negócio.
                            </p>
                            <div className="space-y-4">
                                {['Histórico completo por cliente', 'Status em tempo real', 'Relatórios de performance', 'Análise de receita por período'].map((benefit, idx) => (
                                    <div key={idx} className="flex items-center">
                                        <div className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center mr-3">
                                            <Check size={14} className="text-white" />
                                        </div>
                                        <span className="text-foreground">{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Gestão de Equipe Section */}
            <section className="py-20 bg-gray-50 dark:bg-gray-900/50 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="w-16 h-16 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center mb-6">
                                <Users size={32} className="text-indigo-500" />
                            </div>
                            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                                Organize sua equipe e cresça
                            </h2>
                            <p className="text-lg text-muted-foreground mb-8">
                                Gerencie funcionários, defina permissões específicas e acompanhe a performance individual.
                                Cada membro da equipe tem acesso apenas ao que precisa para trabalhar.
                            </p>
                            <div className="space-y-4">
                                {['Controle de acesso por função', 'Agenda individual por funcionário', 'Relatórios de performance', 'Convites automáticos por email'].map((benefit, idx) => (
                                    <div key={idx} className="flex items-center">
                                        <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center mr-3">
                                            <Check size={14} className="text-white" />
                                        </div>
                                        <span className="text-foreground">{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="relative">
                            <div className="rounded-2xl overflow-hidden shadow-2xl">
                                <img
                                    src={teamImage}
                                    alt="Sistema de gestão de equipe"
                                    className="w-full h-auto object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Sistema de Avaliações Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="relative order-2 lg:order-1">
                            <div className="rounded-2xl overflow-hidden shadow-2xl">
                                <img
                                    src={reviewImage}
                                    alt="Sistema de avaliações e reviews"
                                    className="w-full h-auto object-cover"
                                />
                            </div>
                        </div>
                        <div className="order-1 lg:order-2">
                            <div className="w-16 h-16 rounded-lg bg-yellow-50 dark:bg-yellow-950/20 flex items-center justify-center mb-6">
                                <Star size={32} className="text-yellow-500" />
                            </div>
                            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                                Construa uma reputação sólida
                            </h2>
                            <p className="text-lg text-muted-foreground mb-8">
                                Colete avaliações automáticas após cada atendimento, responda aos feedbacks e mostre
                                para novos clientes por que você é a melhor escolha da região.
                            </p>
                            <div className="space-y-4">
                                {['Solicitação automática de avaliação', 'Resposta centralizada aos reviews', 'Exibição pública das avaliações', 'Relatórios de satisfação'].map((benefit, idx) => (
                                    <div key={idx} className="flex items-center">
                                        <div className="w-6 h-6 rounded-full bg-yellow-500 flex items-center justify-center mr-3">
                                            <Check size={14} className="text-white" />
                                        </div>
                                        <span className="text-foreground">{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Final CTA Section */}
            <section id="beneficios" className="py-20 bg-gray-50 dark:bg-gray-900/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                            Experimente sem compromisso
                        </h2>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
                            Teste todas as funcionalidades por 7 dias grátis. Cadastre suas informações de recebimento
                            e use a plataforma completa sem pagar nenhuma taxa durante o período de teste.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                        <Card className="p-6 bg-blue-50 dark:bg-blue-950/20 border-0 text-center">
                            <TrendingUp size={32} className="text-blue-600 mb-4 mx-auto" />
                            <div className="text-xl font-bold text-foreground mb-2">Moderno</div>
                            <div className="text-sm text-muted-foreground">Interface intuitiva e responsiva</div>
                        </Card>
                        <Card className="p-6 bg-green-50 dark:bg-green-950/20 border-0 text-center">
                            <Award size={32} className="text-green-600 mb-4 mx-auto" />
                            <div className="text-xl font-bold text-foreground mb-2">Completo</div>
                            <div className="text-sm text-muted-foreground">Tudo que você precisa integrado</div>
                        </Card>
                        <Card className="p-6 bg-purple-50 dark:bg-purple-950/20 border-0 text-center">
                            <Smartphone size={32} className="text-purple-600 mb-4 mx-auto" />
                            <div className="text-xl font-bold text-foreground mb-2">Mobile</div>
                            <div className="text-sm text-muted-foreground">Acesse de qualquer lugar</div>
                        </Card>
                        <Card className="p-6 bg-orange-50 dark:bg-orange-950/20 border-0 text-center">
                            <Clock size={32} className="text-orange-600 mb-4 mx-auto" />
                            <div className="text-xl font-bold text-foreground mb-2">Rápido</div>
                            <div className="text-sm text-muted-foreground">Configure em minutos</div>
                        </Card>
                    </div>

                    <div className="text-center">
                        <Button
                            size="lg"
                            className="bg-primary hover:bg-primary/90 text-primary-foreground px-12 py-6 text-xl mb-4"
                            onClick={openRegisterModal}
                        >
                            Começar Teste Gratuito
                        </Button>
                        <p className="text-sm text-muted-foreground">
                            ✓ 7 dias grátis • ✓ Sem taxas no período de teste • ✓ Cancele quando quiser
                        </p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white dark:bg-[#101727] px-4 sm:px-6 lg:px-8 border-t border-border">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center">
                            <Logo
                                variant="horizontal"
                                size="xl"
                                className="mr-4"
                            />
                            <span className="text-sm text-gray-600 dark:text-gray-300">
                                © 2025 Kiba for pets. Todos os direitos reservados.
                            </span>
                        </div>
                        <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-300">
                            <a href="#" className="hover:text-gray-900 dark:hover:text-white transition-colors">Privacidade</a>
                            <a href="#" className="hover:text-gray-900 dark:hover:text-white transition-colors">Termos</a>
                            <a href="#" className="hover:text-gray-900 dark:hover:text-white transition-colors">Suporte</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage; 