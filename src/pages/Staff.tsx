import React, { useState, useEffect } from 'react';
import { Plus, Users, Mail, Edit2, Trash2, UserCheck, UserX, Clock, Shield } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import apiClient from '@/lib/api';
import {
    StaffRole,
    StaffStatus,
    StaffPermission,
    InviteStatus
} from '@/types/api';

import type {
    Staff,
    StaffInvite,
    CreateStaffInviteRequest,
    UpdateStaffRequest,
    ApiError
} from '@/types/api';

interface StaffFormData {
    name: string;
    email: string;
    role: StaffRole | '';
    permissions: StaffPermission[];
}

// Unified type for staff and invites
type StaffMember = (Staff & { type: 'staff' }) | (StaffInvite & { type: 'invite' });

const StaffManagement = () => {
    const [staff, setStaff] = useState<Staff[]>([]);
    const [invites, setInvites] = useState<StaffInvite[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState<StaffFormData>({
        name: '',
        email: '',
        role: '',
        permissions: []
    });

    const roles = Object.values(StaffRole);
    const permissions = Object.values(StaffPermission);

    // Load staff and invites on mount
    useEffect(() => {
        loadStaffData();
    }, []);

    const loadStaffData = async () => {
        try {
            setIsLoading(true);
            const [staffResponse, invitesResponse] = await Promise.all([
                apiClient.getStaff(),
                apiClient.getStaffInvites()
            ]);
            setStaff(staffResponse);
            setInvites(invitesResponse);
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao carregar dados dos funcionários');
        } finally {
            setIsLoading(false);
        }
    };

    // Combine staff and pending invites into a single list
    // Only show pending invites that haven't been accepted yet
    const pendingInvites = invites.filter(invite => invite.status === InviteStatus.PENDING);
    const allMembers: StaffMember[] = [
        ...staff.map(s => ({ ...s, type: 'staff' as const })),
        ...pendingInvites.map(i => ({ ...i, type: 'invite' as const }))
    ];

    const resetForm = () => {
        setFormData({
            name: '',
            email: '',
            role: '',
            permissions: []
        });
        setEditingStaff(null);
    };

    const handleAddStaff = () => {
        resetForm();
        setIsDialogOpen(true);
    };

    const handleEditStaff = (staffMember: Staff) => {
        setEditingStaff(staffMember);
        setFormData({
            name: staffMember.name,
            email: staffMember.email,
            role: staffMember.role,
            permissions: staffMember.permissions
        });
        setIsDialogOpen(true);
    };

    const handleSaveStaff = async () => {
        if (!formData.name || !formData.email || !formData.role) {
            toast.error('Nome, email e função são obrigatórios');
            return;
        }

        try {
            setIsSubmitting(true);

            if (editingStaff) {
                // Update existing staff
                const updateData: UpdateStaffRequest = {
                    name: formData.name,
                    role: formData.role as StaffRole,
                    permissions: formData.permissions
                };

                await apiClient.updateStaff(editingStaff.id, updateData);
                toast.success('Funcionário atualizado com sucesso!');
            } else {
                // Create new staff invite
                const inviteData: CreateStaffInviteRequest = {
                    name: formData.name,
                    email: formData.email,
                    role: formData.role as StaffRole,
                    permissions: formData.permissions
                };

                await apiClient.createStaffInvite(inviteData);
                toast.success('Convite enviado com sucesso!');
            }

            setIsDialogOpen(false);
            resetForm();
            await loadStaffData();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao salvar funcionário');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleStaffStatus = async (staffMember: Staff) => {
        try {
            const newStatus = staffMember.status === StaffStatus.ACTIVE ? StaffStatus.INACTIVE : StaffStatus.ACTIVE;
            await apiClient.updateStaff(staffMember.id, { status: newStatus });
            toast.success(`Funcionário ${newStatus === StaffStatus.ACTIVE ? 'ativado' : 'desativado'} com sucesso!`);
            await loadStaffData();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao alterar status do funcionário');
        }
    };

    const handleCancelInvite = async (invite: StaffInvite) => {
        try {
            await apiClient.cancelStaffInvite(invite.id);
            toast.success('Convite cancelado com sucesso!');
            await loadStaffData();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao cancelar convite');
        }
    };

    const handleResendInvite = async (invite: StaffInvite) => {
        try {
            await apiClient.resendStaffInvite(invite.id);
            toast.success('Convite reenviado com sucesso!');
            await loadStaffData();
        } catch (error) {
            const apiError = error as ApiError;
            toast.error(apiError.message || 'Erro ao reenviar convite');
        }
    };

    const getRoleDisplayName = (role: StaffRole) => {
        const roleMap = {
            [StaffRole.DRIVER]: 'Motorista',
            [StaffRole.GROOMER]: 'Tosador',
            [StaffRole.VETERINARIAN]: 'Veterinário',
            [StaffRole.RECEPTIONIST]: 'Recepcionista',
            [StaffRole.MANAGER]: 'Gerente'
        };
        return roleMap[role] || role;
    };

    const getStatusColor = (status: StaffStatus | InviteStatus) => {
        switch (status) {
            case StaffStatus.ACTIVE:
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            case StaffStatus.INACTIVE:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
            case InviteStatus.PENDING:
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            case InviteStatus.ACCEPTED:
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            case InviteStatus.EXPIRED:
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            case InviteStatus.CANCELLED:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
        }
    };

    const getStatusDisplayName = (status: StaffStatus | InviteStatus) => {
        switch (status) {
            case StaffStatus.ACTIVE:
                return 'Ativo';
            case StaffStatus.INACTIVE:
                return 'Inativo';
            case InviteStatus.PENDING:
                return 'Convite Pendente';
            case InviteStatus.ACCEPTED:
                return 'Convite Aceito';
            case InviteStatus.EXPIRED:
                return 'Convite Expirado';
            case InviteStatus.CANCELLED:
                return 'Convite Cancelado';
            default:
                return status;
        }
    };

    const getPermissionDisplayName = (permission: StaffPermission) => {
        const permissionMap: Record<StaffPermission, string> = {
            [StaffPermission.VIEW_APPOINTMENTS]: 'Ver Agendamentos',
            [StaffPermission.MANAGE_APPOINTMENTS]: 'Gerenciar Agendamentos',
            [StaffPermission.VIEW_CLIENTS]: 'Ver Clientes',
            [StaffPermission.MANAGE_CLIENTS]: 'Gerenciar Clientes',
            [StaffPermission.VIEW_SERVICES]: 'Ver Serviços',
            [StaffPermission.MANAGE_SERVICES]: 'Gerenciar Serviços',
            [StaffPermission.VIEW_FINANCES]: 'Ver Finanças',
            [StaffPermission.MANAGE_STAFF]: 'Gerenciar Pessoal',
            [StaffPermission.TRANSPORT_ACCESS]: 'Acesso a Transportes'
        };
        return permissionMap[permission] || permission;
    };

    const getDefaultPermissions = (role: StaffRole): StaffPermission[] => {
        switch (role) {
            case StaffRole.DRIVER:
                return [StaffPermission.TRANSPORT_ACCESS, StaffPermission.VIEW_APPOINTMENTS];
            case StaffRole.RECEPTIONIST:
                return [StaffPermission.VIEW_APPOINTMENTS, StaffPermission.MANAGE_APPOINTMENTS, StaffPermission.VIEW_CLIENTS];
            case StaffRole.MANAGER:
                return Object.values(StaffPermission);
            default:
                return [StaffPermission.VIEW_APPOINTMENTS];
        }
    };

    const handleRoleChange = (role: StaffRole) => {
        setFormData({
            ...formData,
            role,
            permissions: getDefaultPermissions(role)
        });
    };

    const handlePermissionChange = (permission: StaffPermission, checked: boolean) => {
        if (checked) {
            setFormData({
                ...formData,
                permissions: [...formData.permissions, permission]
            });
        } else {
            setFormData({
                ...formData,
                permissions: formData.permissions.filter(p => p !== permission)
            });
        }
    };

    const activeStaff = staff.filter(s => s.status === StaffStatus.ACTIVE).length;
    const totalStaff = staff.length; // Only count actual staff, not pending invites
    const pendingInvitesCount = pendingInvites.length;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Carregando funcionários...</p>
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
                        <Users className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                        Funcionários
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                        Gerencie funcionários e convites da sua equipe
                    </p>
                </div>
                <Button
                    onClick={handleAddStaff}
                    className="btn-mobile w-full sm:w-auto"
                >
                    <Plus size={16} />
                    <span className="text-sm">Convidar Funcionário</span>
                </Button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
                <div className="card-mobile">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-muted-foreground">Funcionários Ativos</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground truncate">
                                {activeStaff}
                            </p>
                        </div>
                        <UserCheck className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-green-500 flex-shrink-0" />
                    </div>
                </div>

                <div className="card-mobile">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-muted-foreground">Convites Pendentes</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground truncate">
                                {pendingInvitesCount}
                            </p>
                        </div>
                        <Clock className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-yellow-500 flex-shrink-0" />
                    </div>
                </div>

                <div className="card-mobile">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total de Funcionários</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground truncate">
                                {totalStaff}
                            </p>
                        </div>
                        <Users className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-blue-500 flex-shrink-0" />
                    </div>
                </div>
            </div>

            {/* Staff Content */}
            <div className="card-mobile">
                {allMembers.length === 0 ? (
                    <div className="text-center py-8 sm:py-12">
                        <Users className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">
                            Nenhum funcionário cadastrado
                        </h3>
                        <p className="text-muted-foreground mb-4 text-sm sm:text-base">
                            Comece convidando seu primeiro funcionário
                        </p>
                        <Button onClick={handleAddStaff} className="btn-mobile">
                            <Plus size={16} />
                            <span className="text-sm">Convidar Primeiro Funcionário</span>
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* Mobile Cards View */}
                        <div className="block sm:hidden space-y-3">
                            {allMembers.map((member) => {
                                const isPendingInvite = member.type === 'invite' && member.status === InviteStatus.PENDING;

                                return (
                                    <div
                                        key={`${member.type}-${member.id}`}
                                        className={`border border-border rounded-lg p-4 ${isPendingInvite ? 'opacity-60 bg-gray-50 dark:bg-gray-800/50' : ''}`}
                                    >
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1 min-w-0">
                                                <h3 className={`font-semibold text-base truncate ${isPendingInvite ? 'text-muted-foreground' : ''}`}>
                                                    {member.name}
                                                </h3>
                                                <p className={`text-sm truncate ${isPendingInvite ? 'text-muted-foreground/70' : 'text-muted-foreground'}`}>
                                                    {member.email}
                                                </p>
                                                <p className={`text-sm ${isPendingInvite ? 'text-muted-foreground/70' : 'text-muted-foreground'}`}>
                                                    {getRoleDisplayName(member.role)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2 ml-2">
                                                {member.type === 'staff' ? (
                                                    <>
                                                        <button
                                                            onClick={() => handleToggleStaffStatus(member)}
                                                            className="p-1"
                                                            title={member.status === StaffStatus.ACTIVE ? 'Desativar' : 'Ativar'}
                                                        >
                                                            {member.status === StaffStatus.ACTIVE ? (
                                                                <UserX className="w-5 h-5 text-red-500" />
                                                            ) : (
                                                                <UserCheck className="w-5 h-5 text-green-500" />
                                                            )}
                                                        </button>
                                                        <button
                                                            onClick={() => handleEditStaff(member)}
                                                            className="p-1 text-muted-foreground hover:text-foreground"
                                                            title="Editar funcionário"
                                                        >
                                                            <Edit2 size={16} />
                                                        </button>
                                                    </>
                                                ) : (
                                                    member.status === InviteStatus.PENDING && (
                                                        <>
                                                            <button
                                                                onClick={() => handleResendInvite(member)}
                                                                className="p-1 text-blue-500/70"
                                                                title="Reenviar convite"
                                                            >
                                                                <Mail size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleCancelInvite(member)}
                                                                className="p-1 text-red-500/70"
                                                                title="Cancelar convite"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </>
                                                    )
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <Badge className={`${getStatusColor(member.status)} text-xs ${isPendingInvite ? 'opacity-70' : ''}`}>
                                                {getStatusDisplayName(member.status)}
                                            </Badge>
                                            {member.type === 'staff' && (
                                                <div className="flex items-center gap-1">
                                                    <Shield size={12} />
                                                    <span className="text-xs text-muted-foreground">
                                                        {member.permissions.length} permissões
                                                    </span>
                                                </div>
                                            )}
                                            {isPendingInvite && (
                                                <span className="text-xs text-muted-foreground/70 italic">
                                                    Aguardando aceite
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Desktop Table View */}
                        <div className="hidden sm:block overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="text-sm">Nome</TableHead>
                                        <TableHead className="text-sm">Email</TableHead>
                                        <TableHead className="text-sm">Função</TableHead>
                                        <TableHead className="text-sm">Status</TableHead>
                                        <TableHead className="text-sm">Permissões</TableHead>
                                        <TableHead className="text-sm">Ações</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {allMembers.map((member) => {
                                        const isPendingInvite = member.type === 'invite' && member.status === InviteStatus.PENDING;

                                        return (
                                            <TableRow
                                                key={`${member.type}-${member.id}`}
                                                className={isPendingInvite ? 'opacity-60 bg-gray-50/50 dark:bg-gray-800/30' : ''}
                                            >
                                                <TableCell className={`font-medium text-sm ${isPendingInvite ? 'text-muted-foreground' : ''}`}>
                                                    {member.name}
                                                    {isPendingInvite && (
                                                        <span className="ml-2 text-xs italic text-muted-foreground/70">
                                                            (Convite pendente)
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell className={`text-sm ${isPendingInvite ? 'text-muted-foreground/70' : ''}`}>
                                                    {member.email}
                                                </TableCell>
                                                <TableCell className={`text-sm ${isPendingInvite ? 'text-muted-foreground/70' : ''}`}>
                                                    {getRoleDisplayName(member.role)}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={`${getStatusColor(member.status)} text-xs ${isPendingInvite ? 'opacity-70' : ''}`}>
                                                        {getStatusDisplayName(member.status)}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    {member.type === 'staff' ? (
                                                        <div className="flex items-center gap-1">
                                                            <Shield size={12} />
                                                            <span>{member.permissions.length}</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted-foreground/70 italic text-xs">-</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {member.type === 'staff' ? (
                                                            <>
                                                                <button
                                                                    onClick={() => handleToggleStaffStatus(member)}
                                                                    className="p-1"
                                                                    title={member.status === StaffStatus.ACTIVE ? 'Desativar' : 'Ativar'}
                                                                >
                                                                    {member.status === StaffStatus.ACTIVE ? (
                                                                        <UserX className="w-4 h-4 text-red-500" />
                                                                    ) : (
                                                                        <UserCheck className="w-4 h-4 text-green-500" />
                                                                    )}
                                                                </button>
                                                                <button
                                                                    onClick={() => handleEditStaff(member)}
                                                                    className="p-1 text-muted-foreground hover:text-foreground"
                                                                    title="Editar funcionário"
                                                                >
                                                                    <Edit2 size={16} />
                                                                </button>
                                                            </>
                                                        ) : (
                                                            member.status === InviteStatus.PENDING && (
                                                                <>
                                                                    <button
                                                                        onClick={() => handleResendInvite(member)}
                                                                        className="p-1 text-blue-500/70 hover:text-blue-500"
                                                                        title="Reenviar convite"
                                                                    >
                                                                        <Mail size={16} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleCancelInvite(member)}
                                                                        className="p-1 text-red-500/70 hover:text-red-500"
                                                                        title="Cancelar convite"
                                                                    >
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                </>
                                                            )
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </>
                )}
            </div>

            {/* Staff Form Modal */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Users size={20} />
                            {editingStaff ? 'Editar Funcionário' : 'Convidar Funcionário'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingStaff
                                ? 'Atualize as informações do funcionário'
                                : 'Preencha os dados para enviar um convite'
                            }
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        {/* Nome */}
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-sm font-medium">
                                Nome Completo *
                            </Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Nome do funcionário"
                                className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                            />
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-sm font-medium">
                                Email *
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                placeholder="email@exemplo.com"
                                disabled={!!editingStaff}
                                className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
                            />
                        </div>

                        {/* Função */}
                        <div className="space-y-2">
                            <Label htmlFor="role" className="text-sm font-medium">
                                Função *
                            </Label>
                            <Select
                                value={formData.role}
                                onValueChange={(value) => handleRoleChange(value as StaffRole)}
                            >
                                <SelectTrigger className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900 dark:text-white">
                                    <SelectValue placeholder="Selecione a função" />
                                </SelectTrigger>
                                <SelectContent>
                                    {roles.map(role => (
                                        <SelectItem key={role} value={role} className="text-sm">
                                            {getRoleDisplayName(role)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Permissões */}
                        {formData.role && (
                            <div className="space-y-3">
                                <Label className="text-sm font-medium">
                                    Permissões
                                </Label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-lg p-3">
                                    {permissions.map(permission => (
                                        <div key={permission} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={permission}
                                                checked={formData.permissions.includes(permission)}
                                                onCheckedChange={(checked) => handlePermissionChange(permission, checked as boolean)}
                                            />
                                            <Label
                                                htmlFor={permission}
                                                className="text-sm font-normal cursor-pointer"
                                            >
                                                {getPermissionDisplayName(permission)}
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsDialogOpen(false)}
                            disabled={isSubmitting}
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleSaveStaff}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    {editingStaff ? 'Atualizando...' : 'Enviando...'}
                                </div>
                            ) : (
                                editingStaff ? 'Atualizar Funcionário' : 'Enviar Convite'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default StaffManagement; 