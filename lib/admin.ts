import { NextRequest } from 'next/server';

/**
 * MVP-grade admin check: a single shared secret sent as a header.
 * This is intentionally simple for a 3-day build. Before handling real
 * money, replace with real authentication (e.g. a login + session, or
 * NextAuth) and per-admin accounts with an audit log.
 */
export function isAdminRequest(req: NextRequest): boolean {
  const provided = req.headers.get('x-admin-secret');
  const expected = process.env.ADMIN_SECRET;
  if (!expected) return false;
  return provided === expected;
}
