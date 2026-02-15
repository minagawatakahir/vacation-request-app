import { v4 as uuidv4 } from 'uuid';
import {
  VacationRequest,
  CreateRequestInput,
  ApproveRequestInput,
  RejectRequestInput,
  VacationRequestStatus,
} from '../models/vacation-request';
import { VacationRequestRepository } from '../repositories/vacation-request-repository';
import { BusinessError, ValidationError } from '../middleware/error-handler';
import { BusinessErrorCode, HttpStatus } from '../models/enums';
import {
  validateRequired,
  validateDateFormat,
  validateDateRange,
  validateVacationType,
  throwIfValidationErrors,
} from '../utils/validation-utils';

/**
 * VacationRequestService
 * ビジネスロジックを管理
 */
export class VacationRequestService {
  constructor(private repository: VacationRequestRepository) {}

  /**
   * Create a new vacation request
   */
  async createRequest(input: CreateRequestInput): Promise<VacationRequest> {
    // Validation
    const errors = [
      validateRequired(input.employeeId, 'employeeId'),
      validateRequired(input.type, 'type'),
      validateRequired(input.startDate, 'startDate'),
      validateRequired(input.endDate, 'endDate'),
      validateDateFormat(input.startDate, 'startDate'),
      validateDateFormat(input.endDate, 'endDate'),
      validateDateRange(input.startDate, input.endDate),
      validateVacationType(input.type, 'type'),
    ];

    throwIfValidationErrors(errors);

    // Create request
    const request: VacationRequest = {
      id: uuidv4(),
      employeeId: input.employeeId,
      type: input.type,
      startDate: input.startDate,
      endDate: input.endDate,
      reason: input.reason,
      status: VacationRequestStatus.PENDING,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return this.repository.create(request);
  }

  /**
   * Get vacation request by ID
   */
  async getRequestById(id: string): Promise<VacationRequest> {
    const request = this.repository.findById(id);
    if (!request) {
      throw new BusinessError(
        BusinessErrorCode.NOT_FOUND,
        HttpStatus.NOT_FOUND,
        '申請が見つかりません。',
        { requestId: id }
      );
    }
    return request;
  }

  /**
   * Get all vacation requests by employee
   */
  async listRequestsByEmployee(employeeId: string): Promise<VacationRequest[]> {
    return this.repository.findByEmployeeId(employeeId);
  }

  /**
   * Get all vacation requests
   */
  async listAllRequests(): Promise<VacationRequest[]> {
    return this.repository.findAll();
  }

  /**
   * Get all pending requests
   */
  async listPendingRequests(): Promise<VacationRequest[]> {
    return this.repository.findByStatus(VacationRequestStatus.PENDING);
  }

  /**
   * Approve vacation request
   */
  async approveRequest(requestId: string, input: ApproveRequestInput): Promise<VacationRequest> {
    const request = await this.getRequestById(requestId);

    // Business logic validation
    if (request.status !== VacationRequestStatus.PENDING) {
      throw new BusinessError(
        BusinessErrorCode.ALREADY_APPROVED,
        HttpStatus.CONFLICT,
        'この申請はすでに処理済みです。',
        { currentStatus: request.status, requestId }
      );
    }

    const updated = this.repository.updateStatus(
      requestId,
      VacationRequestStatus.APPROVED,
      input.approverId
    );

    if (!updated) {
      throw new BusinessError(
        BusinessErrorCode.NOT_FOUND,
        HttpStatus.NOT_FOUND,
        '申請が見つかりません。',
        { requestId }
      );
    }

    return updated;
  }

  /**
   * Reject vacation request
   */
  async rejectRequest(requestId: string, input: RejectRequestInput): Promise<VacationRequest> {
    const request = await this.getRequestById(requestId);

    // Business logic validation
    if (request.status !== VacationRequestStatus.PENDING) {
      throw new BusinessError(
        BusinessErrorCode.ALREADY_REJECTED,
        HttpStatus.CONFLICT,
        'この申請はすでに処理済みです。',
        { currentStatus: request.status, requestId }
      );
    }

    const updated = this.repository.updateStatus(
      requestId,
      VacationRequestStatus.REJECTED,
      input.approverId,
      input.reason
    );

    if (!updated) {
      throw new BusinessError(
        BusinessErrorCode.NOT_FOUND,
        HttpStatus.NOT_FOUND,
        '申請が見つかりません。',
        { requestId }
      );
    }

    return updated;
  }
}
