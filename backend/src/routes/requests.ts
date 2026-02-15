import { Router } from 'express';
import { RequestsController } from '../controllers/requests-controller';
import { VacationRequestService } from '../services/vacation-request-service';

export function createRequestsRouter(service: VacationRequestService): Router {
  const router = Router();
  const controller = new RequestsController(service);

  router.post('/', controller.createRequest);
  router.get('/', controller.listRequests);
  router.get('/:id', controller.getRequestById);
  router.put('/:id/approve', controller.approveRequest);
  router.put('/:id/reject', controller.rejectRequest);

  return router;
}
