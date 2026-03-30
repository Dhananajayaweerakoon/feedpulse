import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  submitFeedback, getAllFeedback, getFeedbackById,
  updateFeedbackStatus, deleteFeedback, retriggerAnalysis, getAISummary
} from '../controllers/feedback.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: { success: false, data: null, error: 'Rate limit exceeded', message: 'Max 5 submissions per hour' },
});

// Public
router.post('/', submitLimiter, submitFeedback);

// Admin protected
router.get('/', authMiddleware, getAllFeedback);
router.get('/summary', authMiddleware, getAISummary);
router.get('/:id', authMiddleware, getFeedbackById);
router.patch('/:id', authMiddleware, updateFeedbackStatus);
router.delete('/:id', authMiddleware, deleteFeedback);
router.post('/:id/retrigger', authMiddleware, retriggerAnalysis);

export default router;