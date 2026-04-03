import { Router } from 'express';
import { createRecord, getRecords, updateRecord, deleteRecord } from '../controllers/records.controller';
import { authMiddleware, roleMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/', getRecords);
router.post('/', roleMiddleware('admin', 'analyst'), createRecord);
router.patch('/:id', roleMiddleware('admin', 'analyst'), updateRecord);
router.delete('/:id', roleMiddleware('admin'), deleteRecord);

export default router;
