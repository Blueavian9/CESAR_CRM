begin;

create or replace function auth_lookup_user(p_clerk_user_id text)
returns table (user_id uuid, organization_id uuid, role text)
language sql stable security definer
set search_path = public, pg_temp
as $$
  select u.id, u.organization_id, u.role
  from public.users u
  where u.clerk_user_id = p_clerk_user_id
$$;

revoke all on function auth_lookup_user(text) from public;
grant execute on function auth_lookup_user(text) to app_user;

-- Read-only for the app; with no write policy, writes are denied
drop policy users_isolation on users;
create policy users_select on users for select
  using (organization_id = current_org_id() and current_app_role() <> 'tenant');

drop policy org_isolation on organizations;
create policy org_select on organizations for select
  using (id = current_org_id());

commit;