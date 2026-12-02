import { verifyToken } from '@clerk/backend';
import { neon } from '@neondatabase/serverless';

export const sql = neon(process.env.DATABASE_URL_APP!);

export async function getCaller(request: Request) {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return null;

  let clerkUserId: string;
  try {
    const claims = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY! });
    clerkUserId = claims.sub;
  } catch {
    return null;
  }

  const rows = await sql`select * from auth_lookup_user(${clerkUserId})`;
  return rows[0] ?? null;
}