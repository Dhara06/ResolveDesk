import { validationResult } from 'express-validator';
import Comment from '../models/Comment.js';
import Ticket from '../models/Ticket.js';

function ensureValidRequest(req) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const error = new Error('Please correct the highlighted input fields.');
    error.statusCode = 400;
    error.details = result.array().map(({ path, msg }) => ({ field: path, message: msg }));
    throw error;
  }
}

function ticketNotFound() {
  const error = new Error('Ticket not found.');
  error.statusCode = 404;
  return error;
}

async function getAuthorizedTicket(req) {
  const ticket = await Ticket.findById(req.params.ticketId);

  if (!ticket) {
    throw ticketNotFound();
  }

  if (req.user.role === 'admin') {
    return ticket;
  }

  if (req.user.role === 'customer' && ticket.customer.equals(req.user._id)) {
    return ticket;
  }

  if (
    req.user.role === 'agent' &&
    ticket.assignedAgent &&
    ticket.assignedAgent.equals(req.user._id)
  ) {
    return ticket;
  }

  throw ticketNotFound();
}

export async function addComment(req, res) {
  ensureValidRequest(req);
  const ticket = await getAuthorizedTicket(req);
  const comment = await Comment.create({
    ticket: ticket._id,
    author: req.user._id,
    message: req.body.message,
  });

  const populatedComment = await Comment.findById(comment._id).populate(
    'author',
    'name email role',
  );

  return res.status(201).json({ comment: populatedComment });
}

export async function getComments(req, res) {
  ensureValidRequest(req);
  const ticket = await getAuthorizedTicket(req);
  const comments = await Comment.find({ ticket: ticket._id })
    .populate('author', 'name email role')
    .sort({ createdAt: 1, _id: 1 });

  return res.status(200).json({ comments });
}
