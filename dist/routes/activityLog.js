import { Router } from "express";
import * as activityLogsController from '../controllers/activityLog.js';
import isAdmin from "../middleware/isAdmin.js";
const router = Router();
router.get('/', activityLogsController.getActivityLogs);
router.get('/adminView', isAdmin, activityLogsController.adminViewActivityLogs);
export default router;
