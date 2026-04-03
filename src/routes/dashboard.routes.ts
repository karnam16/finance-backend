import { Router } from 'express';
import { getSummary, getCategoryTotals, getMonthlyTrends, getRecentActivity } from '../controllers/dashboard.controller';
import { authMiddleware, roleMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/summary', getSummary);
router.get('/recent', getRecentActivity);
router.get('/categories', roleMiddleware('analyst', 'admin'), getCategoryTotals);
router.get('/trends', roleMiddleware('analyst', 'admin'), getMonthlyTrends);

export default router;
