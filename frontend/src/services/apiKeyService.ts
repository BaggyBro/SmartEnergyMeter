import { ApiKey, AuditLog } from '../types/api';

class ApiKeyService {
  private apiKeys: Map<string, ApiKey> = new Map();
  private auditLogs: AuditLog[] = [];

  constructor() {
    // Load existing API keys from localStorage (in production, this would be a secure database)
    this.loadApiKeys();
  }

  /**
   * Load API keys from storage
   */
  private loadApiKeys(): void {
    try {
      const stored = localStorage.getItem('apiKeys');
      if (stored) {
        const keys: ApiKey[] = JSON.parse(stored);
        keys.forEach(key => this.apiKeys.set(key.key, key));
      }
    } catch (error) {
      console.error('Failed to load API keys:', error);
    }
  }

  /**
   * Save API keys to storage
   */
  private saveApiKeys(): void {
    try {
      const keys = Array.from(this.apiKeys.values());
      localStorage.setItem('apiKeys', JSON.stringify(keys));
    } catch (error) {
      console.error('Failed to save API keys:', error);
    }
  }

  /**
   * Create a new API key
   */
  createApiKey(name: string, deviceId: string, expiresInDays?: number): ApiKey {
    const { createApiKey } = require('../utils/apiKeyGenerator');
    const newKey = createApiKey(name, deviceId, expiresInDays);
    
    this.apiKeys.set(newKey.key, newKey);
    this.saveApiKeys();
    
    this.logAudit({
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      deviceId,
      apiKeyId: newKey.id,
      action: 'key_created',
      ipAddress: 'localhost', // In production, get from request
      details: { name, expiresInDays }
    });

    return newKey;
  }

  /**
   * Validate an API key
   */
  validateApiKey(key: string, ipAddress: string = 'unknown'): { valid: boolean; apiKey?: ApiKey; reason?: string } {
    const apiKey = this.apiKeys.get(key);
    
    if (!apiKey) {
      this.logAudit({
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        deviceId: 'unknown',
        apiKeyId: 'unknown',
        action: 'auth_failed',
        ipAddress,
        details: { reason: 'Key not found' }
      });
      return { valid: false, reason: 'Invalid API key' };
    }

    if (!apiKey.isActive) {
      this.logAudit({
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        deviceId: apiKey.deviceId,
        apiKeyId: apiKey.id,
        action: 'auth_failed',
        ipAddress,
        details: { reason: 'Key inactive' }
      });
      return { valid: false, reason: 'API key is inactive' };
    }

    if (apiKey.expiresAt && new Date() > new Date(apiKey.expiresAt)) {
      this.logAudit({
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        deviceId: apiKey.deviceId,
        apiKeyId: apiKey.id,
        action: 'auth_failed',
        ipAddress,
        details: { reason: 'Key expired' }
      });
      return { valid: false, reason: 'API key has expired' };
    }

    // Update last used timestamp
    apiKey.lastUsed = new Date().toISOString();
    this.apiKeys.set(key, apiKey);
    this.saveApiKeys();

    return { valid: true, apiKey };
  }

  /**
   * Revoke an API key
   */
  revokeApiKey(keyId: string): boolean {
    const apiKey = Array.from(this.apiKeys.values()).find(k => k.id === keyId);
    if (!apiKey) return false;

    apiKey.isActive = false;
    this.apiKeys.set(apiKey.key, apiKey);
    this.saveApiKeys();

    this.logAudit({
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      deviceId: apiKey.deviceId,
      apiKeyId: apiKey.id,
      action: 'key_revoked',
      ipAddress: 'localhost',
      details: { reason: 'Manual revocation' }
    });

    return true;
  }

  /**
   * Get all API keys
   */
  getAllApiKeys(): ApiKey[] {
    return Array.from(this.apiKeys.values());
  }

  /**
   * Get audit logs
   */
  getAuditLogs(): AuditLog[] {
    return [...this.auditLogs].reverse(); // Most recent first
  }

  /**
   * Log audit event
   */
  private logAudit(log: AuditLog): void {
    this.auditLogs.push(log);
    
    // Keep only last 1000 logs
    if (this.auditLogs.length > 1000) {
      this.auditLogs = this.auditLogs.slice(-1000);
    }

    // Save to localStorage (in production, save to database)
    try {
      localStorage.setItem('auditLogs', JSON.stringify(this.auditLogs));
    } catch (error) {
      console.error('Failed to save audit logs:', error);
    }
  }

  /**
   * Record successful data reception
   */
  logDataReceived(apiKey: ApiKey, ipAddress: string, dataSize: number): void {
    this.logAudit({
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      deviceId: apiKey.deviceId,
      apiKeyId: apiKey.id,
      action: 'data_received',
      ipAddress,
      details: { dataSize }
    });
  }
}

export const apiKeyService = new ApiKeyService();