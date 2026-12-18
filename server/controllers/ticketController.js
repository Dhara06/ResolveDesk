import { validationResult } from 'express-validator';
import mongoose from 'mongoose';
import Ticket from '../models/Ticket.js';
import User from '../models/User.js';

function ensureValidRequest(req) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const error = new Error('Please correct the highlighted input fields.');
    error.statusCode = 400;
    error.details = result.array().map(({ path, msg }) => ({ field: path, message: msg }));
    throw error;
  }
}

function ensureStaff(user) {
  if (user.role !== 'agent' && user.role !== 'admin') {
    const error = new Error('Only agents and admins can update tickets.');
    error.statusCode = 403;
    throw error;
  }
}

function ticketNotFound() {
  const error = new Error('Ticket not found.');
  error.statusCode = 404;
  return error;
}

export async function createTicket(req, res) {
  ensureValidRequest(req);

  if (req.user.role !== 'customer') {
    return res.status(403).json({ message: 'Only customers can create tickets.' });
  }

  const { title, description, category, priority } = req.body;
  const ticket = await Ticket.create({
    title,
    description,
    category,
    ...(priority === undefined ? {} : { priority }),
    customer: req.user._id,
  });

  return res.status(201).json({ ticket });
}

export async function getTickets(req, res) {
  let filter;

  if (req.user.role === 'customer') {
    filter = { customer: req.user._id };
  } else if (req.user.role === 'agent') {
    filter = {
      $or: [{ assignedAgent: req.user._id }, { assignedAgent: null }],
    };
  } else if (req.user.role === 'admin') {
    filter = {};
  } else {
    return res.status(403).json({ message: 'You are not allowed to view tickets.' });
  }

  const tickets = await Ticket.find(filter)
    .populate('customer', 'name email role')
    .populate('assignedAgent', 'name email role')
    .sort({ createdAt: -1 });

  return res.status(200).json({ tickets });
}

export async function getTicket(req, res) {
  ensureValidRequest(req);

  const ticket = await Ticket.findById(req.params.id)
    .populate('customer', 'name email role')
    .populate('assignedAgent', 'name email role');

  if (!ticket) {
    throw ticketNotFound();
  }

  if (
    req.user.role === 'customer' &&
    (!ticket.customer || !ticket.customer._id.equals(req.user._id))
  ) {
    throw ticketNotFound();
  }

  if (!['customer', 'agent', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ message: 'You are not allowed to view tickets.' });
  }

  return res.status(200).json({ ticket });
}

export async function updateTicket(req, res) {
  ensureValidRequest(req);
  ensureStaff(req.user);

  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) {
    throw ticketNotFound();
  }

  const { status, priority, assignedAgent } = req.body;

  if (assignedAgent !== undefined && assignedAgent !== null) {
    if (!mongoose.isValidObjectId(assignedAgent)) {
      const error = new Error('Assigned agent must be a valid user ID or null.');
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findById(assignedAgent).select('_id role');
    if (!user || user.role !== 'agent') {
      const error = new Error('Assigned user must have the agent role.');
      error.statusCode = 400;
      throw error;
    }
  }

  if (status !== undefined) ticket.status = status;
  if (priority !== undefined) ticket.priority = priority;
  if (assignedAgent !== undefined) ticket.assignedAgent = assignedAgent;

  await ticket.save();

  const populatedTicket = await Ticket.findById(ticket._id)
    .populate('customer', 'name email role')
    .populate('assignedAgent', 'name email role');

  return res.status(200).json({ ticket: populatedTicket });
}
