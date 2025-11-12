import { Injectable } from '@nestjs/common';

export interface HealthResponse {
  status: string;
  timestamp: string;
}

@Injectable()
export class HealthService {
  /**
   * Get system health status
   * @returns Health response with status and timestamp
   */
  getHealth(): HealthResponse {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
