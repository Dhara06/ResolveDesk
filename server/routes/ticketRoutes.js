import { Router } from 'express';
import { body, param } from 'express-validator';
import { addComment, getComments } from '../controllers/commentController.js';
import {
  createTicket,
  getTicket,
  getTickets,
  updateTicket,
} from '../controllers/ticketController.js';
import authenticate from '../middleware/auth.js';

const router = Router();
const priorities = ['low', 'medium', 'high', 'urgent'];
const statuses = ['open', 'in_progress', 'resolved', 'closed'];

function restrictFields(allowedFields) {
  return (req, _res, next) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      const error = new Error('Request body must be an object.');
      error.statusCode = 400;
      return next(error);
    }

    const unsupportedFields = Object.keys(req.body).filter((field) => !allowedFields.includes(field));
    if (unsupportedFields.length > 0) {
      const error = new Error(`Unsupported field: ${unsupportedFields[0]}.`);
      error.statusCode = 400;
      return next(error);
    }

    return next();
  };
}

function requireUpdateField(req, _res, next) {
  if (Object.keys(req.body).length === 0) {
    const error = new Error('At least one update field is required.');
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

router.use(authenticate);

router.post(
  '/',
  restrictFields(['title', 'description', 'category', 'priority']),
  body('title').isString().withMessage('Title is required.').bail().trim().notEmpty().withMessage('Title is required.'),
  body('description')
    .isString()
    .withMessage('Description is required.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Description is required.'),
  body('category')
    .isString()
    .withMessage('Category is required.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Category is required.'),
  body('priority').optional().isIn(priorities).withMessage('Priority must be low, medium, high, or urgent.'),
  createTicket,
);

router.get('/', getTickets);

router.get('/:id', param('id').isMongoId().withMessage('Ticket ID must be valid.'), getTicket);

router.patch(
  '/:id',
  param('id').isMongoId().withMessage('Ticket ID must be valid.'),
  restrictFields(['status', 'priority', 'assignedAgent']),
  requireUpdateField,
  body('status').optional().isIn(statuses).withMessage('Status is not valid.'),
  body('priority').optional().isIn(priorities).withMessage('Priority must be low, medium, high, or urgent.'),
  body('assignedAgent')
    .optional({ nullable: true })
    .isMongoId()
    .withMessage('Assigned agent must be a valid user ID or null.'),
  updateTicket,
);

function restrictCommentFields(req, _res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    const error = new Error('Request body must be an object.');
    error.statusCode = 400;
    return next(error);
  }

  const unsupportedField = Object.keys(req.body).find((field) => field !== 'message');
  if (unsupportedField) {
    const error = new Error(`Unsupported field: ${unsupportedField}.`);
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

router.post(
  '/:ticketId/comments',
  param('ticketId').isMongoId().withMessage('Ticket ID must be valid.'),
  restrictCommentFields,
  body('message')
    .isString()
    .withMessage('Message is required.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Message cannot be empty.'),
  addComment,
);

router.get(
  '/:ticketId/comments',
  param('ticketId').isMongoId().withMessage('Ticket ID must be valid.'),
  getComments,
);

export default router;
