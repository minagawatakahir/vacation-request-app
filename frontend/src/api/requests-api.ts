import { VacationRequest, CreateRequestInput, APIError, APIResponse } from '../models/vacation-request';

const API_BASE_URL = '/api/v1';

/**
 * API Client Error Handler
 */
class APIClientError extends Error {
  constructor(
    public statusCode: number,
    public errorCode: string,
    message: string,
    public details: Record<string, unknown>
  ) {
    super(message);
    this.name = 'APIClientError';
  }
}

/**
 * Generic Fetch Wrapper
 */
async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const errorData: APIError = await response.json();
    throw new APIClientError(
      response.status,
      errorData.errorCode,
      errorData.message,
      errorData.details
    );
  }

  const body: APIResponse<T> = await response.json();
  return body.data;
}

export async function getRequests(): Promise<VacationRequest[]> {
  return fetchAPI<VacationRequest[]>('/requests');
}

export async function getRequestById(id: string): Promise<VacationRequest> {
  return fetchAPI<VacationRequest>(`/requests/${id}`);
}

export async function createRequest(data: CreateRequestInput): Promise<VacationRequest> {
  return fetchAPI<VacationRequest>('/requests', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function approveRequest(
  id: string,
  approverId: string
): Promise<VacationRequest> {
  return fetchAPI<VacationRequest>(`/requests/${id}/approve`, {
    method: 'PUT',
    body: JSON.stringify({ approverId }),
  });
}

export async function rejectRequest(
  id: string,
  approverId: string,
  reason?: string
): Promise<VacationRequest> {
  return fetchAPI<VacationRequest>(`/requests/${id}/reject`, {
    method: 'PUT',
    body: JSON.stringify({ approverId, reason }),
  });
}
