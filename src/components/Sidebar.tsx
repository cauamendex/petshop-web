import { useLocation, Link } from 'react-router-dom';
import {
    LayoutDashboard,
    Calendar,
    Wrench,
    CreditCard,
    Star,
    FileText,
    Settings,
    User,
    Plus,
    Car
} from 'lucide-react';
import { useTheme } from 'next-themes';
import logoLight from '@/assets/logo_light.png';
import logoDark from '@/assets/logo_dark.png';

const Sidebar = () => {
    const location = useLocation();
    const { theme } = useTheme();

    const menuItems = [
        { name: 'Dashboard', path: '/app', icon: LayoutDashboard },
        { name: 'Agenda', path: '/app/agenda', icon: Calendar },
        { name: 'Serviços', path: '/app/services', icon: Plus },
        { name: 'Finanças', path: '/app/finances', icon: CreditCard },
        { name: 'Agendamentos', path: '/app/bookings', icon: FileText },
        { name: 'Transportes', path: '/app/transport', icon: Car },
        { name: 'Perfil', path: '/app/profile', icon: User },
        { name: 'Reviews', path: '/app/reviews', icon: Star },
        { name: 'Configurações', path: '/app/settings', icon: Settings },
    ];

    return (
        <div className="w-64 bg-white dark:bg-gray-900 shadow-lg border-r border-border flex flex-col">
            {/* Logo */}
            <div className="p-6 border-b border-border bg-white dark:bg-gray-900">
                <div className="flex items-center space-x-3">
                    <img
                        src={theme === 'dark' ? logoDark : logoLight}
                        alt="Kiba Logo"
                        className="h-10 w-auto"
                    />
                    <div>
                        <h1 className="text-xl font-bold text-foreground">For business</h1>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 bg-white dark:bg-gray-900">
                <ul className="space-y-2">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        const Icon = item.icon;

                        return (
                            <li key={item.name}>
                                <Link
                                    to={item.path}
                                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                        ? 'bg-primary text-primary-foreground'
                                        : 'text-foreground hover:bg-muted hover:text-foreground'
                                        }`}
                                >
                                    <Icon size={20} />
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-border bg-white dark:bg-gray-900">
                <div className="flex items-center space-x-3 px-4 py-2">
                    <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-foreground">Online</p>
                        <p className="text-xs text-muted-foreground">Ready for bookings</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;