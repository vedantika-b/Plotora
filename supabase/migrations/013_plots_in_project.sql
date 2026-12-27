alter policy add on properties with check(is_admin() or (owner_id=auth.uid() and exists(select 1 from profiles where id=auth.uid() and role in('seller','agent'))
 and (project_id is null or exists(select 1 from projects p where p.id=project_id and p.owner_id=auth.uid()))));
alter policy add on documents with check(owner_id=auth.uid() and path like auth.uid()::text||'/%' and (is_admin() or exists(select 1 from properties p where p.id=property_id and p.owner_id=auth.uid())));
-- link existing plots whose project name, city and seller match a project
update properties p set project_id=j.id from projects j where p.project_id is null and p.owner_id=j.owner_id
 and lower(trim(p.project_name))=lower(trim(j.name)) and lower(trim(p.city))=lower(trim(j.city));
