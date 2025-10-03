import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { toast } from 'react-hot-toast';
import apiClient from '@/lib/api';
import type { Business, BusinessLoginRequest, BusinessRegisterRequest, StaffAuthResponse, ApiError } from '@/types/api';

interface AuthContextType {
    // Business auth
    business: Business | null;
    isBusinessAuthenticated: boolean;

    // Staff auth
    staff: any | null;
    staffBusiness: Business | null;
    staffPermissions: string[];
    isStaffAuthenticated: boolean;

    // General auth state
    isAuthenticated: boolean;
    isLoading: boolean;
    userType: 'business' | 'staff' | null;

    // Business actions
    login: (credentials: BusinessLoginRequest) => Promise<void>;
    register: (data: BusinessRegisterRequest) => Promise<void>;

    // Staff actions
    staffLogin: (credentials: { email: string; password: string }) => Promise<void>;

    // General actions
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;

    // Permission check
    hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    // Business state
    const [business, setBusiness] = useState<Business | null>(null);
    const [isBusinessAuthenticated, setIsBusinessAuthenticated] = useState(false);

    // Staff state
    const [staff, setStaff] = useState<any | null>(null);
    const [staffBusiness, setStaffBusiness] = useState<Business | null>(null);
    const [staffPermissions, setStaffPermissions] = useState<string[]>([]);
    const [isStaffAuthenticated, setIsStaffAuthenticated] = useState(false);

    // General state
    const [isLoading, setIsLoading] = useState(true);
    const [userType, setUserType] = useState<'business' | 'staff' | null>(null);

    // Computed values
    const isAuthenticated = isBusinessAuthenticated || isStaffAuthenticated;

    const checkAuth = async () => {
        setIsLoading(true);
        try {
            // Check for staff token first
            const staffToken = localStorage.getItem('staff_token');
            if (staffToken) {
                const staffData = localStorage.getItem('staff_data');
                const businessData = localStorage.getItem('staff_business');
                const permissions = localStorage.getItem('staff_permissions');

                if (staffData && businessData && permissions) {
                    setStaff(JSON.parse(staffData));
                    setStaffBusiness(JSON.parse(businessData));
                    setStaffPermissions(JSON.parse(permissions));
                    setIsStaffAuthenticated(true);
                    setUserType('staff');
                    apiClient.setToken(staffToken, true);
                    return;
                }
            }

            // Check for business token
            const businessToken = localStorage.getItem('business_token');
            if (businessToken) {
                apiClient.setToken(businessToken, false);
                const businessProfile = await apiClient.getProfile();
                setBusiness(businessProfile);
                setIsBusinessAuthenticated(true);
                setUserType('business');

                // Store business data
                localStorage.setItem('business_data', JSON.stringify(businessProfile));
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            // Clear invalid tokens
            clearAuthData();
        } finally {
            setIsLoading(false);
        }
    };

    const clearAuthData = () => {
        // Clear business data
        setBusiness(null);
        setIsBusinessAuthenticated(false);

        // Clear staff data
        setStaff(null);
        setStaffBusiness(null);
        setStaffPermissions([]);
        setIsStaffAuthenticated(false);

        // Clear general state
        setUserType(null);

        // Clear localStorage
        localStorage.removeItem('business_token');
        localStorage.removeItem('business_data');
        localStorage.removeItem('staff_token');
        localStorage.removeItem('staff_data');
        localStorage.removeItem('staff_business');
        localStorage.removeItem('staff_permissions');

        // Clear API client token
        apiClient.clearToken();
    };

    const login = async (credentials: BusinessLoginRequest) => {
        try {
            const response = await apiClient.login(credentials);

            apiClient.setToken(response.token, false);
            setBusiness(response.business);
            setIsBusinessAuthenticated(true);
            setUserType('business');

            // Store in localStorage
            localStorage.setItem('business_token', response.token);
            localStorage.setItem('business_data', JSON.stringify(response.business));

            toast.success('Login realizado com sucesso!');
        } catch (error: any) {
            toast.error(error.message || 'Erro ao fazer login');
            throw new Error(error.message || 'Erro ao fazer login');
        }
    };

    const register = async (data: BusinessRegisterRequest) => {
        try {
            const response = await apiClient.register(data);

            apiClient.setToken(response.token, false);
            setBusiness(response.business);
            setIsBusinessAuthenticated(true);
            setUserType('business');

            // Store in localStorage
            localStorage.setItem('business_token', response.token);
            localStorage.setItem('business_data', JSON.stringify(response.business));

            toast.success('Conta criada com sucesso!');
        } catch (error: any) {
            toast.error(error.message || 'Erro ao criar conta');
            throw new Error(error.message || 'Erro ao criar conta');
        }
    };

    const staffLogin = async (credentials: { email: string; password: string }) => {
        try {
            const response = await apiClient.staffLogin(credentials);

            apiClient.setToken(response.token, true);
            setStaff(response.staff);
            setStaffBusiness(response.business);
            setStaffPermissions(response.permissions);
            setIsStaffAuthenticated(true);
            setUserType('staff');

            // Store in localStorage
            localStorage.setItem('staff_token', response.token);
            localStorage.setItem('staff_data', JSON.stringify(response.staff));
            localStorage.setItem('staff_business', JSON.stringify(response.business));
            localStorage.setItem('staff_permissions', JSON.stringify(response.permissions));

            toast.success('Login realizado com sucesso!');
        } catch (error: any) {
            toast.error(error.message || 'Erro ao fazer login');
            throw new Error(error.message || 'Erro ao fazer login');
        }
    };

    const logout = async () => {
        try {
            await apiClient.logout();
            toast.success('Logout realizado com sucesso!');
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            clearAuthData();
        }
    };

    const hasPermission = (permission: string): boolean => {
        if (userType === 'business') {
            return true; // Business owners have all permissions
        }

        if (userType === 'staff') {
            return staffPermissions.includes(permission);
        }

        return false;
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const value: AuthContextType = {
        // Business auth
        business,
        isBusinessAuthenticated,

        // Staff auth
        staff,
        staffBusiness,
        staffPermissions,
        isStaffAuthenticated,

        // General auth state
        isAuthenticated,
        isLoading,
        userType,

        // Business actions
        login,
        register,

        // Staff actions
        staffLogin,

        // General actions
        logout,
        checkAuth,

        // Permission check
        hasPermission,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}; 