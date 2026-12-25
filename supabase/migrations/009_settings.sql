create table settings(id int primary key default 1 check(id=1), contact_whatsapp text check(contact_whatsapp ~ '^[1-9][0-9]{9,14}$'), announcement text check(char_length(announcement)<=200));
insert into settings(id) values(1);
alter table settings enable row level security;
grant select on settings to anon, authenticated; grant update on settings to authenticated;
create policy read on settings for select using(true);
create policy edit on settings for update using(is_admin()) with check(is_admin());
