import express from 'express';
import { protectRoute } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/multer.middleware.js';
import {
  signupController,
  loginController,
  logoutController,
  OnboardingController
} from '../controllers/auth.controller.js';

const router = express.Router();

router.post('/signup', signupController);
router.post('/login', loginController);
router.post('/logout', logoutController);
router.post('/onboarding', protectRoute, OnboardingController);
// TODO: Şifre Sıfırlama Akışı (İleride eklenecek)
// router.post('/forgot-password', forgotPasswordController);
// router.post('/reset-password/:token', resetPasswordController);

// Test rotası
router.get('/test', protectRoute, (req, res) => {
  res.status(200).json({ 
    message: 'You have accessed a protected route', 
    user: req.user 
  });
});
export default router;