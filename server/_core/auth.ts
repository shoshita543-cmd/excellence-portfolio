import { parse as parseCookieHeader } from "cookie";
import type { Request } from "express";
import { jwtVerify, SignJWT } from "jose";
import type { User } from "../../drizzle/schema";
import { COOKIE_NAME, SESSION_DURATION_SECONDS } from "../../shared/const";
import * as db from "../db";

const SESSION_ISSUER = "excellence-portfolio";
const SESSION_AUDIENCE = "excellence-web";

export type AuthenticatedUser = Omit<User, "passwordHash">;

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters");
  }
  return new TextEncoder().encode(secret);
}

export function toAuthenticatedUser(user: User): AuthenticatedUser {
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function createSessionToken(userId: number) {
  return new SignJWT({ type: "session" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(String(userId))
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function authenticateRequest(
  req: Request
): Promise<AuthenticatedUser | null> {
  const cookies = parseCookieHeader(req.headers.cookie ?? "");
  const token = cookies[COOKIE_NAME];
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
      issuer: SESSION_ISSUER,
      audience: SESSION_AUDIENCE,
    });
    const userId = Number(payload.sub);
    if (!Number.isSafeInteger(userId) || userId <= 0) return null;
    const user = await db.getUserById(userId);
    return user ? toAuthenticatedUser(user) : null;
  } catch {
    return null;
  }
}
