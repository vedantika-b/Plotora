create table profiles(id uuid primary key references auth.users on delete cascade, full_name text, phone text,
 role text not null default 'buyer' check(role in('buyer','seller','agent','admin')), created_at timestamptz default now());
create table projects(id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references profiles,
 name text not null, city text not null, description text, status text not null default 'pending' check(status in('pending','approved','rejected','corrections')),
 featured boolean not null default false, created_at timestamptz default now());
create table properties(id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references profiles,
 project_id uuid references projects, plot_number text not null, project_name text not null, city text not null, locality text,
 area_sqft numeric not null check(area_sqft>0), price numeric not null check(price>0),
 type text not null check(type in('Residential','Commercial')), facing text,
 availability text not null default 'Available' check(availability in('Available','Sold')),
 contact_whatsapp text not null check(contact_whatsapp ~ '^[1-9][0-9]{9,14}$'), description text,
 status text not null default 'pending' check(status in('pending','approved','rejected','corrections')),
 featured boolean not null default false, created_at timestamptz default now());
create table property_images(id bigint generated always as identity primary key, property_id uuid not null references properties on delete cascade, path text not null);
create table plot_boundaries(property_id uuid primary key references properties on delete cascade, polygon jsonb not null);
create table plot_neighbors(property_id uuid references properties on delete cascade, neighbor_id uuid references properties on delete cascade, primary key(property_id,neighbor_id));
create table enquiries(id bigint generated always as identity primary key, property_id uuid not null references properties on delete cascade,
 buyer_id uuid not null default auth.uid() references profiles, message text, created_at timestamptz default now());
create table favourites(user_id uuid default auth.uid() references profiles on delete cascade, property_id uuid references properties on delete cascade, primary key(user_id,property_id));
create table listing_approvals(id bigint generated always as identity primary key, kind text, listing_id uuid, owner_id uuid, decision text, note text, reviewer_id uuid, created_at timestamptz default now());
create index on properties(status,city); create index on properties(owner_id); create index on properties(project_id);

create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;
create function new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into profiles(id,full_name,role) values(new.id,new.raw_user_meta_data->>'full_name',
 case when new.raw_user_meta_data->>'role' in('seller','agent') then new.raw_user_meta_data->>'role' else 'buyer' end); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function new_user();
create function guard_listing() returns trigger language plpgsql as $$
begin if auth.uid() is not null and not is_admin() then new.status:='pending'; new.featured:=false; end if; return new; end $$;
create trigger guard before insert or update on properties for each row execute function guard_listing();
create trigger guard before insert or update on projects for each row execute function guard_listing();

create function review_listing(p_kind text,p_id uuid,p_decision text,p_note text default null) returns void language plpgsql security definer set search_path=public as $$
declare o uuid;
begin
 if not is_admin() then raise exception 'Admin only'; end if;
 if p_kind='property' then update properties set status=p_decision where id=p_id returning owner_id into o;
 elsif p_kind='project' then update projects set status=p_decision where id=p_id returning owner_id into o; end if;
 if o is null then raise exception 'Listing not found'; end if;
 insert into listing_approvals(kind,listing_id,owner_id,decision,note,reviewer_id) values(p_kind,p_id,o,p_decision,p_note,auth.uid());
end $$;
revoke execute on function review_listing from public, anon; grant execute on function review_listing to authenticated;

do $$ declare t text; begin foreach t in array array['profiles','projects','properties','property_images','plot_boundaries','plot_neighbors','enquiries','favourites','listing_approvals'] loop
 execute format('alter table %I enable row level security',t);
 execute format('grant select on %I to anon, authenticated',t);
 execute format('grant insert,update,delete on %I to authenticated',t); end loop; end $$;
revoke update on profiles from authenticated; grant update(full_name,phone) on profiles to authenticated;

create policy read on profiles for select using(id=auth.uid() or is_admin());
create policy edit on profiles for update using(id=auth.uid());
create policy read on projects for select using(status='approved' or owner_id=auth.uid() or is_admin());
create policy add on projects for insert with check(owner_id=auth.uid() and exists(select 1 from profiles where id=auth.uid() and role in('seller','agent')));
create policy edit on projects for update using(owner_id=auth.uid() or is_admin()) with check(owner_id=auth.uid() or is_admin());
create policy remove on projects for delete using(is_admin());
create policy read on properties for select using(status='approved' or owner_id=auth.uid() or is_admin());
create policy add on properties for insert with check(owner_id=auth.uid() and exists(select 1 from profiles where id=auth.uid() and role in('seller','agent'))
 and (project_id is null or exists(select 1 from projects p where p.id=project_id and p.owner_id=auth.uid())));
create policy edit on properties for update using(owner_id=auth.uid() or is_admin()) with check(is_admin() or (owner_id=auth.uid()
 and (project_id is null or exists(select 1 from projects p where p.id=project_id and p.owner_id=auth.uid()))));
create policy remove on properties for delete using(is_admin());
create policy read on property_images for select using(exists(select 1 from properties p where p.id=property_id));
create policy manage on property_images for all using(is_admin());
create policy read on plot_boundaries for select using(exists(select 1 from properties p where p.id=property_id));
create policy manage on plot_boundaries for all using(is_admin());
create policy read on plot_neighbors for select using(exists(select 1 from properties p where p.id=property_id) and exists(select 1 from properties p where p.id=neighbor_id));
create policy manage on plot_neighbors for all using(is_admin());
create policy read on enquiries for select using(buyer_id=auth.uid() or is_admin() or exists(select 1 from properties p where p.id=property_id and p.owner_id=auth.uid()));
create policy add on enquiries for insert with check(buyer_id=auth.uid() and exists(select 1 from properties p where p.id=property_id and p.status='approved'));
create policy own on favourites for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy read on listing_approvals for select using(owner_id=auth.uid() or is_admin());
