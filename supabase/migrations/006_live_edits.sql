alter table properties add column pending_changes jsonb;
create function guard_property() returns trigger language plpgsql as $$
declare changes jsonb; availability_now text;
begin
 if auth.uid() is null or is_admin() then return new; end if;
 if tg_op='UPDATE' and old.status='approved' then
  changes := to_jsonb(new) - array['id','owner_id','status','featured','created_at','availability','pending_changes'];
  availability_now := new.availability;
  if changes = to_jsonb(old) - array['id','owner_id','status','featured','created_at','availability','pending_changes'] then changes := null; end if;
  new := old; new.availability := availability_now; new.pending_changes := changes; return new;
 end if;
 new.status:='pending'; new.featured:=false; new.pending_changes:=null; return new;
end $$;
drop trigger guard on properties;
create trigger guard before insert or update on properties for each row execute function guard_property();

create function review_changes(p_id uuid,p_approve boolean,p_note text default null) returns void language plpgsql security definer set search_path=public as $$
declare cur properties; n properties;
begin
 if not is_admin() then raise exception 'Admin only'; end if;
 select * into cur from properties where id=p_id for update;
 if cur.pending_changes is null then raise exception 'No pending changes'; end if;
 if p_approve then
  n := jsonb_populate_record(cur, cur.pending_changes);
  if n.project_id is not null and not exists(select 1 from projects where id=n.project_id and owner_id=cur.owner_id) then raise exception 'Invalid project'; end if;
  update properties set project_id=n.project_id, plot_number=n.plot_number, project_name=n.project_name, city=n.city, locality=n.locality,
   area_sqft=n.area_sqft, price=n.price, type=n.type, facing=n.facing, contact_whatsapp=n.contact_whatsapp, description=n.description,
   dimensions=n.dimensions, amenities=n.amenities, latitude=n.latitude, longitude=n.longitude where id=p_id;
 end if;
 update properties set pending_changes=null where id=p_id;
 insert into listing_approvals(kind,listing_id,owner_id,decision,note,reviewer_id)
  values('property',p_id,cur.owner_id,case when p_approve then 'approved' else 'rejected' end,coalesce(p_note,'Edit to live listing'),auth.uid());
end $$;
revoke execute on function review_changes from public, anon; grant execute on function review_changes to authenticated;
