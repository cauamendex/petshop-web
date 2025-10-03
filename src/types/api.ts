// Business Types
export interface Business {
  id: string;
  name: string;
  ownerName: string;
  description?: string;
  type: BusinessType;
  email: string;
  phone: string;
  logo?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  onboardingCompleted: boolean;
  address?: Address;
  services: Service[];
  operatingHours: BusinessOperatingHour[];
  staff?: Staff[];
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: string;
  name: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  isPrimary: boolean;
  latitude?: number;
  longitude?: number;
}

export interface BusinessOperatingHour {
  id: string;
  dayOfWeek: DayOfWeek;
  openTime: string;
  closeTime: string;
  isOpen: boolean;
  businessId: string;
}

export interface Service {
  id: string;
  name: string;
  description?: string;
  category: ServiceCategory;
  durationMinutes?: number;
  maxDistance?: number;
  isActive: boolean;
  businessId: string;
  prices: ServicePrice[];
  createdAt: string;
  updatedAt: string;
}

export interface ServicePrice {
  id: string;
  petSize: PetSize;
  price: number;
  serviceId: string;
}

export interface Appointment {
  id: string;
  appointmentDate: string;
  appointmentTime: string;
  durationMinutes: number;
  type: AppointmentType;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  notes?: string;
  cancellationReason?: string;
  businessId: string;
  clientId?: string;
  petId?: string;
  serviceId?: string;
  pickupCode?: string;
  deliveryCode?: string;
  pickupConfirmedAt?: string;
  deliveryConfirmedAt?: string;
  driverNotes?: string;
  requiresTransport?: boolean;
  business: Business;
  client?: User;
  pet?: Pet;
  service?: Service;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  isEmailVerified: boolean;
  addresses: Address[];
  pets: Pet[];
  staffProfile?: Staff;
  createdAt: string;
  updatedAt: string;
}

export interface Pet {
  id: string;
  name: string;
  type: PetType;
  size: PetSize;
  breed?: string;
  birthDate?: string;
  weight?: number;
  description?: string;
  photoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// Enums
export enum BusinessType {
  PETSHOP = 'PETSHOP',
  VETERINARIA = 'VETERINARIA',
  HOTEL = 'HOTEL',
  CRECHE = 'CRECHE',
  ADESTRAMENTO = 'ADESTRAMENTO',
  OUTROS = 'OUTROS'
}

export enum ServiceCategory {
  BANHO = 'BANHO',
  TOSA = 'TOSA',
  CONSULTAS = 'CONSULTAS',
  EXAMES = 'EXAMES',
  VACINAÇÃO = 'VACINAÇÃO',
  CIRURGIA = 'CIRURGIA',
  HOTELARIA = 'HOTELARIA',
  PASSEIO = 'PASSEIO',
  TAXI_PET = 'TAXI_PET',
  SPA = 'SPA'
}

export enum PetSize {
  SMALL = 'SMALL',
  MEDIUM = 'MEDIUM',
  LARGE = 'LARGE'
}

export enum PetType {
  DOG = 'dog',
  CAT = 'cat',
  BIRD = 'bird',
  OTHER = 'other'
}

export enum DayOfWeek {
  MONDAY = 'MONDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
  THURSDAY = 'THURSDAY',
  FRIDAY = 'FRIDAY',
  SATURDAY = 'SATURDAY',
  SUNDAY = 'SUNDAY'
}

export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  DRIVER_ASSIGNED = 'driver_assigned',
  PICKUP_IN_PROGRESS = 'pickup_in_progress',
  PET_COLLECTED = 'pet_collected',
  GOING_TO_ESTABLISHMENT = 'going_to_establishment',
  IN_PROGRESS = 'in_progress',
  IN_SERVICE = 'in_service',
  DELIVERY_IN_PROGRESS = 'delivery_in_progress',
  PET_DELIVERED = 'pet_delivered',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show'
}

export enum AppointmentType {
  CLIENT_REQUEST = 'client_request',
  OWNER_BREAK_TIME = 'owner_break_time'
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  REFUNDED = 'refunded'
}

// API Request/Response Types
export interface BusinessRegisterRequest {
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  password: string;
  type: BusinessType;
}

