import { Router } from "express";
import * as authController from '../controllers/auth.js'
import * as validation from '../middleware/validation.js'

const router = Router();

router.post('/register', validation.CreateUser, authController.register);
router.post('/login', validation.Login, authController.login);
router.post('/logout', authController.logout);
router.get('/verify-email', authController.verifyEmail);
router.post('/resend-email', authController.resendEmail);
router.get('/refresh-token', authController.refreshToken);


export default router;