import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserCheck, Building } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import apiClient from '@/lib/api';
import type { AcceptInviteRequest, StaffInvite, ApiError } from '@/types/api';

interface AcceptInviteFormData {
    name: string;
    password: string;
    confirmPassword: string;
}

const AcceptInvite = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const [invite, setInvite] = useState<StaffInvite | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formData, setFormData] = useState<AcceptInviteFormData>({
        name: '',
        password: '',
        confirmPassword: ''
    });

    useEffect(() => {
        if (token) {
            loadInviteDetails();
        }
    }, [token]);

    const loadInviteDetails = async () => {
        try {
            setIsLoading(true);
            const inviteDetails = await apiClient.getInviteDetails(token!);
            setInvite(inviteDetails);
            setFormData(prev => ({
                ...prev,
                name: inviteDetails.name
            }));
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Convite inválido ou expirado');
            navigate('/login');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name || !formData.password || !formData.confirmPassword) {
            toast.error('Todos os campos são obrigatórios');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            toast.error('As senhas não coincidem');
            return;
        }

        if (formData.password.length < 6) {
            toast.error('A senha deve ter pelo menos 6 caracteres');
            return;
        }

        try {
            setIsSubmitting(true);

            const acceptData: AcceptInviteRequest = {
                token: token!,
                password: formData.password,
                name: formData.name
            };

            await apiClient.acceptStaffInvite(acceptData);
            toast.success('Convite aceito com sucesso! Faça login para acessar sua conta.');
            navigate('/');
        } catch (error: any) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao aceitar convite');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getRoleDisplayName = (role: string) => {
        const roleMap: Record<string, string> = {
            'driver': 'Motorista',
            'groomer': 'Tosador',
            'veterinarian': 'Veterinário',
            'receptionist': 'Recepcionista',
            'manager': 'Gerente'
        };
        return roleMap[role] || role;
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Carregando convite...</p>
                </div>
            </div>
        );
    }

    if (!invite) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                        Convite não encontrado
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        Este convite pode ter expirado ou já foi utilizado.
                    </p>
                    <Button onClick={() => navigate('/')}>
                        Ir para a Página Inicial
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-950/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <UserCheck className="w-8 h-8 text-blue-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            Aceitar Convite
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                            Você foi convidado para se juntar à equipe
                        </p>
                    </div>

                    {/* Invite Details */}
                    <div className="bg-blue-50 dark:bg-blue-950/10 rounded-lg p-4 mb-6">
                        <div className="flex items-center gap-3 mb-3">
                            <Building className="w-5 h-5 text-blue-600" />
                            <div>
                                <p className="font-semibold text-gray-900 dark:text-white">
                                    {invite.business?.name}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Função: {getRoleDisplayName(invite.role)}
                                </p>
                            </div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Email: {invite.email}
                        </p>
                    </div>

                    {/* Accept Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                Nome Completo *
                            </Label>
                            <Input
                                id="name"
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Seu nome completo"
                                className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                required
                                disabled={isSubmitting}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                Senha *
                            </Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    placeholder="Mínimo 6 caracteres"
                                    className="w-full h-12 px-4 pr-12 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                    required
                                    disabled={isSubmitting}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                    disabled={isSubmitting}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                Confirmar Senha *
                            </Label>
                            <div className="relative">
                                <Input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    placeholder="Repita sua senha"
                                    className="w-full h-12 px-4 pr-12 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                    required
                                    disabled={isSubmitting}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                    disabled={isSubmitting}
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    <span>Aceitando convite...</span>
                                </div>
                            ) : (
                                'Aceitar Convite'
                            )}
                        </Button>
                    </form>

                    {/* Footer */}
                    <div className="text-center mt-6">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Ao aceitar este convite, você concorda em fazer parte da equipe
                        </p>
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

export default AcceptInvite; 