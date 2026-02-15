import { Request, Response } from 'express';
import { VacationRequestService } from '../services/vacation-request-service';
import { logger } from '../middleware/logger';
import { RequestWithId } from '../middleware/request-logger';
import { HttpStatus } from '../models/enums';
import { APIResponse } from '../models/vacation-request';
import { VacationRequest } from '../models/vacation-request';

export class RequestsController {
  constructor(private service: VacationRequestService) {}

  createRequest = async (req: Request, res: Response): Promise<void> => {
    const requestId = (req as RequestWithId).requestId;
    logger.info({ message: 'Creating vacation request', requestId, body: req.body });

    const request = await this.service.createRequest(req.body);
    const response: APIResponse<VacationRequest> = {
      data: request,
      timestamp: new Date().toISOString(),
    };
    res.status(HttpStatus.CREATED).json(response);
  };

  listRequests = async (req: Request, res: Response): Promise<void> => {
    const requestId = (req as RequestWithId).requestId;
    const { employeeId } = req.query;
    logger.info({ message: 'Fetching vacation requests', requestId, employeeId });

    let requests: VacationRequest[];
    if (employeeId) {
      requests = await this.service.listRequestsByEmployee(employeeId as string);
    } else {
      requests = await this.service.listAllRequests();
    }

    const response: APIResponse<VacationRequest[]> = {
      data: requests,
      timestamp: new Date().toISOString(),
    };
    res.status(HttpStatus.OK).json(response);
  };

  getRequestById = async (req: Request, res: Response): Promise<void> => {
    const requestId = (req as RequestWithId).requestId;
    const { id } = req.params;
    logger.info({ message: 'Fetching vacation request by ID', requestId, vacationRequestId: id });

    const request = await this.service.getRequestById(id);
    const response: APIResponse<VacationRequest> = {
      data: request,
      timestamp: new Date().toISOString(),
    };
    res.status(HttpStatus.OK).json(response);
  };

  approveRequest = async (req: Request, res: Response): Promise<void> => {
    const requestId = (req as RequestWithId).requestId;
    const { id } = req.params;
    logger.info({ message: 'Approving vacation request', requestId, vacationRequestId: id, body: req.body });

    const request = await this.service.approveRequest(id, req.body);
    const response: APIResponse<VacationRequest> = {
      data: request,
      timestamp: new Date().toISOString(),
    };
    res.status(HttpStatus.OK).json(response);
  };

  rejectRequest = async (req: Request, res: Response): Promise<void> => {
    const requestId = (req as RequestWithId).requestId;
    const { id } = req.params;
    logger.info({ message: 'Rejecting vacation request', requestId, vacationRequestId: id, body: req.body });

    const request = await this.service.rejectRequest(id, req.body);
    const response: APIResponse<VacationRequest> = {
      data: request,
      timestamp: new Date().toISOString(),
    };
    res.status(HttpStatus.OK).json(response);
  };
}
