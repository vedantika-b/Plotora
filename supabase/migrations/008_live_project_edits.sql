alter table projects add column pending_changes jsonb;
create function guard_project() returns trigger language plpgsql as $$
declare keys text[] := array['id','owner_id','status','featured','created_at','pending_changes']; changes jsonb;
begin
 if auth.uid() is null or is_admin() then return new; end if;
 if tg_op='UPDATE' and old.status='approved' then
  changes := to_jsonb(new) - keys;
  if changes = to_jsonb(old) - keys then changes := null; end if;
  new := old; new.pending_changes := changes; return new;
 end if;
 new.status:='pending'; new.featured:=false; new.pending_changes:=null; return new;
end $$;
drop trigger guard on projects;
create trigger guard before insert or update on projects for each row execute function guard_project();

create function review_project_changes(p_id uuid,p_approve boolean,p_note text default null) returns void language plpgsql security definer set search_path=public as $$
declare cur projects; n projects;
begin
 if not is_admin() then raise exception 'Admin only'; end if;
 select * into cur from projects where id=p_id for update;
 if cur.pending_changes is null then raise exception 'No pending changes'; end if;
 if p_approve then
  n := jsonb_populate_record(cur, cur.pending_changes);
  update projects set name=n.name, city=n.city, description=n.description, type=n.type, image_path=n.image_path, layout_path=n.layout_path where id=p_id;
 end if;
 update projects set pending_changes=null where id=p_id;
 insert into listing_approvals(kind,listing_id,owner_id,decision,note,reviewer_id)
  values('project',p_id,cur.owner_id,case when p_approve then 'approved' else 'rejected' end,coalesce(p_note,'Edit to live project'),auth.uid());
end $$;
revoke execute on function review_project_changes from public, anon; grant execute on function review_project_changes to authenticated;
