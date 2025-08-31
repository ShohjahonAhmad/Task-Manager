import { Router } from "express";
import * as testEmailsController from '../controllers/testEmail.js';
const router = Router();
router.post("/", testEmailsController.sendMail);
export default router;
