create function pending_shapes(p_id uuid) returns table(plot_number text, polygon jsonb) language sql stable security definer set search_path=public as $$
 select o.plot_number, b.polygon from properties p
 join properties o on o.owner_id=p.owner_id and o.project_name=p.project_name and o.city=p.city and o.status in('pending','corrections')
 join plot_boundaries b on b.property_id=o.id
 where p.id=p_id and p.status='approved' $$;
grant execute on function pending_shapes to anon, authenticated;
