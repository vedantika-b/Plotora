-- New sign-ups are sellers or agents only.
create or replace function new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into profiles(id,full_name,role) values(new.id,new.raw_user_meta_data->>'full_name',
 case when new.raw_user_meta_data->>'role'='agent' then 'agent' else 'seller' end); return new; end $$;
-- Visitors can request a callback without an account.
alter table enquiries alter column buyer_id drop not null;
alter policy add on enquiries with check(buyer_id is not distinct from auth.uid() and name is not null and phone is not null
 and exists(select 1 from properties p where p.id=property_id and p.status='approved'));
grant insert on enquiries to anon;
