import type { CookieOptions } from "express";

export const sessionCookieName = "lms_token";

export function sessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    maxAge: 60 * 60 * 1000,
  };
}