export interface BusinessLoginRequest {
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
  userType?: 'user' | 'business';
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface MessageResponse {
  message: string;
}

export interface AuthResponse {
  business: Business;
  token: string;
  isNewUser: boolean;
}

export interface UpdateBusinessRequest {
  name?: string;
  ownerName?: string;
  description?: string;
  type?: BusinessType;
  email?: string;
  phone?: string;
  logo?: string;
  address?: {
    street?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
}

export interface CreateServiceRequest {
  name: string;
  description?: string;
  category: ServiceCategory;
  durationMinutes?: number;
  maxDistance?: number;
  prices: {
    petSize: PetSize;
    price: number;
  }[];
}

export interface UpdateServiceRequest {
  name?: string;
  description?: string;
  category?: ServiceCategory;
  durationMinutes?: number;
  maxDistance?: number;
  isActive?: boolean;
  prices?: {
    petSize: PetSize;
    price: number;
  }[];
}

export interface CategoryResponse {
  id: string;
  name: string;
  value: string;
}

export interface UpdateOperatingHoursRequest {
  operatingHours: {
    dayOfWeek: DayOfWeek;
    openTime: string;
    closeTime: string;
    isOpen: boolean;
  }[];
}

export interface CreateBreakTimeRequest {
  date: string;
  startTime: string;
  endTime: string;
  description?: string;
  isRecurring?: boolean;
  recurringDays?: DayOfWeek[];
}

// API Error Response
export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}

export interface UploadLogoResponse {
  message: string;
  logoUrl: string;
  business: Business;
}

export interface DashboardStats {
  todayAppointments: number;
  monthlyRevenue: number;
  monthlyPetsServed: number;
  weeklyOccupancyRate: number;
  weeklyBookings: Array<{ week: string; bookings: number }>;
  revenueByService: Array<{ service: string; revenue: number }>;
}

export interface MonthlyAverages {
  averageMonthlyAppointments: number;
  averageMonthlyRevenue: number;
  averageMonthlyPetsServed: number;
  averageMonthlyOccupancyRate: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AppointmentsHistoryFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: AppointmentStatus;
  paymentStatus?: PaymentStatus;
  startDate?: string;
  endDate?: string;
}

export interface AppointmentsHistoryResponse extends PaginatedResponse<Appointment> {
  summary: {
    totalAppointments: number;
    completedAppointments: number;
    upcomingAppointments: number;
    totalRevenue: number;
  };
}

// Staff Management Types
export interface Staff {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  status: StaffStatus;
  businessId: string;
  userId?: string;
  inviteToken?: string;
  invitedAt?: string;
  joinedAt?: string;
  permissions: StaffPermission[];
  createdAt: string;
  updatedAt: string;
  business?: Business;
  user?: User;
}

export interface StaffInvite {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
  status: InviteStatus;
  token: string;
  businessId: string;
  invitedBy: string;
  expiresAt: string;
  acceptedAt?: string;
  createdAt: string;
  updatedAt: string;
  business?: Business;
}

// Enums
export enum StaffRole {
  DRIVER = 'driver',
  GROOMER = 'groomer',
  VETERINARIAN = 'veterinarian',
  RECEPTIONIST = 'receptionist',
  MANAGER = 'manager'
}

export enum StaffStatus {
  INVITED = 'invited',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended'
}

export enum InviteStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled'
}

export enum StaffPermission {
  VIEW_APPOINTMENTS = 'view_appointments',
  MANAGE_APPOINTMENTS = 'manage_appointments',
  VIEW_CLIENTS = 'view_clients',
  MANAGE_CLIENTS = 'manage_clients',
  VIEW_SERVICES = 'view_services',
  MANAGE_SERVICES = 'manage_services',
  VIEW_FINANCES = 'view_finances',
  MANAGE_STAFF = 'manage_staff',
  TRANSPORT_ACCESS = 'transport_access'
}

// API Request/Response Types for Staff Management
export interface CreateStaffInviteRequest {
  name: string;
  email: string;
  role: StaffRole;
  permissions?: StaffPermission[];
}

export interface UpdateStaffRequest {
  name?: string;
  role?: StaffRole;
  status?: StaffStatus;
  permissions?: StaffPermission[];
}

export interface AcceptInviteRequest {
  token: string;
  password: string;
  name?: string;
}

