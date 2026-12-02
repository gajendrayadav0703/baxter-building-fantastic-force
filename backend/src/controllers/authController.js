import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Hero } from '../models/Hero.js';
import { loginSchema, registerSchema } from '../validators/authValidator.js';

function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      heroId: user.heroId?._id || user.heroId,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

function buildValidationError(res, zodError) {
  const fieldErrors = zodError.flatten().fieldErrors;
  const firstMessage =
    Object.values(fieldErrors).flat()[0] || 'Please check the submitted fields.';

  return res.status(400).json({
    success: false,
    message: firstMessage,
    errors: fieldErrors,
  });
}

/**
 * POST /api/auth/register
 * Registers a new user. The first account created becomes 'commander'; subsequent accounts default to 'operator'.
 */
export async function register(req, res, next) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return buildValidationError(res, parsed.error);
    }

    const { name, username, email, password } = parsed.data;

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      const conflictField =
        existingUser.email === email ? 'An account with this email already exists.' : 'This username is already taken.';
      return res.status(409).json({
        success: false,
        message: conflictField,
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const existingCount = await User.countDocuments();
    const role = existingCount === 0 ? 'commander' : 'operator';

    const user = await User.create({
      name,
      username,
      email,
      passwordHash,
      role,
    });

    const token = signAuthToken(user);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with that email or username already exists.',
      });
    }
    return next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticates a user by email or username and returns a signed JWT.
 */
export async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return buildValidationError(res, parsed.error);
    }

    const { identifier, password } = parsed.data;
    const normalizedIdentifier = identifier.toLowerCase();

    const user = await User.findOne({
      $or: [{ email: normalizedIdentifier }, { username: normalizedIdentifier }],
    }).select('+passwordHash').populate('heroId');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email/username or password.',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email/username or password.',
      });
    }

    const token = signAuthToken(user);

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/demo-login
 * Direct demo persona login for judges and testing (commander, hero, operator).
 */
export async function demoLogin(req, res, next) {
  try {
    const { roleKey } = req.body;
    let username = 'commander';
    if (roleKey === 'torch') username = 'torch';
    else if (roleKey === 'thing') username = 'thing';
    else if (roleKey === 'invisible') username = 'invisible';
    else if (roleKey === 'fantastic') username = 'fantastic';
    else if (roleKey === 'operator') username = 'operator';
    else if (roleKey === 'commander') username = 'commander';

    let user = await User.findOne({ username }).populate('heroId');
    if (!user) {
      // Auto seed users if not found
      await seedUsersInternal();
      user = await User.findOne({ username }).populate('heroId');
    }

    if (!user) {
      return res.status(404).json({ success: false, message: `Demo user "${username}" not found` });
    }

    const token = signAuthToken(user);
    return res.status(200).json({
      success: true,
      message: `Signed in as ${user.name} (${user.role.toUpperCase()})`,
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

async function seedUsersInternal() {
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const heroes = await Hero.find();
  const torchHero = heroes.find((h) => h.codename === 'Human Torch');
  const thingHero = heroes.find((h) => h.codename === 'The Thing');
  const invisibleHero = heroes.find((h) => h.codename === 'Invisible Woman');
  const fantasticHero = heroes.find((h) => h.codename === 'Mister Fantastic');

  const accounts = [
    {
      name: 'Commander',
      username: 'commander',
      email: 'commander@baxter.io',
      role: 'commander',
      passwordHash,
      heroId: null,
    },
    {
      name: 'Johnny Storm (Human Torch)',
      username: 'torch',
      email: 'johnny@baxter.io',
      role: 'hero',
      passwordHash,
      heroId: torchHero?._id || null,
    },
    {
      name: 'Ben Grimm (The Thing)',
      username: 'thing',
      email: 'ben@baxter.io',
      role: 'hero',
      passwordHash,
      heroId: thingHero?._id || null,
    },
    {
      name: 'Sue Storm (Invisible Woman)',
      username: 'invisible',
      email: 'sue@baxter.io',
      role: 'hero',
      passwordHash,
      heroId: invisibleHero?._id || null,
    },
    {
      name: 'Reed Richards (Mister Fantastic)',
      username: 'fantastic',
      email: 'fantastic@baxter.io',
      role: 'hero',
      passwordHash,
      heroId: fantasticHero?._id || null,
    },
    {
      name: 'Operational Staff (Surveillance)',
      username: 'operator',
      email: 'staff@baxter.io',
      role: 'operator',
      passwordHash,
      heroId: null,
    },
  ];

  for (const acc of accounts) {
    await User.findOneAndUpdate(
      { username: acc.username },
      { $set: acc },
      { upsert: true, new: true }
    );
  }
}

/**
 * GET/POST /api/auth/seed-users
 * Seeds all Fantastic Four hero accounts, commander account, and operator account.
 */
export async function seedUsers(req, res, next) {
  try {
    await seedUsersInternal();
    const users = await User.find({}, '-passwordHash').populate('heroId');
    return res.status(200).json({
      success: true,
      message: 'Demo accounts seeded successfully for Commander, Heroes, and Operator.',
      data: users,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns the authenticated user profile.
 */
export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user.toJSON(),
  });
}

/**
 * POST /api/auth/logout
 * Stateless JWT logout acknowledgement; client clears stored token.
 */
export async function logout(_req, res) {
  return res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
}
