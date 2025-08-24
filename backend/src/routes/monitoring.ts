import { Router } from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { monitoringController } from '../controllers/monitoringController';

const router = Router();

// Apply authentication to all monitoring routes
router.use(authenticateToken);

// Get monitoring data for specific exam session
router.get('/session/:sessionId', 
  authorizeRoles('admin', 'proctor'),
  monitoringController.getSessionData
);

// Get all alerts for a specific exam
router.get('/alerts/:examId',
  authorizeRoles('admin', 'proctor'),
  monitoringController.getExamAlerts
);

// Get real-time monitoring data for active exams
router.get('/active-exams',
  authorizeRoles('admin', 'proctor'),
  monitoringController.getActiveExams
);

// Generate new alert
router.post('/alert',
  authorizeRoles('admin', 'proctor', 'candidate'),
  monitoringController.createAlert
);

// Update alert status
router.patch('/alert/:alertId',
  authorizeRoles('admin', 'proctor'),
  monitoringController.updateAlert
);

// Get monitoring statistics
router.get('/stats/:examId',
  authorizeRoles('admin', 'proctor'),
  monitoringController.getMonitoringStats
);

export default router;