import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'react-hot-toast';
import apiClient from '@/lib/api';
import type { ForgotPasswordRequest } from '@/types/api';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    const validateEmail = (email: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email.trim()) {
            toast.error('Por favor, digite seu email');
            return;
        }

        if (!validateEmail(email)) {
            toast.error('Por favor, digite um email válido');
            return;
        }

        setIsLoading(true);
        try {
            const data: ForgotPasswordRequest = {
                email: email.trim(),
                userType: 'business'
            };

            await apiClient.forgotPassword(data);
            setEmailSent(true);
            toast.success('Email de recuperação enviado!');
        } catch (error: any) {
            console.error('Forgot password error:', error);
            toast.error(error.message || 'Erro ao enviar email de recuperação');
        } finally {
            setIsLoading(false);
        }
    };

    if (emailSent) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center">
                        {/* Success Icon */}
                        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
                        </div>

                        {/* Success Message */}
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                            Email Enviado!
                        </h1>

                        <p className="text-gray-600 dark:text-gray-400 mb-2">
                            Enviamos as instruções para redefinir sua senha para:
                        </p>

                        <p className="text-gray-900 dark:text-white font-semibold mb-6">
                            {email}
                        </p>

                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
                            Verifique sua caixa de entrada e spam. O link expira em 1 hora.
                        </p>

                        {/* Back to Login Button */}
                        <Link to="/" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-semibold">
                            Voltar para o Login
                        </Link>
                    </div>

                    {/* Footer */}
                    <div className="text-center mt-6">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            © 2025 Kiba. Todos os direitos reservados.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
                    {/* Header */}
                    <div className="flex items-center mb-6">
                        <Link
                            to="/login"
                            className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mr-4"
                        >
                            <ArrowLeft size={20} />
                        </Link>
                        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                            Esqueci minha senha
                        </h1>
                    </div>

                    {/* Title and Description */}
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            Recuperar senha
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            Digite seu email e enviaremos um link para redefinir sua senha.
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                Email *
                            </Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                <Input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Digite seu email"
                                    className="pl-11 pr-4 h-12 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    <span>Enviando...</span>
                                </div>
                            ) : (
                                'Enviar link de recuperação'
                            )}
                        </Button>
                    </form>

                    {/* Help Text */}
                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded-r-lg">
                        <div className="flex items-start">
                            <div className="flex-shrink-0">
                                <div className="text-blue-600 dark:text-blue-400 text-sm font-semibold">
                                    💡 Dica
                                </div>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-blue-700 dark:text-blue-300">
                                    Se você não receber o email em alguns minutos, verifique sua pasta de spam ou lixo eletrônico.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Back to Login Link */}
                    <div className="text-center mt-8">
                        <Link to="/" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-semibold">
                            Voltar para o Login
                        </Link>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-6">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        © 2025 Kiba. Todos os direitos reservados.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword; 