import { EnergyData, ApiResponse } from '../types/api';
import { apiKeyService } from './apiKeyService';

class EnergyDataService {
  private energyData: EnergyData[] = [];

  constructor() {
    this.loadEnergyData();
  }

  /**
   * Load energy data from storage
   */
  private loadEnergyData(): void {
    try {
      const stored = localStorage.getItem('energyData');
      if (stored) {
        this.energyData = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load energy data:', error);
    }
  }

  /**
   * Save energy data to storage
   */
  private saveEnergyData(): void {
    try {
      // Keep only last 10000 records
      if (this.energyData.length > 10000) {
        this.energyData = this.energyData.slice(-10000);
      }
      localStorage.setItem('energyData', JSON.stringify(this.energyData));
    } catch (error) {
      console.error('Failed to save energy data:', error);
    }
  }

  /**
   * Process incoming energy data from Raspberry Pi
   */
  async processEnergyData(
    data: EnergyData, 
    apiKey: string, 
    ipAddress: string = 'unknown'
  ): Promise<ApiResponse<{ received: boolean }>> {
    try {
      // Validate API key
      const validation = apiKeyService.validateApiKey(apiKey, ipAddress);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.reason || 'Authentication failed'
        };
      }

      // Validate data structure
      const validationError = this.validateEnergyData(data);
      if (validationError) {
        return {
          success: false,
          error: validationError
        };
      }

      // Ensure deviceId matches API key
      if (data.deviceId !== validation.apiKey!.deviceId) {
        return {
          success: false,
          error: 'Device ID mismatch'
        };
      }

      // Add timestamp if not provided
      if (!data.timestamp) {
        data.timestamp = new Date().toISOString();
      }

      // Store the data
      this.energyData.push(data);
      this.saveEnergyData();

      // Log successful data reception
      apiKeyService.logDataReceived(
        validation.apiKey!, 
        ipAddress, 
        JSON.stringify(data).length
      );

      return {
        success: true,
        data: { received: true },
        message: 'Energy data received successfully'
      };

    } catch (error) {
      console.error('Error processing energy data:', error);
      return {
        success: false,
        error: 'Internal server error'
      };
    }
  }

  /**
   * Validate energy data structure
   */
  private validateEnergyData(data: EnergyData): string | null {
    if (!data.deviceId) return 'Device ID is required';
    if (typeof data.voltage !== 'number') return 'Voltage must be a number';
    if (typeof data.current !== 'number') return 'Current must be a number';
    if (typeof data.activePower !== 'number') return 'Active power must be a number';
    if (typeof data.powerFactor !== 'number') return 'Power factor must be a number';
    if (typeof data.consumption !== 'number') return 'Consumption must be a number';
    
    if (!Array.isArray(data.nodeData)) return 'Node data must be an array';
    
    for (const node of data.nodeData) {
      if (!node.nodeId || !node.name) return 'Node ID and name are required';
      if (typeof node.voltage !== 'number') return 'Node voltage must be a number';
      if (typeof node.current !== 'number') return 'Node current must be a number';
      if (typeof node.power !== 'number') return 'Node power must be a number';
      if (typeof node.consumption !== 'number') return 'Node consumption must be a number';
    }

    return null;
  }

  /**
   * Get energy data for a device
   */
  getEnergyData(deviceId: string, limit: number = 100): EnergyData[] {
    return this.energyData
      .filter(data => data.deviceId === deviceId)
      .slice(-limit)
      .reverse();
  }

  /**
   * Get all energy data
   */
  getAllEnergyData(limit: number = 1000): EnergyData[] {
    return this.energyData.slice(-limit).reverse();
  }
}

export const energyDataService = new EnergyDataService();