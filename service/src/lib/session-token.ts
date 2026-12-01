import { signSession, verifySession } from "./token.js";
export interface SessionClaims { userId: number; tokenVersion: number }
export function signSessionToken(userId: number, tokenVersion: number) { return signSession({id:userId,tokenVersion}); }
export function verifySessionToken(token: string): SessionClaims | null { try { const value=verifySession(token); return {userId:value.id,tokenVersion:value.version}; } catch { return null; } }
