export interface Factor {
  id: string;
  friendly_name: string;
  factor_type: 'totp' | 'sms' | 'email' | 'phone';
  status: 'verified' | 'unverified' | 'pending';
  created_at?: string;
  updated_at?: string;
}

export interface MFAFactorsResponse {
  all: Factor[];
  totp: Factor[];
  sms: Factor[];
  email: Factor[];
  phone: Factor[];
}
