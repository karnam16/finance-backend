import { Router } from 'express';
import { getAllUsers, updateRole, updateStatus } from '../controllers/users.controller';
import { authMiddleware, roleMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);
router.use(roleMiddleware('admin'));

router.get('/', getAllUsers);
router.patch('/:id/role', updateRole);
router.patch('/:id/status', updateStatus);

export default router;
