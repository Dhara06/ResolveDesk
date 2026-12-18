import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import User from '../models/User.js';

const passwordRounds = 12;
const tokenLifetime = '1d';

function getValidationErrors(req) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const error = new Error('Please correct the highlighted input fields.');
    error.statusCode = 400;
    error.details = result.array().map(({ path, msg }) => ({ field: path, message: msg }));
    throw error;
  }
}

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    const error = new Error('JWT_SECRET is required for authentication.');
    error.statusCode = 500;
    throw error;
  }

  return process.env.JWT_SECRET;
}

function createToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, getJwtSecret(), {
    expiresIn: tokenLifetime,
  });
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function register(req, res) {
  getValidationErrors(req);

  const { name, email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const hashedPassword = await bcrypt.hash(password, passwordRounds);

  try {
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    throw error;
  }
}

export async function login(req, res) {
  getValidationErrors(req);

  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  const passwordMatches = user
    ? await bcrypt.compare(password, user.password)
    : false;

  if (!passwordMatches) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  return res.status(200).json({
    token: createToken(user),
    user: publicUser(user),
  });
}

export async function getMe(req, res) {
  return res.status(200).json({ user: publicUser(req.user) });
}
