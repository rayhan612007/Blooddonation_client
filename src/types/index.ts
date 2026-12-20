export type {
  AuthSession,
  AuthUser,
  BloodGroup,
  RegisterPayload,
  UserRole,
  UserStatus,
} from './auth';

export type DonationStatus = 'pending' | 'inprogress' | 'done' | 'canceled';

export interface DonorInfo {
  name: string;
  email: string;
}

export interface DonationRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: DonationStatus;
  donorInfo: DonorInfo | null;
  createdAt: string;
  updatedAt: string;
}

export interface FundingRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  currency: string;
  stripeSessionId?: string;
  paymentIntentId?: string;
  status: 'pending' | 'completed' | 'failed';
  mode: string;
  createdAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalFunding: number;
  totalDonationRequests: number;
  statusBreakdown: Record<DonationStatus, number>;
  charts: {
    daily: Array<{ label: string; requests: number }>;
    weekly: Array<{ label: string; requests: number }>;
    monthly: Array<{ label: string; requests: number }>;
  };
}
