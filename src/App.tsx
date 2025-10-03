import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster as HotToaster } from 'react-hot-toast';
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import ErrorBoundary from "@/components/ErrorBoundary";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Auth from "@/pages/Auth";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Agenda from "@/pages/Agenda";
import Services from "@/pages/Services";
import Finances from "@/pages/Finances";
import BookingHistory from "@/pages/BookingHistory";
import BusinessProfile from "@/pages/BusinessProfile";
import StaffManagement from "@/pages/Staff";
import AcceptInvite from "@/pages/AcceptInvite";
import DriverDashboard from "@/pages/DriverDashboard";
import NotFound from "@/pages/NotFound";
import Reviews from "./pages/Reviews";
import Settings from "./pages/Settings";
import Onboarding from "./pages/Onboarding";
import LandingPage from "./pages/LandingPage";
import RequestFeedbackPage from "./pages/RequestFeedbackPage";
import BusinessApprovalPage from '@/pages/admin/BusinessApprovalPage';
import ReviewModerationPage from '@/pages/admin/ReviewModerationPage';
import AnswerFeedbacksPage from '@/pages/admin/AnswerFeedbacksPage';
import NotificationsPage from "./pages/admin/NotificationsPage";
const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <HotToaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
              }}
            />
            <BrowserRouter>
              <Routes>
                {/* Public landing page - main route */}
                <Route
                  path="/"
                  element={
                    <ProtectedRoute requireAuth={false}>
                      <LandingPage />
                    </ProtectedRoute>
                  }
                />

                {/* Auth routes - no authentication required */}
                <Route
                  path="/auth"
                  element={
                    <ProtectedRoute requireAuth={false}>
                      <Auth />
                    </ProtectedRoute>
                  }
                />

                {/* Standalone auth routes */}
                <Route
                  path="/forgot-password"
                  element={
                    <ProtectedRoute requireAuth={false}>
                      <ForgotPassword />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/reset-password/:token"
                  element={
                    <ProtectedRoute requireAuth={false}>
                      <ResetPassword />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/accept-invite/:token"
                  element={
                    <ProtectedRoute requireAuth={false}>
                      <AcceptInvite />
                    </ProtectedRoute>
                  }
                />

                {/* Onboarding route - requires authentication but business can have incomplete onboarding */}
                <Route
                  path="/onboarding"
                  element={
                    <ProtectedRoute allowIncompleteOnboarding={true}>
                      <Onboarding />
                    </ProtectedRoute>
                  }
                />

                {/* Protected app routes - require authentication */}
                <Route
                  path="/app"
                  element={
                    <ProtectedRoute>
                      <Layout />
                    </ProtectedRoute>
                  }
                >
                  {/* Dashboard - main app route */}
                  <Route
                    index
                    element={
                      <ProtectedRoute allowedUserType="business">
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="dashboard"
                    element={
                      <ProtectedRoute allowedUserType="business">
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />

                  {/* Feature routes */}
                  <Route path="agenda" element={<Agenda />} />
                  <Route path="services" element={<Services />} />
                  <Route path="clients" element={<Dashboard />} />
                  <Route path="finances" element={<Finances />} />
                  <Route path="bookings" element={<BookingHistory />} />
                  <Route path="reviews" element={<Reviews />} />
                  <Route
                      path="request-feedback"
                      element={
                        <ProtectedRoute>
                          <RequestFeedbackPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                        path="/app/admin/business-approval"
                        element={
                          <ProtectedRoute>
                            <BusinessApprovalPage />
                          </ProtectedRoute>
                        }
                      />

                      <Route
                        path="/app/admin/review-moderation"
                        element={
                          <ProtectedRoute>
                            <ReviewModerationPage />
                          </ProtectedRoute>
                        }
                      />

                      <Route
                        path="/app/admin/answer-feedbacks"
                        element={
                          <ProtectedRoute>
                            <AnswerFeedbacksPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                          path="/app/admin/notifications"
                          element={
                            <ProtectedRoute>
                              <NotificationsPage />
                            </ProtectedRoute>
                          }
                        />

                  {/* Management routes */}
                  <Route
                    path="staff"
                    element={
                      <ProtectedRoute allowedUserType="business">
                        <StaffManagement />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="profile"
                    element={
                      <ProtectedRoute allowedUserType="staff">
                        <BusinessProfile />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="settings"
                    element={
                      <ProtectedRoute allowedUserType="business">
                        <Settings />
                      </ProtectedRoute>
                    }
                  />

                  {/* Specialized dashboards */}
                  <Route
                    path="transport"
                    element={
                      <ProtectedRoute
                        requiredPermission="transport_access"
                      >
                        <DriverDashboard />
                      </ProtectedRoute>
                    }
                  />
                </Route>
                <Route
                      path="/app/request-feedback"
                      element={
                        <ProtectedRoute>
                          <RequestFeedbackPage />
                        </ProtectedRoute>
                      }
                    />


                {/* Fallback for unmatched routes */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
