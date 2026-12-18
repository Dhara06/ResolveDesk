import { Router } from 'express';
import { body } from 'express-validator';
import { getMe, login, register } from '../controllers/authController.js';
import authenticate from '../middleware/auth.js';

const router = Router();

const emailValidation = body('email')
  .trim()
  .isEmail()
  .withMessage('Enter a valid email address.')
  .normalizeEmail();

router.post(
  '/register',
  body('name')
    .isString()
    .withMessage('Name is required.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Name is required.'),
  emailValidation,
  body('password')
    .isString()
    .withMessage('Password is required.')
    .bail()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long.'),
  register,
);

router.post(
  '/login',
  emailValidation,
  body('password').isString().withMessage('Password is required.').notEmpty(),
  login,
);

router.get('/me', authenticate, getMe);

export default router;
