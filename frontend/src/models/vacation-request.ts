/**
 * Frontend Models
 * バックエンドと同じ型定義を使用
 */

export enum VacationRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum VacationRequestType {
  PAID = 'paid',
  HALF_PAID = 'half_paid',
  SPECIAL = 'special',
}

export interface VacationRequest {
  id: string;
  employeeId: string;
  type: VacationRequestType;
  startDate: string;
  endDate: string;
  reason?: string;
  status: VacationRequestStatus;
  approvedBy?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRequestInput {
  employeeId: string;
  type: VacationRequestType;
  startDate: string;
  endDate: string;
  reason?: string;
}

export interface APIError {
  errorCode: string;
  message: string;
  details: Record<string, unknown>;
}

export interface APIResponse<T> {
  data: T;
  timestamp: string;
}
