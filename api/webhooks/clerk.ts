import { neon } from "@neondatabase/serverless";
import { Webhook } from "svix";

type ClerkUserCreated = {
  type: string;
  data: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    primary_email_address_id: string | null;
    email_addresses: { id: string; email_address: string }[];
  };
};

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  const dbUrl = process.env.DATABASE_URL;
  if (!secret || !dbUrl) {
    console.error("clerk webhook: missing server configuration");
    return new Response("Server misconfigured", { status: 500 });
  }

  // Signature check needs the raw, unparsed body.
  const payload = await request.text();

    try {
    new Webhook(secret).verify(payload, {
      "svix-id": request.headers.get("svix-id") ?? "",
      "svix-timestamp": request.headers.get("svix-timestamp") ?? "",
      "svix-signature": request.headers.get("svix-signature") ?? "",
    });
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }
// Signature verified, so the body is authentic and safe to parse.
  const event = JSON.parse(payload) as ClerkUserCreated;

  // Only user.created is handled; acknowledge everything else.
  if (event.type !== "user.created") {
    return new Response("Ignored", { status: 200 });
  }

  const { id: clerkUserId, first_name, last_name } = event.data;
  const email =
    event.data.email_addresses.find(
      (e) => e.id === event.data.primary_email_address_id
    )?.email_address ?? event.data.email_addresses[0]?.email_address;

  if (!email) {
    console.error("clerk webhook: user has no email", clerkUserId);
    return new Response("User has no email", { status: 400 });
  }

  const fullName = [first_name, last_name].filter(Boolean).join(" ") || null;
  const orgName = fullName ? `${fullName}'s Organization` : "My Organization";

  // Privileged (owner) connection: the one path RLS does not cover.
  const sql = neon(dbUrl);

  try {
    // One statement = atomic: org and user are both created or neither is.
    await sql`
      with new_org as (
        insert into organizations (name, email)
        values (${orgName}::text, ${email}::text)
        returning id
      )
      insert into users (clerk_user_id, organization_id, email, role, full_name)
      select ${clerkUserId}::text, id, ${email}::text, 'manager', ${fullName}::text
      from new_org
    `;
  } catch (err) {
    // 23505 = unique violation: this Clerk user already exists (retry).
    if ((err as { code?: string }).code === "23505") {
      return new Response("Already processed", { status: 200 });
    }
    console.error("clerk webhook: insert failed", clerkUserId);
    return new Response("Database error", { status: 500 });
  }

  return new Response("Created", { status: 201 });
}