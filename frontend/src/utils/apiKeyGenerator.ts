import { ApiKey } from '../types/api';

/**
 * Generates a cryptographically secure API key
 * @param length - Length of the API key (minimum 32 characters)
 * @returns A secure random API key
 */
export function generateApiKey(length: number = 64): string {
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  // Use crypto.getRandomValues for cryptographically secure random numbers
  const randomArray = new Uint8Array(length);
  crypto.getRandomValues(randomArray);
  
  for (let i = 0; i < length; i++) {
    result += charset[randomArray[i] % charset.length];
  }
  
  return result;
}

/**
 * Validates API key format
 * @param key - API key to validate
 * @returns Boolean indicating if key format is valid
 */
export function validateApiKeyFormat(key: string): boolean {
  // Must be at least 32 characters, contain mixed case letters and numbers
  const minLength = 32;
  const hasUpperCase = /[A-Z]/.test(key);
  const hasLowerCase = /[a-z]/.test(key);
  const hasNumbers = /[0-9]/.test(key);
  const validChars = /^[A-Za-z0-9]+$/.test(key);
  
  return key.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && validChars;
}

/**
 * Creates a new API key object
 * @param name - Human-readable name for the device
 * @param deviceId - Unique identifier for the device
 * @param expiresInDays - Optional expiration in days
 * @returns New API key object
 */
export function createApiKey(name: string, deviceId: string, expiresInDays?: number): ApiKey {
  const key = generateApiKey();
  const now = new Date();
  const expiresAt = expiresInDays ? new Date(now.getTime() + (expiresInDays * 24 * 60 * 60 * 1000)) : undefined;
  
  return {
    id: generateApiKey(16), // Shorter ID for internal use
    name,
    key,
    deviceId,
    isActive: true,
    createdAt: now.toISOString(),
    expiresAt: expiresAt?.toISOString()
  };
}