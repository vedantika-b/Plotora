-- Keeps one copy per seller: approved first, then the one with most photos, then the oldest.
begin;
create temp table project_copies on commit drop as
 select id, first_value(id) over w as keep_id from projects
 window w as (partition by owner_id, lower(trim(name)), lower(trim(city)) order by (status='approved') desc, created_at, id);
update properties p set project_id=c.keep_id from project_copies c where p.project_id=c.id and c.id<>c.keep_id;

delete from properties where id in (
 select id from (select id, row_number() over (
   partition by owner_id, lower(trim(project_name)), lower(trim(city)), lower(trim(plot_number))
   order by (status='approved') desc, (select count(*) from property_images i where i.property_id=properties.id) desc, created_at, id) as n
  from properties) x where n>1);
delete from projects where id in (select id from project_copies where id<>keep_id);
delete from listing_approvals a where not exists(select 1 from properties p where p.id=a.listing_id) and not exists(select 1 from projects j where j.id=a.listing_id);

create unique index one_plot_per_seller on properties(owner_id, lower(trim(project_name)), lower(trim(city)), lower(trim(plot_number)));
create unique index one_project_per_seller on projects(owner_id, lower(trim(name)), lower(trim(city)));
commit;
