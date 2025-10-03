import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'react-hot-toast';
import apiClient from '@/lib/api';
import type { ResetPasswordRequest } from '@/types/api';

const ResetPassword = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [passwordChanged, setPasswordChanged] = useState(false);

    useEffect(() => {
        if (!token) {
            navigate('/login');
        }
    }, [token, navigate]);

    const validatePassword = (password: string) => {
        return password.length >= 6;
    };

    const getPasswordStrength = (password: string) => {
        let strength = 0;
        if (password.length >= 6) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        return strength;
    };

    const getStrengthColor = (strength: number) => {
        switch (strength) {
            case 0:
            case 1:
                return 'text-red-500';
            case 2:
                return 'text-yellow-500';
            case 3:
                return 'text-green-500';
            case 4:
            case 5:
                return 'text-green-600';
            default:
                return 'text-gray-400';
        }
    };

    const getStrengthText = (strength: number) => {
        switch (strength) {
            case 0:
            case 1:
                return 'Muito fraca';
            case 2:
                return 'Fraca';
            case 3:
                return 'Boa';
            case 4:
            case 5:
                return 'Muito forte';
            default:
                return '';
        }
    };

    const getStrengthBarColor = (strength: number) => {
        switch (strength) {
            case 0:
            case 1:
                return 'bg-red-500';
            case 2:
                return 'bg-yellow-500';
            case 3:
                return 'bg-green-500';
            case 4:
            case 5:
                return 'bg-green-600';
            default:
                return 'bg-gray-300';
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!password.trim()) {
            toast.error('Por favor, digite sua nova senha');
            return;
        }

        if (!validatePassword(password)) {
            toast.error('A senha deve ter pelo menos 6 caracteres');
            return;
        }

        if (password !== confirmPassword) {
            toast.error('As senhas não coincidem');
            return;
        }

        if (!token) {
            toast.error('Token inválido');
            return;
        }

        setIsLoading(true);
        try {
            const data: ResetPasswordRequest = {
                token,
                newPassword: password,
            };

            await apiClient.resetPassword(data);
            setPasswordChanged(true);
            toast.success('Senha redefinida com sucesso!');
            navigate('/');
        } catch (error: any) {
            console.error('Reset password error:', error);
            toast.error(error.message || 'Erro ao redefinir senha');
        } finally {
            setIsLoading(false);
        }
    };

    if (passwordChanged) {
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
                            Senha Redefinida!
                        </h1>

                        <p className="text-gray-600 dark:text-gray-400 mb-8">
                            Sua senha foi redefinida com sucesso.{'\n'}
                            Agora você pode fazer login com sua nova senha.
                        </p>

                        {/* Login Button */}
                        <Link to="/login">
                            <Button className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold">
                                Fazer Login
                            </Button>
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

    const passwordStrength = getPasswordStrength(password);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
                    {/* Header */}
                    <div className="flex items-center mb-6">
                        <Link
                            to="/"
                            className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                        >
                            Voltar para o Login
                        </Link>
                        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                            Redefinir senha
                        </h1>
                    </div>

                    {/* Title and Description */}
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            Nova senha
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            Digite sua nova senha. Ela deve ter pelo menos 6 caracteres.
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Password Input */}
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                Nova senha *
                            </Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Digite sua nova senha"
                                    className="pl-11 pr-11 h-12 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500"
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                    disabled={isLoading}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>

                            {/* Password Strength */}
                            {password.length > 0 && (
                                <div className="mt-2">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className={`text-sm font-medium ${getStrengthColor(passwordStrength)}`}>
                                            Força da senha: {getStrengthText(passwordStrength)}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                        <div
                                            className={`h-2 rounded-full transition-all duration-300 ${getStrengthBarColor(passwordStrength)}`}
                                            style={{ width: `${(passwordStrength / 5) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Confirm Password Input */}
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                Confirmar senha *
                            </Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                <Input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Confirme sua nova senha"
                                    className="pl-11 pr-11 h-12 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500"
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                    disabled={isLoading}
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>

                            {/* Password Match Indicator */}
                            {confirmPassword.length > 0 && (
                                <div className="mt-1">
                                    <span className={`text-sm font-medium ${password === confirmPassword ? 'text-green-600' : 'text-red-500'}`}>
                                        {password === confirmPassword ? '✓ Senhas coincidem' : '✗ Senhas não coincidem'}
                                    </span>
                                </div>
                            )}
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    <span>Redefinindo...</span>
                                </div>
                            ) : (
                                'Redefinir senha'
                            )}
                        </Button>
                    </form>

                    {/* Security Info */}
                    <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 rounded-r-lg">
                        <div className="flex items-start">
                            <div className="flex-shrink-0">
                                <div className="text-green-600 dark:text-green-400 text-sm font-semibold">
                                    🔒 Segurança
                                </div>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-green-700 dark:text-green-300">
                                    Após redefinir sua senha, você será automaticamente desconectado de todos os dispositivos por segurança.
                                </p>
                            </div>
                        </div>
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

export default ResetPassword; 