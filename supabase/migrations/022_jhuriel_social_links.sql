-- ============================================================
-- MIGRATION: jhuriel's own Facebook, LinkedIn and GitHub links
-- Side rail on every page, plus the contact page buttons.
-- Merges only these link keys; every other saved field is kept.
-- ============================================================

update public.portfolio_pages p
set updated_at = now(),
    content = p.content
      || '{"rail__social": {"href": "https://www.facebook.com/jhurielguerra/", "label": ""},
           "rail__social__1": {"href": "https://www.linkedin.com/in/jhurielguerra/", "label": ""},
           "rail__social__2": {"href": "https://github.com/jhuriel0724", "label": ""}}'::jsonb
      || case when p.page_key = 'contact' then
         '{"cgrid__social": {"href": "https://www.facebook.com/jhurielguerra/", "label": ""},
           "cgrid__social__1": {"href": "https://www.linkedin.com/in/jhurielguerra/", "label": ""},
           "cgrid__social__2": {"href": "https://github.com/jhuriel0724", "label": ""}}'::jsonb
         else '{}'::jsonb end
from public.members m
where p.member_id = m.id
  and m.slug = 'jhuriel';
