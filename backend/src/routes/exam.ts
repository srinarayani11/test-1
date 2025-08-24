import { Router } from 'express';
import { body, param } from 'express-validator';
import { examController } from '../controllers/examController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { handleValidationErrors } from '../middleware/validation';
const router = Router();

// Apply authentication to all exam routes
router.use(authenticateToken);

// Validation rules
const createExamValidation = [
  body('title').trim().isLength({ min: 1 }).withMessage('Exam title is required'),
  body('description').optional().trim(),
  body('duration').isInt({ min: 1 }).withMessage('Duration must be a positive integer'),
  body('startTime').isISO8601().withMessage('Valid start time is required'),
  body('endTime').isISO8601().withMessage('Valid end time is required'),
  body('instructions').optional().trim(),
  body('questions').isArray({ min: 1 }).withMessage('At least one question is required'),
  handleValidationErrors
];

const updateExamValidation = [
  param('id').isInt().withMessage('Valid exam ID is required'),
  body('title').optional().trim().isLength({ min: 1 }),
  body('description').optional().trim(),
  body('duration').optional().isInt({ min: 1 }),
  body('startTime').optional().isISO8601(),
  body('endTime').optional().isISO8601(),
  body('instructions').optional().trim(),
  handleValidationErrors
];

// Routes
router.post('/', 
  authorizeRoles('admin', 'proctor'), 
  createExamValidation, 
  examController.createExam
);

router.get('/', 
  examController.getExams
);

router.get('/:id', 
  param('id').isInt().withMessage('Valid exam ID is required'),
  handleValidationErrors,
  examController.getExam
);

router.put('/:id', 
  authorizeRoles('admin', 'proctor'), 
  updateExamValidation, 
  examController.updateExam
);

router.delete('/:id', 
  authorizeRoles('admin', 'proctor'),
  param('id').isInt().withMessage('Valid exam ID is required'),
  handleValidationErrors,
  examController.deleteExam
);

router.post('/:id/start', 
  authorizeRoles('candidate'),
  param('id').isInt().withMessage('Valid exam ID is required'),
  handleValidationErrors,
  examController.startExam
);

router.post('/:id/submit', 
  authorizeRoles('candidate'),
  param('id').isInt().withMessage('Valid exam ID is required'),
  body('answers').isArray().withMessage('Answers array is required'),
  handleValidationErrors,
  examController.submitExam
);

router.get('/:id/results', 
  param('id').isInt().withMessage('Valid exam ID is required'),
  handleValidationErrors,
  examController.getExamResults
);

export default router;