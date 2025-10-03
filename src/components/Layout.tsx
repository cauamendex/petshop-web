import { Outlet } from 'react-router-dom';
import { useLocation, Link } from 'react-router-dom';
import { useState } from 'react';
import { NotificationDropdown } from '@/components/NotificationDropdown';
import { useNavigate } from 'react-router-dom';
import {
    MessageCircle,
    LayoutDashboard,
    Calendar,
    Plus,
    CreditCard,
    Star,
    FileText,
    Settings,
    User,
    Users,
    Car,
    Bell,
    Search,
    ChevronDown,
    LogOut,
    Menu,
    Sun,
    Moon,Shield,
    ChevronRight,
    Building2,
    Flag,
    MessageSquareReply,
    X
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from 'next-themes';
import { getColorFromName, getInitials } from '@/utils/colorUtils';
import Logo from '@/components/Logo';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';



const Layout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [adminOpen, setAdminOpen] = useState(false);
    const { theme, setTheme } = useTheme();
    const {
        business,
        staff,
        staffBusiness,
        userType,
        logout,
        hasPermission,
        isBusinessAuthenticated,
        isStaffAuthenticated
    } = useAuth();

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handleProfileClick = () => {
        if (userType === 'business') {
            navigate('/app/settings');
        } else {
            navigate('/app/profile');
        }
    };

    const handleSettingsClick = () => {
        navigate('/app/settings');
    };

    // Get current user data based on type
    const getCurrentUser = () => {
        if (userType === 'business' && business) {
            return {
                name: business.name,
                ownerName: business.ownerName,
                logo: business.logo,
                type: 'Negócio'
            };
        } else if (userType === 'staff' && staff && staffBusiness) {
            return {
                name: staff.name,
                ownerName: staffBusiness.name,
                logo: staffBusiness.logo,
                type: getRoleDisplayName(staff.role)
            };
        }
        return null;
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

    // Define menu items based on user type and permissions
    const getMenuItems = () => {
        if (userType === 'business') {
            // Business owner sees all menu items except profile (now integrated in settings)
            return [
                { name: 'Dashboard', path: '/app', icon: LayoutDashboard, permission: null },
                { name: 'Agenda', path: '/app/agenda', icon: Calendar, permission: null },
                { name: 'Serviços', path: '/app/services', icon: Plus, permission: null },
                { name: 'Finanças', path: '/app/finances', icon: CreditCard, permission: null }, // Temporarily hidden
                { name: 'Histórico', path: '/app/bookings', icon: FileText, permission: null },
                { name: 'Transportes', path: '/app/transport', icon: Car, permission: null },
                { name: 'Funcionários', path: '/app/staff', icon: Users, permission: null },
                { name: 'Reviews', path: '/app/reviews', icon: Star, permission: null },
                { name: 'Configurações', path: '/app/settings', icon: Settings, permission: null },
                { name: 'Solicitação & Feedback', path: '/app/request-feedback', icon: MessageCircle, permission: null },
            ];
        } else if (userType === 'staff') {
            // Staff sees menu items based on permissions
            const items = [];

            // Transport dashboard for staff with driver access
            if (hasPermission('transport_access')) {
                items.push({ name: 'Transportes', path: '/app/transport', icon: Car, permission: 'transport_access' });
            }

            // Common items based on permissions
            if (hasPermission('view_appointments')) {
                items.push({ name: 'Agenda', path: '/app/agenda', icon: Calendar, permission: 'view_appointments' });
            }

            if (hasPermission('view_services')) {
                items.push({ name: 'Serviços', path: '/app/services', icon: Plus, permission: 'view_services' });
            }

            // if (hasPermission('view_finances')) {
            //     items.push({ name: 'Finanças', path: '/app/finances', icon: CreditCard, permission: 'view_finances' });
            // } // Temporarily hidden

            if (hasPermission('view_bookings')) {
                items.push({ name: 'Histórico', path: '/app/bookings', icon: FileText, permission: 'view_bookings' });
            }

            if (hasPermission('view_clients')) {
                items.push({ name: 'Clientes', path: '/app/clients', icon: Users, permission: 'view_clients' });
            }

            // Always show profile for staff (they don't have access to business settings)
            items.push({ name: 'Perfil', path: '/app/profile', icon: User, permission: null });

            return items;
        }

        return [];
    };

    const menuItems = getMenuItems();
    const currentUser = getCurrentUser();
    const notices = [
        {
            title: "Sistema Atualizado",
            message: "Dashboard conectado com dados reais",
        },
        {
            title: "Nova notificacao",
            message: "bla bla bla",
        },
    ];

    return (
        <SidebarProvider>
            <Sidebar className="bg-white dark:bg-gray-900 border-r border-border">
                <SidebarHeader className="bg-white dark:bg-gray-900">
                    <div className="flex items-center space-x-3 px-2 py-2">
                        <Logo size="md" />
                        <div className="group-data-[collapsible=icon]:hidden">
                            <h1 className="text-md font-bold text-foreground">
                                Portal do negócio
                            </h1>
                        </div>
                    </div>
                </SidebarHeader>

                <SidebarContent className="bg-white dark:bg-gray-900">
                    <SidebarGroup>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {menuItems.map((item) => {
                                    const isActive = location.pathname === item.path;
                                    const Icon = item.icon;

                                    return (
                                        <SidebarMenuItem key={item.name}>
                                            <SidebarMenuButton
                                                asChild
                                                isActive={isActive}
                                                className="text-foreground hover:bg-muted hover:text-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                                            >
                                                <Link to={item.path}>
                                                    <Icon />
                                                    <span>{item.name}</span>
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        onClick={() => setAdminOpen((prev) => !prev)}
                                        className="w-full flex justify-between items-center text-foreground hover:bg-muted hover:text-foreground"
                                    >
                                        <span className="flex items-center gap-2">
                                        <Shield size={20} />
                                        <span>Admin</span>
                                        </span>
                                        {adminOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                    </SidebarMenuButton>
          
                                   {adminOpen && (
                                            <div className="mt-2 space-y-1">
                                                <SidebarMenuItem>
                                                <SidebarMenuButton
                                                    asChild
                                                    isActive={location.pathname.startsWith('/app/admin/business-approval')}
                                                    className="text-foreground hover:bg-muted hover:text-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground ml-6"
                                                >
                                                    <Link to="/app/admin/business-approval" className="flex items-center gap-2">
                                                    <Building2 size={16} />
                                                    <span>Aprovação de Empresas</span>
                                                    </Link>
                                                </SidebarMenuButton>
                                                </SidebarMenuItem>
                                                <SidebarMenuItem>
                                                <SidebarMenuButton
                                                    asChild
                                                    isActive={location.pathname.startsWith('/app/admin/review-moderation')}
                                                    className="text-foreground hover:bg-muted hover:text-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground ml-6"
                                                >
                                                    <Link to="/app/admin/review-moderation" className="flex items-center gap-2">
                                                    <Flag size={16} />
                                                    <span>Moderação de Avaliações</span>
                                                    </Link>
                                                </SidebarMenuButton>
                                                </SidebarMenuItem>

                                                <SidebarMenuItem>
                                                <SidebarMenuButton
                                                    asChild
                                                    isActive={location.pathname.startsWith('/app/admin/answer-feedbacks')}
                                                    className="text-foreground hover:bg-muted hover:text-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground ml-6"
                                                >
                                                    <Link to="/app/admin/answer-feedbacks" className="flex items-center gap-2">
                                                    <MessageSquareReply size={16} />
                                                    <span>Responder Feedbacks</span>
                                                    </Link>
                                                </SidebarMenuButton>
                                                </SidebarMenuItem>
                                                  <SidebarMenuItem>
                                                    <SidebarMenuButton
                                                        asChild
                                                        isActive={location.pathname.startsWith('/app/admin/notifications')}
                                                        className="text-foreground hover:bg-muted hover:text-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground ml-6"
                                                >
                                                        <Link to="/app/admin/notifications" className="flex items-center gap-2">
                                                        <Bell size={16} />
                                                        <span>Notificações</span>
                                                        </Link>
                                                    </SidebarMenuButton>
                                                    </SidebarMenuItem>
                                            </div>
                                            )}
                                    </SidebarMenuItem>

                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>

                <SidebarFooter className="bg-white dark:bg-gray-900">
                    <div className="flex items-center space-x-3 px-2 py-2">
                        {userType === 'business' && business ? (
                            <>
                                <div className={`w-2 h-2 rounded-full ${business.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                <div className="group-data-[collapsible=icon]:hidden">
                                    <p className="text-xs font-medium text-foreground">
                                        {business.isActive ? 'Online' : 'Offline'}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {business.isActive ? 'Pronto para agendamentos' : 'Configure seu negócio'}
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <div className="group-data-[collapsible=icon]:hidden">
                                    <p className="text-xs font-medium text-foreground">Online</p>
                                    <p className="text-xs text-muted-foreground">
                                        Disponível para trabalho
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </SidebarFooter>
            </Sidebar>

            <SidebarInset>
                {/* Mobile-friendly header */}
                <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
                    <SidebarTrigger className="-ml-1" />



                    {/* Right side */}
                    <div className="flex items-center gap-2 ml-auto">
                        {/* Notifications */}
                        <NotificationDropdown notices={notices} />


                        {/* Theme Toggle */}
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className="relative"
                            aria-label="Alternar tema"
                        >
                            {theme === 'dark' ? (
                                <Sun size={16} />
                            ) : (
                                <Moon size={16} />
                            )}
                        </Button>

                        {/* Profile dropdown */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="flex items-center gap-2 px-2">
                                    {/* Logo ou Avatar com iniciais */}
                                    {currentUser?.logo ? (
                                        <img
                                            src={currentUser.logo}
                                            alt="Logo"
                                            className="w-8 h-8 rounded-full object-cover border border-border"
                                        />
                                    ) : (
                                        <div
                                            className="w-8 h-8 rounded-md flex items-center justify-center"
                                            style={{
                                                backgroundColor: currentUser?.name ? getColorFromName(currentUser.name) : '#8B5CF6'
                                            }}
                                        >
                                            <span className="text-white font-medium text-xs">
                                                {currentUser?.name ? getInitials(currentUser.name) : 'K'}
                                            </span>
                                        </div>
                                    )}
                                    <div className="text-left hidden md:block">
                                        <p className="text-sm font-medium text-foreground">
                                            {currentUser?.name || 'Carregando'}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {currentUser?.type} • {currentUser?.ownerName || 'Carregando'}
                                        </p>
                                    </div>
                                    <ChevronDown size={14} className="text-muted-foreground hidden md:block" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuItem onClick={handleProfileClick}>
                                    <User size={16} />
                                    <span>{userType === 'business' ? 'Configurações' : 'Perfil'}</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                                    <LogOut size={16} />
                                    <span>Sair</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* Main content */}
                <main className="flex-1 p-4 md:p-6 overflow-auto">
                    <Outlet />
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
};

export default Layout;
