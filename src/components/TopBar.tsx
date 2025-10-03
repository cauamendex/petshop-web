import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, ChevronDown, LogOut, Settings, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from 'next-themes';
import { getColorFromName, getInitials } from '@/utils/colorUtils';

const TopBar = () => {
    const { business, logout } = useAuth();
    const { theme, setTheme } = useTheme();
    const navigate = useNavigate();
    const [showDropdown, setShowDropdown] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handleProfileClick = () => {
        navigate('/app/profile');
        setShowDropdown(false);
    };

    const handleSettingsClick = () => {
        navigate('/app/settings');
        setShowDropdown(false);
    };

    return (
        <header className="bg-card shadow-sm border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
                {/* Search */}
                <div className="flex-1 max-w-md">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
                        <input
                            type="text"
                            placeholder={'Buscar...'}
                            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                    </div>
                </div>

                {/* Right side */}
                <div className="flex items-center space-x-4">
                    {/* Theme Toggle */}
                    <button
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                        aria-label="Alternar tema"
                    >
                        {theme === 'dark' ? (
                            <Sun size={20} />
                        ) : (
                            <Moon size={20} />
                        )}
                    </button>

                    {/* Profile */}
                    <div className="relative">
                        <button
                            onClick={() => setShowDropdown(!showDropdown)}
                            className="flex items-center space-x-3 hover:bg-muted p-2 rounded-lg transition-colors"
                        >
                            <div className="text-right">
                                <p className="text-sm font-medium text-card-foreground">
                                    {business?.name || 'Carregando'}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {business?.ownerName || 'Carregando'}
                                </p>
                            </div>
                            {/* Logo ou Avatar com iniciais */}
                            {business?.logo ? (
                                <img
                                    src={business.logo}
                                    alt={'Logo'}
                                    className="w-10 h-10 rounded-full object-cover border border-border"
                                />
                            ) : (
                                <div
                                    className="w-10 h-10 rounded-full flex items-center justify-center border border-border"
                                    style={{
                                        backgroundColor: business?.name ? getColorFromName(business.name) : '#8B5CF6'
                                    }}
                                >
                                    <span className="text-white font-medium text-sm">
                                        {business?.name ? getInitials(business.name) : 'K'}
                                    </span>
                                </div>
                            )}
                            <ChevronDown size={16} className="text-muted-foreground" />
                        </button>

                        {/* Dropdown Menu */}
                        {showDropdown && (
                            <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-50">
                                <div className="p-2">
                                    <button
                                        onClick={handleProfileClick}
                                        className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-md transition-colors"
                                    >
                                        <User size={16} />
                                        <span>Perfil</span>
                                    </button>
                                    <button
                                        onClick={handleSettingsClick}
                                        className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-md transition-colors"
                                    >
                                        <Settings size={16} />
                                        <span>Configurações</span>
                                    </button>
                                    <hr className="my-1 border-border" />
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                    >
                                        <LogOut size={16} />
                                        <span>Sair</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Click outside to close dropdown */}
            {showDropdown && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowDropdown(false)}
                />
            )}
        </header>
    );
};

export default TopBar;