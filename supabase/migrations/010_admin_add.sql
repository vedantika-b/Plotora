alter policy add on projects with check(owner_id=auth.uid() and exists(select 1 from profiles where id=auth.uid() and role in('seller','agent','admin')));
alter policy add on properties with check(owner_id=auth.uid() and exists(select 1 from profiles where id=auth.uid() and role in('seller','agent','admin'))
 and (project_id is null or exists(select 1 from projects p where p.id=project_id and p.owner_id=auth.uid())));
