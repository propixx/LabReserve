import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/tokens.js";

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/auth"
});

async function issueSession(user, res) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await user.save({ validateBeforeSave: false });
  res.cookie("refreshToken", refreshToken, cookieOptions());
  return accessToken;
}

export async function register(req, res) {
  const { name, email, password, department = "" } = req.body;
  if (!name?.trim() || !email?.trim() || !password) throw new ApiError(400, "Name, email, and password are required");
  if (password.length < 8) throw new ApiError(400, "Password must be at least 8 characters");

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) throw new ApiError(409, "An account with this email already exists");

  const user = new User({ name: name.trim(), email: normalizedEmail, department: department.trim() });
  await user.setPassword(password);
  await user.save();
  const accessToken = await issueSession(user, res);
  res.status(201).json({ success: true, data: { user: user.toPublicJSON(), accessToken } });
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, "Email and password are required");

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash +refreshTokenHash");
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, "Email or password is incorrect");

  const accessToken = await issueSession(user, res);
  res.json({ success: true, data: { user: user.toPublicJSON(), accessToken } });
}

export async function refresh(req, res) {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (!token) throw new ApiError(401, "Refresh token is required");

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, "Refresh token is invalid or expired");
  }

  const user = await User.findById(payload.sub).select("+refreshTokenHash");
  if (!user?.refreshTokenHash || !(await bcrypt.compare(token, user.refreshTokenHash))) {
    throw new ApiError(401, "Refresh session is no longer valid");
  }
  const accessToken = await issueSession(user, res);
  res.json({ success: true, data: { user: user.toPublicJSON(), accessToken } });
}

export async function logout(req, res) {
  const token = req.cookies.refreshToken;
  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      await User.findByIdAndUpdate(payload.sub, { refreshTokenHash: null });
    } catch {
      // An invalid/expired cookie is still safe to clear.
    }
  }
  res.clearCookie("refreshToken", { ...cookieOptions(), maxAge: undefined });
  res.json({ success: true, data: { message: "Logged out" } });
}

export function me(req, res) {
  res.json({ success: true, data: { user: req.user.toPublicJSON() } });
}
