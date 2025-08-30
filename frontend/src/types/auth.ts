export interface RegistrationRequest {
  name?: string;
  email: string;
  password: string;
}

export interface RegistrationResponse {
  status: 'ok' | 'error';
  requiresVerification: boolean;
  message: string;
  user?: {
    id: string;
    email: string;
    name?: string;
  };
}

export interface VerificationStatusResponse {
  verified: boolean;
  message: string;
}

export interface ResendVerificationRequest {
  email: string;
}

export interface ResendVerificationResponse {
  status: 'ok' | 'error';
  message: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  status: 'ok' | 'error';
  token?: string;
  user?: {
    id: string;
    email: string;
    name?: string;
  };
  message: string;
}