import { Router } from 'express';
// import { authenticate } from '../middlewares/auth.middleware';
import { uploadSingleFile, validateFile } from '../middlewares/upload.middleware';
import { uploadSingle } from '../controllers/upload.controller';

const router:Router = Router();

router.post(
  '/single',
//   authenticate,
  uploadSingleFile('file'),
  validateFile(['image/jpeg', 'image/png', 'application/pdf']),
  uploadSingle
);

export default router;