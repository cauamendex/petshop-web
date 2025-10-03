import axios, { type AxiosInstance, AxiosError } from 'axios';
import { API_CONFIG } from '@/config/api';
import type { 
  Business,
  Service,
  Appointment,
  CategoryResponse,
  AuthResponse,
  BusinessRegisterRequest,
  BusinessLoginRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  MessageResponse,
  UpdateBusinessRequest,
  UpdateOperatingHoursRequest,
  CreateServiceRequest,
  UpdateServiceRequest,
  CreateBreakTimeRequest,
  UploadLogoResponse,
  ApiError,
  AppointmentStatus,
  DashboardStats,
  MonthlyAverages,
  AppointmentsHistoryFilters,
  PaginatedResponse,
  Staff,
  StaffInvite,
  CreateStaffInviteRequest,
  UpdateStaffRequest,
  AcceptInviteRequest,
  StaffAuthResponse,
  StaffLoginRequest,
  UpdateTransportStatusRequest,
  ConfirmPickupRequest,
  ConfirmDeliveryRequest,
  AppointmentsHistoryResponse,
  FinancialOverview,
  MonthlyEarningsTrend,
  ServiceEarnings,
  Payout,
  CategoryEarnings,
  BusinessRecipient,
  CreateBusinessRecipientRequest,
  UpdateBusinessRecipientRequest,
  PagarmeVerificationResponse,
  PaymentMethodsResponse,
  BankOption,
  Transaction,
  BusinessFinancialSummary
} from '@/types/api';

