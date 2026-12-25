alter table properties add column dimensions text, add column amenities text,
 add column latitude numeric check(latitude between -90 and 90), add column longitude numeric check(longitude between -180 and 180);
alter table projects add column image_path text, add column layout_path text;
update storage.buckets set allowed_mime_types=array['image/jpeg','image/png','image/webp','application/pdf'] where id='plot-images';
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('documents','documents',false,5242880,array['image/jpeg','image/png','application/pdf']) on conflict(id) do nothing;
create policy documents_upload on storage.objects for insert to authenticated with check(bucket_id='documents' and (storage.foldername(name))[1]=auth.uid()::text);
create policy documents_read on storage.objects for select to authenticated using(bucket_id='documents' and ((storage.foldername(name))[1]=auth.uid()::text or is_admin()));
create table documents(id bigint generated always as identity primary key, property_id uuid not null references properties on delete cascade,
 owner_id uuid not null default auth.uid() references profiles, path text not null, name text not null);
alter table documents enable row level security;
grant select,insert on documents to authenticated;
create policy read on documents for select using(owner_id=auth.uid() or is_admin());
create policy add on documents for insert with check(owner_id=auth.uid() and path like auth.uid()::text||'/%' and exists(select 1 from properties p where p.id=property_id and p.owner_id=auth.uid()));
create function set_user_role(p_user uuid,p_role text) returns void language plpgsql security definer set search_path=public as $$
begin
 if not is_admin() then raise exception 'Admin only'; end if;
 if p_role not in('buyer','seller','agent') then raise exception 'Role not allowed'; end if;
 update profiles set role=p_role where id=p_user and role<>'admin';
end $$;
revoke execute on function set_user_role from public, anon; grant execute on function set_user_role to authenticated;
