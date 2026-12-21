export type UserRole = 'admin' | 'volunteer' | 'donor';
export type UserStatus = 'active' | 'blocked';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  image?: string;
  role: UserRole;
  status: UserStatus;
  bloodGroup?: BloodGroup | string;
  district?: string;
  upazila?: string;
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
  tokenType?: 'Bearer';
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  avatar?: string;
  image?: string;
  bloodGroup: BloodGroup | string;
  district: string;
  upazila: string;
}

export const BLOOD_GROUPS: BloodGroup[] = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
];
