import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { login, logout, logoutAll, me, refresh, register } from '../controllers/auth.controllers';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
} from '../validations/auth.validator';

const router:Router = Router();

// Public routes
router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', validate(refreshTokenSchema), refresh);

// Protected routes
router.get('/me', authenticate, me);
router.post('/logout', authenticate, logout);
router.post('/logout-all', authenticate, logoutAll);

export default router;