export interface StaffLoginRequest {
  email: string;
  password: string;
  businessId?: string;
}

export interface StaffAuthResponse {
  staff: Staff;
  business: Business;
  token: string;
  permissions: StaffPermission[];
}

// Transport/Driver related types
export interface ConfirmPickupRequest {
  code: string;
  driverNotes?: string;
}

export interface ConfirmDeliveryRequest {
  code: string;
  driverNotes?: string;
}

export interface UpdateTransportStatusRequest {
  status: AppointmentStatus;
}

// Financial types
export interface FinancialOverview {
  grossRevenue: number;
  platformFees: number;
  netRevenue: number;
  totalAppointments: number;
  averageOrderValue: number;
  growthPercentage: number;
}

export interface MonthlyEarningsTrend {
  month: string;
  gross: number;
  net: number;
  fees: number;
}

export interface ServiceEarnings {
  service: string;
  earnings: number;
  bookings: number;
}

export interface CategoryEarnings {
  category: string;
  earnings: number;
  bookings: number;
}

export interface Payout {
  id: string;
  grossAmount: number;
  platformFee: number;
  netAmount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  method: 'bank_transfer' | 'pix' | 'digital_wallet';
  payoutDate: string;
  processedAt?: string;
  notes?: string;
  transactionId?: string;
  receiptUrl?: string;
  businessId: string;
  createdAt: string;
  updatedAt: string;
}

// Novos tipos para Pagar.me e gestão financeira
export interface BusinessRecipient {
  id: string;
  pagarmeRecipientId: string;
  status: 'pending' | 'active' | 'inactive' | 'blocked';
  name: string;
  email: string;
  phone?: string;
  documentType: 'cpf' | 'cnpj';
  documentNumber: string;
  bankCode: string;
  bankName: string;
  agencyNumber: string;
  agencyDigit?: string;
  accountNumber: string;
  accountDigit: string;
  accountType: 'conta_corrente' | 'conta_poupanca';
  transferDay: number;
  transferEnabled: boolean;
  transferInterval: number;
  kycVerified: boolean;
  kycVerifiedAt?: string;
  kycNotes?: string;
  businessId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBusinessRecipientRequest {
  businessId: string;
  name: string;
  email: string;
  document_type: 'cpf' | 'cnpj';
  document: string;
  bank_account: {
    bank_code: string;
    branch_number: string;
    branch_check_digit: string;
    account_number: string;
    account_check_digit: string;
    type: 'checking' | 'savings';
    holder_name: string;
    holder_type: 'individual' | 'company';
    holder_document: string;
  };
}

export interface UpdateBusinessRecipientRequest {
  name?: string;
  email?: string;
  phone?: string;
  bankCode?: string;
  agencyNumber?: string;
  agencyDigit?: string;
  accountNumber?: string;
  accountDigit?: string;
  accountType?: 'conta_corrente' | 'conta_poupanca';
  transferDay?: number;
  transferEnabled?: boolean;
}

export interface PagarmeVerificationResponse {
  isConnected: boolean;
  environment: 'test' | 'live';
  hasApiKey: boolean;
  canProcessPayments: boolean;
  message: string;
}

export interface PaymentMethodsResponse {
  methods: Array<{
    type: 'pix' | 'credit_card';
    enabled: boolean;
    description: string;
  }>;
  platformFeePercentage: number;
}

export interface BankOption {
  code: string;
  name: string;
}

export interface Transaction {
  id: string;
  externalTransactionId: string;
  type: 'payment' | 'refund' | 'payout' | 'cancellation_fee' | 'reschedule_fee';
  status: 'pending' | 'processing' | 'paid' | 'refused' | 'refunded' | 'cancelled' | 'failed';
  paymentMethod?: 'credit_card' | 'pix';
  totalAmount: number;
  businessAmount: number;
  platformFeeAmount: number;
  refundedAmount: number;
  description?: string;
  failureReason?: string;
  clientId: string;
  businessId: string;
  appointmentId?: string;
  processedAt?: string;
  refundedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessFinancialSummary {
  totalRevenue: number;
  totalRefunds: number;
  netRevenue: number;
  platformFees: number;
  pendingPayouts: number;
  transactionCount: number;
} 