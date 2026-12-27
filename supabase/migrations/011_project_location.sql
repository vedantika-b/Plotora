alter table projects add column latitude numeric check(latitude between -90 and 90), add column longitude numeric check(longitude between -180 and 180);
create or replace function review_project_changes(p_id uuid,p_approve boolean,p_note text default null) returns void language plpgsql security definer set search_path=public as $$
declare cur projects; n projects;
begin
 if not is_admin() then raise exception 'Admin only'; end if;
 select * into cur from projects where id=p_id for update;
 if cur.pending_changes is null then raise exception 'No pending changes'; end if;
 if p_approve then
  n := jsonb_populate_record(cur, cur.pending_changes);
  update projects set name=n.name, city=n.city, description=n.description, type=n.type, image_path=n.image_path, layout_path=n.layout_path, latitude=n.latitude, longitude=n.longitude where id=p_id;
 end if;
 update projects set pending_changes=null where id=p_id;
 insert into listing_approvals(kind,listing_id,owner_id,decision,note,reviewer_id)
  values('project',p_id,cur.owner_id,case when p_approve then 'approved' else 'rejected' end,coalesce(p_note,'Edit to live project'),auth.uid());
end $$;
