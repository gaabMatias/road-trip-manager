import { Request } from 'express';

export interface BenchmarkRequest extends Request {
  requestId?: string;
  userId?: string;
  sessionId?: string;
  startTime?: bigint;
}
