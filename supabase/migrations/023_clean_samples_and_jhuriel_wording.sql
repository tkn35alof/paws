-- ============================================================
-- MIGRATION: take test entries off the public site, and bring
-- jhuriel's portfolio wording in line with the main site.
-- Nothing is deleted: samples are only unpublished, and can be
-- published again in Admin. Every other saved field is kept.
-- ============================================================

update public.testimonials set published = false
where lower(trim(body)) in ('sample dev', 'sample text med', 'sample1', 'sample2', 'sample3', 'sample 44');

update public.projects set published = false
where lower(trim(title)) = 'sample med';

update public.integration_logos set published = false
where lower(trim(name)) = 'test1dev';

update public.portfolio_pages p
set updated_at = now(), content = p.content || '{"p": "I look after whole GoHighLevel sub-accounts and automate Shopify stores. I have used GoHighLevel since 2022 and worked on it for clients since 2023, with around 15 client sub-accounts so far. That covers custom fields, pipelines, snapshots, workflows, AI agents and A2P registration for texting. On one recent GoHighLevel build, the client''s manual work dropped by about 60%."}'::jsonb
from public.members m
where p.member_id = m.id and m.slug = 'jhuriel' and p.page_key = 'contact';

update public.portfolio_pages p
set updated_at = now(), content = p.content || '{"bento__desc__2": "Your whole GoHighLevel sub-account, set up and looked after."}'::jsonb
from public.members m
where p.member_id = m.id and m.slug = 'jhuriel' and p.page_key = 'services';

-- What is still public after this (check the list by eye):
select 'testimonial' as kind, body as text, author_name as by from public.testimonials where published
union all select 'project', title, summary from public.projects where published
union all select 'logo', name, null from public.integration_logos where published;
