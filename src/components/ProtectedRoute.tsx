import React, { type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
    children: ReactNode;
    requireAuth?: boolean;
    requiredPermission?: string;
    allowedUserType?: 'business' | 'staff' | 'both';
    allowIncompleteOnboarding?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
    children,
    requireAuth = true,
    requiredPermission,
    allowedUserType = 'both',
    allowIncompleteOnboarding = false
}) => {
    const { isAuthenticated, isLoading, userType, hasPermission, business } = useAuth();
    const location = useLocation();

    // Show loading spinner while checking authentication
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-600">Carregando...</p>
                    <p className="text-sm text-gray-400 mt-2">Verificando autenticação</p>
                </div>
            </div>
        );
    }

    // If route requires authentication and user is not authenticated
    if (requireAuth && !isAuthenticated) {
        // Redirect to landing page with return url
        return <Navigate to="/" state={{ from: location }} replace />;
    }

    // If route is for non-authenticated users only (like login/signup) and user is authenticated
    if (!requireAuth && isAuthenticated) {
        // Check if business hasn't completed onboarding and redirect to onboarding
        if (userType === 'business' && business && !business.onboardingCompleted) {
            return <Navigate to="/onboarding" replace />;
        }

        // Redirect based on user type
        if (userType === 'business') {
            return <Navigate to="/app" replace />;
        } else if (userType === 'staff') {
            // Redirect staff to transport dashboard if they have driver access, otherwise to main dashboard
            return <Navigate to="/app/transport" replace />;
        }
        return <Navigate to="/app" replace />;
    }

    // Check if business hasn't completed onboarding and we're not on onboarding page
    if (requireAuth && userType === 'business' && business && !business.onboardingCompleted && !allowIncompleteOnboarding) {
        return <Navigate to="/onboarding" replace />;
    }

    // Check user type restrictions
    if (requireAuth && allowedUserType !== 'both') {
        if (allowedUserType !== userType) {
            // Redirect to appropriate dashboard
            if (userType === 'business') {
                // Check if business hasn't completed onboarding
                if (business && !business.onboardingCompleted) {
                    return <Navigate to="/onboarding" replace />;
                }
                return <Navigate to="/app" replace />;
            } else if (userType === 'staff') {
                return <Navigate to="/app/transport" replace />;
            }
            return <Navigate to="/auth" replace />;
        }
    }

    // Check permission requirements
    if (requireAuth && requiredPermission && !hasPermission(requiredPermission)) {
        // Business owners always have access, regardless of specific permissions
        if (userType === 'business') {
            // Allow access for business owners
        } else {
            // Redirect staff without permission to transport dashboard
            if (userType === 'staff') {
                return <Navigate to="/app/transport" replace />;
            }
            return <Navigate to="/" replace />;
        }
    }

    return <>{children}</>;
};

export default ProtectedRoute; 