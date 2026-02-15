/**
 * VacationRequestStatus Enum
 * 休暇申請のステータス
 */
export enum VacationRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/**
 * VacationRequestType Enum
 * 休暇の種類
 */
export enum VacationRequestType {
  PAID = 'paid',
  HALF_PAID = 'half_paid',
  SPECIAL = 'special',
}

/**
 * VacationRequest Interface
 * 休暇申請のドメインモデル
 */
export interface VacationRequest {
  id: string;
  employeeId: string;
  type: VacationRequestType;
  startDate: string; // ISO8601 format
  endDate: string; // ISO8601 format
  reason?: string;
  status: VacationRequestStatus;
  approvedBy?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * CreateRequestInput Interface
 * 休暇申請作成時の入力
 */
export interface CreateRequestInput {
  employeeId: string;
  type: VacationRequestType;
  startDate: string;
  endDate: string;
  reason?: string;
}

/**
 * ApproveRequestInput Interface
 * 休暇申請承認時の入力
 */
export interface ApproveRequestInput {
  approverId: string;
}

/**
 * RejectRequestInput Interface
 * 休暇申請却下時の入力
 */
export interface RejectRequestInput {
  approverId: string;
  reason?: string;
}

/**
 * APIError Interface
 * API エラーレスポンス
 */
export interface APIError {
  errorCode: string;
  message: string;
  details: Record<string, unknown>;
}

/**
 * APIResponse Interface
 * API 正常系レスポンス
 */
export interface APIResponse<T> {
  data: T;
  timestamp: string;
}
