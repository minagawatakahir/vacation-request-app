import { Router, Request, Response } from 'express';
import { VacationRequestService } from '../services/vacation-request-service';
import { logger } from '../middleware/logger';
import { RequestWithId } from '../middleware/request-logger';
import { HttpStatus } from '../models/enums';

/**
 * Vacation Request Routes
 */
export function createRequestsRouter(service: VacationRequestService): Router {
  const router = Router();

  /**
   * POST /api/v1/requests
   * 新規休暇申請の作成
   */
  router.post('/', async (req: Request, res: Response): Promise<void> => {
    const requestId = (req as RequestWithId).requestId;

    try {
      logger.info({ message: 'Creating vacation request', requestId, body: req.body });
      const request = await service.createRequest(req.body);
      res.status(HttpStatus.CREATED).json(request);
    } catch (err) {
      throw err;
    }
  });

  /**
   * GET /api/v1/requests
   * すべての休暇申請を取得
   */
  router.get('/', async (req: Request, res: Response): Promise<void> => {
    const requestId = (req as RequestWithId).requestId;
    const { employeeId } = req.query;

    try {
      logger.info({ message: 'Fetching vacation requests', requestId, employeeId });

      let requests;
      if (employeeId) {
        requests = await service.listRequestsByEmployee(employeeId as string);
      } else {
        requests = await service.listAllRequests();
      }

      res.status(HttpStatus.OK).json(requests);
    } catch (err) {
      throw err;
    }
  });

  /**
   * GET /api/v1/requests/:id
   * 特定の休暇申請を取得
   */
  router.get('/:id', async (req: Request, res: Response): Promise<void> => {
    const requestId = (req as RequestWithId).requestId;
    const { id } = req.params;

    try {
      logger.info({ message: 'Fetching vacation request by ID', requestId, vacationRequestId: id });
      const request = await service.getRequestById(id);
      res.status(HttpStatus.OK).json(request);
    } catch (err) {
      throw err;
    }
  });

  /**
   * PUT /api/v1/requests/:id/approve
   * 休暇申請を承認
   */
  router.put('/:id/approve', async (req: Request, res: Response): Promise<void> => {
    const requestId = (req as RequestWithId).requestId;
    const { id } = req.params;

    try {
      logger.info({ message: 'Approving vacation request', requestId, vacationRequestId: id, body: req.body });
      const request = await service.approveRequest(id, req.body);
      res.status(HttpStatus.OK).json(request);
    } catch (err) {
      throw err;
    }
  });

  /**
   * PUT /api/v1/requests/:id/reject
   * 休暇申請を却下
   */
  router.put('/:id/reject', async (req: Request, res: Response): Promise<void> => {
    const requestId = (req as RequestWithId).requestId;
    const { id } = req.params;

    try {
      logger.info({ message: 'Rejecting vacation request', requestId, vacationRequestId: id, body: req.body });
      const request = await service.rejectRequest(id, req.body);
      res.status(HttpStatus.OK).json(request);
    } catch (err) {
      throw err;
    }
  });

  return router;
}
