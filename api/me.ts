import { getCaller, sql } from './_lib/auth.js';

export async function GET(request: Request) {
  const caller = await getCaller(request);
  if (!caller) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const [, , orgs] = await sql.transaction([
    sql`select set_config('app.current_org_id', ${caller.organization_id}, true)`,
    sql`select set_config('app.current_role', ${caller.role}, true)`,
    sql`select id, name from organizations`,
  ]);

  return Response.json({ role: caller.role, organization: orgs[0] ?? null });
}