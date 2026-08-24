import jwt from "jsonwebtoken";

const accessSecret = () => process.env.JWT_ACCESS_SECRET || "development-access-secret-change-me";
const refreshSecret = () => process.env.JWT_REFRESH_SECRET || "development-refresh-secret-change-me";

export function signAccessToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, accessSecret(), {
    expiresIn: process.env.ACCESS_TOKEN_TTL || "15m"
  });
}

export function signRefreshToken(user) {
  return jwt.sign({ sub: user._id.toString(), type: "refresh" }, refreshSecret(), {
    expiresIn: process.env.REFRESH_TOKEN_TTL || "7d"
  });
}

export const verifyAccessToken = (token) => jwt.verify(token, accessSecret());
export const verifyRefreshToken = (token) => jwt.verify(token, refreshSecret());
