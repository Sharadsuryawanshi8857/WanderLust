import { User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../utils/jwt.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role === 'host' ? 'host' : 'guest',
  });

  const token = signToken(user);

  sendSuccess(res, {
    statusCode: 201,
    message: 'Account created successfully',
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user);

  // Strip password before sending JSON response
  const safeUser = user.toJSON();

  sendSuccess(res, {
    message: 'Logged in successfully',
    data: { user: safeUser, token },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  sendSuccess(res, {
    message: 'Logged out successfully',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Current user fetched',
    data: { user: req.user },
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone', 'location', 'bio', 'avatar'];
  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  sendSuccess(res, {
    message: 'Profile updated successfully',
    data: { user: updatedUser },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  const isCurrentValid = await user.comparePassword(currentPassword);

  if (!isCurrentValid) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  const token = signToken(user);

  sendSuccess(res, {
    message: 'Password updated successfully',
    data: { user: user.toJSON(), token },
  });
});
