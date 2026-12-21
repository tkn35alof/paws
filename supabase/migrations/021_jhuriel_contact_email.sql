-- ============================================================
-- MIGRATION: jhuriel's contact email -> hello@getpawsops.com
-- Merges only the mail link and its visible text; every other saved field is kept.
-- ============================================================

update public.portfolio_pages p
set updated_at = now(),
    content = p.content || '{"cgrid__mail": {"href": "mailto:hello@getpawsops.com"}, "span__1": "hello@getpawsops.com"}'::jsonb
from public.members m
where p.member_id = m.id
  and m.slug = 'jhuriel'
  and p.page_key = 'contact';
