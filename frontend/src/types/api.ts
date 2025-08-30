export interface ApiKey {
  id: string;
  name: string;
  key: string;
  deviceId: string;
  isActive: boolean;
  createdAt: string;
  lastUsed?: string;
  expiresAt?: string;
}

export interface EnergyData {
  deviceId: string;
  timestamp: string;
  voltage: number;
  current: number;
  activePower: number;
  powerFactor: number;
  consumption: number;
  solarProduction?: number;
  batteryPercentage?: number;
  nodeData: {
    nodeId: string;
    name: string;
    voltage: number;
    current: number;
    power: number;
    consumption: number;
  }[];
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  deviceId: string;
  apiKeyId: string;
  action: 'data_received' | 'auth_failed' | 'key_revoked' | 'key_created';
  ipAddress: string;
  userAgent?: string;
  details?: any;
}