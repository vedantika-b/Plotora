create function lister_info(p_id uuid) returns table(full_name text, role text) language sql stable security definer set search_path=public as $$
 select pr.full_name, pr.role from profiles pr where pr.id in (
  select owner_id from properties where id=p_id and status='approved'
  union select owner_id from projects where id=p_id and status='approved') $$;
grant execute on function lister_info to anon, authenticated;
