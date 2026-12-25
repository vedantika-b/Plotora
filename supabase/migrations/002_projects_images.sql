alter table projects add column type text not null default 'Residential' check(type in('Residential','Commercial','Land'));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('plot-images','plot-images',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
create policy plot_images_upload on storage.objects for insert to authenticated with check(bucket_id='plot-images' and (storage.foldername(name))[1]=auth.uid()::text);
create policy owner_add on property_images for insert with check(path like auth.uid()::text||'/%' and exists(select 1 from properties p where p.id=property_id and p.owner_id=auth.uid() and p.status='pending'));