class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    
    this.client = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
    this.loadTokenFromStorage();
  }

  private setupInterceptors() {
    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => {
        console.error('API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => {
        return response;
      },
      (error: AxiosError<any>) => {
        console.error('API Response Error:', error.response?.status, error.config?.url, error.message);
        
        if (error.response?.status === 401) {
          console.log('Unauthorized access, clearing token');
          this.clearToken();
          
          // Only redirect if we're not already on auth-related pages and this is not an initial token validation
          const currentPath = window.location.pathname;
          const isAuthPage = currentPath === '/login' || currentPath === '/register' || currentPath.startsWith('/auth');
          const isTokenValidation = error.config?.url?.includes('/businesses/profile');
          
          if (!isAuthPage && !isTokenValidation) {
            window.location.href = '/login';
          }
        }
        
        const apiError: ApiError = {
          message: error.response?.data?.message || error.message || 'An error occurred',
          statusCode: error.response?.status || 500,
          error: error.response?.data?.error,
        };
        
        return Promise.reject(apiError);
      }
    );
  }

  private loadTokenFromStorage() {
    if (typeof window !== 'undefined') {
      // Try to load staff token first, then business token
      this.token = localStorage.getItem('staff_token') || localStorage.getItem('business_token');
    }
  }

  setToken(token: string, isStaff: boolean = false) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (isStaff) {
        localStorage.setItem('staff_token', token);
      } else {
        localStorage.setItem('business_token', token);
      }
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('business_token');
      localStorage.removeItem('business_data');
      localStorage.removeItem('staff_token');
      localStorage.removeItem('staff_data');
      localStorage.removeItem('staff_business');
      localStorage.removeItem('staff_permissions');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  // Auth endpoints
  async register(data: BusinessRegisterRequest): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/business/register', data);
    return response.data;
  }

  async login(data: BusinessLoginRequest): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/business/login', data);
    return response.data;
  }

  async forgotPassword(data: ForgotPasswordRequest): Promise<MessageResponse> {
    const response = await this.client.post<MessageResponse>('/auth/forgot-password', data);
    return response.data;
  }

  async resetPassword(data: ResetPasswordRequest): Promise<MessageResponse> {
    const response = await this.client.post<MessageResponse>('/auth/reset-password', data);
    return response.data;
  }

  async logout(): Promise<void> {
    try {
      await this.client.post('/auth/logout');
    } finally {
      this.clearToken();
    }
  }

  // Business profile endpoints
  async getProfile(): Promise<Business> {
    const response = await this.client.get<Business>('/businesses/profile');
    return response.data;
  }

  async updateProfile(data: UpdateBusinessRequest): Promise<Business> {
    const response = await this.client.patch<Business>('/businesses/profile', data);
    return response.data;
  }

  async updateOperatingHours(data: { operatingHours: any[] }): Promise<Business> {
    const response = await this.client.patch<Business>('/businesses/profile/operating-hours', data);
    return response.data;
  }

  async activateBusiness(): Promise<Business> {
    const businessId = this.getBusinessId();
    const response = await this.client.patch<Business>(`/businesses/${businessId}/activate`);
    return response.data;
  }

  private getBusinessId(): string {
    const businessData = localStorage.getItem('business_data');
    if (!businessData) {
      throw new Error('Business data not found');
    }
    const business = JSON.parse(businessData);
    return business.id;
  }

  async uploadLogo(file: File): Promise<UploadLogoResponse> {
    const formData = new FormData();
    formData.append('logo', file);

    const response = await this.client.post<UploadLogoResponse>('/businesses/profile/logo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async deleteLogo(): Promise<{ message: string; business: Business }> {
    const response = await this.client.delete<{ message: string; business: Business }>('/businesses/profile/logo');
    return response.data;
  }

  // Services endpoints
  async getMyServices(): Promise<Service[]> {
    const response = await this.client.get<Service[]>('/services/my-services');
    return response.data;
  }

  async createService(data: CreateServiceRequest): Promise<Service> {
    const response = await this.client.post<Service>('/services', data);
    return response.data;
  }

  async updateService(id: string, data: UpdateServiceRequest): Promise<Service> {
    const response = await this.client.patch<Service>(`/services/${id}`, data);
    return response.data;
  }

  // Criar função para fazer o delete do serviço
  async deleteService(id: string): Promise<{message: String}> {
    const response = await this.client.delete<{message: String}>(`/services/${id}`);
    return response.data;
  }

  async toggleServiceStatus(id: string): Promise<Service> {
    const response = await this.client.patch<Service>(`/services/${id}/toggle-status`);
    return response.data;
  }

  // Appointments endpoints
  async getAppointments(startDate?: string, endDate?: string): Promise<Appointment[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await this.client.get<Appointment[]>(`/appointments?${params.toString()}`);
    return response.data;
  }

  async getTodayAppointments(): Promise<Appointment[]> {
    const response = await this.client.get<Appointment[]>('/appointments/today');
    return response.data;
  }

  async getDayAppointments(date: string): Promise<Appointment[]> {
    const response = await this.client.get<Appointment[]>(`/appointments/day/${date}`);
    return response.data;
  }

  async getWeekAppointments(date: string): Promise<Appointment[]> {
    const response = await this.client.get<Appointment[]>(`/appointments/week/${date}`);
    return response.data;
  }

  async getMonthAppointments(year: number, month: number): Promise<Appointment[]> {
    const response = await this.client.get<Appointment[]>(`/appointments/month/${year}/${month}`);
    return response.data;
  }

  async getUpcomingAppointments(limit?: number): Promise<Appointment[]> {
    const params = limit ? `?limit=${limit}` : '';
    const response = await this.client.get<Appointment[]>(`/appointments/upcoming${params}`);
    return response.data;
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const response = await this.client.get<DashboardStats>('/appointments/dashboard-stats');
    return response.data;
  }

  async getMonthlyAverages(): Promise<MonthlyAverages> {
    const response = await this.client.get<MonthlyAverages>('/appointments/monthly-averages');
    return response.data;
  }

  async getAppointmentsHistory(filters: AppointmentsHistoryFilters): Promise<AppointmentsHistoryResponse> {
    const params = new URLSearchParams();
    
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.search) params.append('search', filters.search);
    if (filters.status) params.append('status', filters.status);
    if (filters.paymentStatus) params.append('paymentStatus', filters.paymentStatus);
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    
    const response = await this.client.get<AppointmentsHistoryResponse>(`/appointments/history?${params.toString()}`);
    return response.data;
  }

  async updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
    const response = await this.client.patch<Appointment>(`/appointments/${id}/status`, { status });
    return response.data;
  }

  // Break time endpoints
  async createBreakTime(breakTimeData: CreateBreakTimeRequest): Promise<Appointment[]> {
    const response = await this.client.post<Appointment[]>('/appointments/break-time', breakTimeData);
    return response.data;
  }

  async deleteBreakTime(id: string): Promise<void> {
    await this.client.delete(`/appointments/break-time/${id}`);
  }

  // Categories endpoint
  async getCategories(): Promise<CategoryResponse[]> {
    const response = await this.client.get<CategoryResponse[]>('/categories');
    return response.data;
  }

  // Staff Management endpoints
  async getStaff(): Promise<Staff[]> {
    const response = await this.client.get<Staff[]>('/staff');
    return response.data;
  }

  async getStaffInvites(): Promise<StaffInvite[]> {
    const response = await this.client.get<StaffInvite[]>('/staff/invites');
    return response.data;
  }

  async createStaffInvite(data: CreateStaffInviteRequest): Promise<StaffInvite> {
    const response = await this.client.post<StaffInvite>('/staff/invites', data);
    return response.data;
  }

  async updateStaff(id: string, data: UpdateStaffRequest): Promise<Staff> {
    const response = await this.client.patch<Staff>(`/staff/${id}`, data);
    return response.data;
  }

  async cancelStaffInvite(id: string): Promise<void> {
    await this.client.delete(`/staff/invites/${id}`);
  }

  async resendStaffInvite(id: string): Promise<StaffInvite> {
    const response = await this.client.post<StaffInvite>(`/staff/invites/${id}/resend`);
    return response.data;
  }

  async getInviteDetails(token: string): Promise<StaffInvite> {
    const response = await this.client.get<StaffInvite>(`/staff/invites/details/${token}`);
    return response.data;
  }

  async acceptStaffInvite(data: AcceptInviteRequest): Promise<StaffAuthResponse> {
    const response = await this.client.post<StaffAuthResponse>('/staff/invites/accept', data);
    return response.data;
  }

  async staffLogin(data: StaffLoginRequest): Promise<StaffAuthResponse> {
    const response = await this.client.post<StaffAuthResponse>('/auth/staff/login', data);
    return response.data;
  }

  // Transport/Driver endpoints
  async getTransportAppointments(): Promise<Appointment[]> {
    const response = await this.client.get<Appointment[]>('/appointments/transport');
    return response.data;
  }

  async updateTransportStatus(id: string, data: UpdateTransportStatusRequest): Promise<Appointment> {
    const response = await this.client.patch<Appointment>(`/appointments/${id}/transport-status`, data);
    return response.data;
  }

  async confirmPickup(id: string, data: ConfirmPickupRequest): Promise<Appointment> {
    const response = await this.client.post<Appointment>(`/appointments/${id}/confirm-pickup`, data);
    return response.data;
  }

  async confirmDelivery(id: string, data: ConfirmDeliveryRequest): Promise<Appointment> {
    const response = await this.client.post<Appointment>(`/appointments/${id}/confirm-delivery`, data);
    return response.data;
  }

  async getInServiceAppointments(): Promise<Appointment[]> {
    const response = await this.client.get<Appointment[]>('/appointments/status/in-service');
    return response.data;
  }

  async markReadyForDelivery(id: string): Promise<{ message: string }> {
    const response = await this.client.post<{ message: string }>(`/appointments/${id}/ready-for-delivery`);
    return response.data;
  }

  // Reviews endpoints
  async getBusinessReviews(businessId: string, page: number = 1, limit: number = 10): Promise<any> {
    const response = await this.client.get(`/reviews/business/${businessId}`, {
      params: { page, limit }
    });
    return response.data;
  }

  async getBusinessReviewStats(businessId: string): Promise<any> {
    const response = await this.client.get(`/reviews/business/${businessId}/stats`);
    return response.data;
  }

  async respondToReview(reviewId: string, businessResponse: string): Promise<any> {
    const response = await this.client.patch(`/reviews/${reviewId}/respond`, {
      businessResponse
    });
    return response.data;
  }

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    const response = await this.client.get<{ status: string }>('/health');
    return response.data;
  }

  // Generic methods for additional endpoints
  async get<T = any>(url: string, config?: any): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  async post<T = any>(url: string, data?: any, config?: any): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  async patch<T = any>(url: string, data?: any, config?: any): Promise<T> {
    const response = await this.client.patch<T>(url, data, config);
    return response.data;
  }

  async delete<T = any>(url: string, config?: any): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }

  // Financial data
  async getFinancialOverview(startDate?: string, endDate?: string): Promise<FinancialOverview> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const url = `/payments/financial-overview${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await this.client.get(url);
    return response.data;
  }

  async getMonthlyEarningsTrend(months: number = 12): Promise<MonthlyEarningsTrend[]> {
    const response = await this.client.get(`/payments/monthly-earnings-trend?months=${months}`);
    return response.data;
  }

  async getCategoryEarnings(startDate?: string, endDate?: string): Promise<CategoryEarnings[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const url = `/payments/category-earnings${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await this.client.get(url);
    return response.data;
  }

  // Payouts (agora usando nova estrutura de pagamentos)
  async getPayoutHistory(startDate?: string, endDate?: string, page: number = 1, limit: number = 10): Promise<any> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    
    const url = `/payments/history?${params.toString()}`;
    const response = await this.client.get(url);
    return response.data;
  }

  async getPendingPayout(): Promise<any | null> {
    const response = await this.client.get('/payments/available-balance');
    const balance = response.data;
    
    // Se há saldo disponível, retorna como se fosse um payout pendente
    if (balance.availableBalance > 0) {
      return {
        id: 'available',
        netAmount: balance.availableBalance,
        grossAmount: balance.totalPaid,
        platformFee: balance.platformFees,
        status: 'available',
        method: 'bank_transfer',
        payoutDate: new Date().toISOString()
      };
    }
    
    return null;
  }

  async getRecentTransactions(limit: number = 10): Promise<any[]> {
    const response = await this.client.get(`/payments/recent-transactions?limit=${limit}`);
    return response.data;
  }

  async getAvailableBalance(): Promise<any> {
    const response = await this.client.get('/payments/available-balance');
    return response.data;
  }

  // Novos métodos para integração com Pagar.me
  
  // Buscar lista de bancos disponíveis
  async getBanks(): Promise<BankOption[]> {
    try {
      const response = await this.client.get<{
        success: boolean;
        data: BankOption[];
        message: string;
      }>('/pagarme/banks');
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Erro ao buscar lista de bancos');
      }
      
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching banks:', error);
      // Se é um erro da API, relança com a mensagem original
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      // Senão, usa a mensagem genérica
      throw new Error('Erro ao buscar lista de bancos. Tente novamente.');
    }
  }

  // Criar recipient no Pagar.me
  async createBusinessRecipient(data: CreateBusinessRecipientRequest): Promise<BusinessRecipient> {
    try {
      const response = await this.client.post<{
        success: boolean;
        data: BusinessRecipient;
        message: string;
      }>('/pagarme/create-recipient', data);
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Erro ao criar recipient');
      }
      
      return response.data.data;
    } catch (error: any) {
      console.error('Error creating business recipient:', error);
      
      // Se é um erro da API com mensagem específica, usa ela
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      
      // Se é um erro de validação, tenta extrair as mensagens
      if (error.response?.status === 400 && error.response?.data?.error) {
        throw new Error(error.response.data.error);
      }
      
      // Mapeia alguns erros comuns
      if (error.response?.status === 422) {
        throw new Error('Dados inválidos. Verifique as informações fornecidas.');
      }
      
      if (error.response?.status === 401) {
        throw new Error('Erro de autenticação. Contacte o suporte.');
      }
      
      if (error.response?.status === 500) {
        throw new Error('Erro interno do servidor. Tente novamente em alguns minutos.');
      }
      
      // Erro genérico
      throw new Error('Erro ao criar recipient. Tente novamente.');
    }
  }
}

// Create singleton instance
const apiClient = new ApiClient();

export default apiClient; 