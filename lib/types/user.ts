import { IdentityVerificationStatus } from '../enums';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  country: string;
  identityVerificationStatus: IdentityVerificationStatus;
  inquiryId: string;
  isOnline?: boolean;
  avatar?: string;
  pictureUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  expires_at: number;
}
