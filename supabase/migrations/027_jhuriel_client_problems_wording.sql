-- ============================================================
-- Jhuriel's wording, second round: built around the problems clients
-- post about. Run after 026.
--
-- It goes into the DRAFT, so clients see nothing new until you press
-- Publish in the editor. Wording you already changed yourself is kept
-- and listed at the end. Pictures, videos and samples stay.
-- Close the portfolio editor before running this. Safe to run twice.
-- ============================================================
do $do$
declare
  me uuid; d jsonb; pub jsonb; page jsonb; r record; cur jsonb; was text; val jsonb;
begin
  select id into me from public.members where slug = 'jhuriel';
  if me is null then raise exception 'No member with the link jhuriel'; end if;
  select pages into d from public.portfolio_drafts where member_id = me;
  d := coalesce(d, '{}'::jsonb);
  create temp table if not exists wording_kept (page text, part text, your_text text);
  truncate wording_kept;

  for r in
    select x.row ->> 0 as p, x.row ->> 1 as k, x.row -> 2 as v, x.row -> 3 as old
    from jsonb_array_elements($w$[["home","home__line","Set up, fixed, handled.",["Build it once. Run it forever.","Your follow-up, handled."]],
["home","home__lede","I set up, fix and look after GoHighLevel accounts and Shopify stores, so your leads, bookings and orders keep moving.",["Founder & Lead","I help coaches and agencies turn every lead into a booked call, on autopilot.","I set up, automate and look after GoHighLevel accounts and Shopify stores, so leads get answered and orders keep moving."]],
["home","bento__desc__3","Which one sounds familiar?",["What I build for coaches and agencies.","What I can take off your plate."]],
["home","bento__offer-title","Fixes and checkups",["Coded Funnels","Funnels"]],
["home","bento__offer-note","Something broke? I find out why",["Pages that convert","Pages that lead to a booking"]],
["home","bento__offer-title__1","Leads, calls and AI",["GHL Automation","GoHighLevel automation"]],
["home","bento__offer-note__1","Answered, booked and followed up",["Follow-up nobody has to remember","Follow-up that runs itself"]],
["home","bento__offer-title__2","Account setup",["CRM Setup","Sub-account setup"]],
["home","bento__offer-note__2","New accounts, ready to use",["A pipeline your team uses","The whole account, ready to use"]],
["home","bento__offer-title__3","Shopify store work",["Shopify automation","Website"]],
["home","bento__offer-note__3","Products, orders and stock",["Fast, custom, yours","Less manual work behind the store"]],
["home","bento__offer-title__4","CRM cleanup",["Apps","Monthly support"]],
["home","bento__offer-note__4","Tidy contacts, tools that talk",["Fixes, changes and new ideas","Small tools for real problems"]],
["home","bento__chip__7","Contact cleanup",["KAPE Reel worker","Reel maker","Webhooks"]],
["home","bento__chip__9","Reports",["Follow-up","Ken AI Bot","Team library bot"]],
["home","bento__chip__12","Contact cleanup",["Voice Call Tester","Webhooks"]],
["home","bento__chip__14","Reports",["Follow-up","Save-progress watcher"]],
["home","bento__chip__17","Contact cleanup",["Voice Call Tester","Webhooks"]],
["home","bento__chip__19","Reports",["Follow-up","Save-progress watcher"]],
["projects","bento__chip__7","Contact cleanup",["KAPE Reel worker","Reel maker","Webhooks"]],
["projects","bento__chip__9","Reports",["Follow-up","Ken AI Bot","Team library bot"]],
["projects","bento__chip__12","Contact cleanup",["Voice Call Tester","Webhooks"]],
["projects","bento__chip__14","Reports",["Follow-up","Save-progress watcher"]],
["projects","bento__chip__17","Contact cleanup",["Voice Call Tester","Webhooks"]],
["projects","bento__chip__19","Reports",["Follow-up","Save-progress watcher"]],
["services","pgrid__title","What can I take off your plate?",["Automation, CRM, funnels, sites and AI agents.","Less chasing. Less copying and pasting."]],
["services","pgrid__lede","GoHighLevel accounts and Shopify stores, for one job or ongoing help every month.",["GoHighLevel and Shopify, set up properly, automated and looked after.","What I build, how it works, and what you get."]],
["services","sgrid__stage-body","I go through your setup and list what's broken, missing or eating your hours, most important first.",["Every lead gets saved. No one slips through.","I go through your setup and list what's costing you leads or hours, most important first."]],
["services","sgrid__stage-chip__1","Workflows",["DMs","Forms"]],
["services","sgrid__stage-chip__2","Texts and email",["Ads","Follow-up"]],
["services","sgrid__stage-body__2","I can stay on every month to fix, adjust and improve things as you grow.",["I can stay on after launch to fix, adjust and improve things as you grow.","Ready-to-buy people land in your calendar. You just show up."]],
["services","sgrid__offers-title","Which one sounds familiar?",["What I can do for you.","What I can take off your plate."]],
["services","bento__title","Fixes and checkups",["AI-assisted Funnels","Funnels and landing pages"]],
["services","bento__desc","“Something broke and I don't know why.”",["Pages that turn visitors into leads.","Pages with one clear next step."]],
["services","sgrid__chip","Even if someone else built it",["Built in GoHighLevel","Built to convert"]],
["services","span__1","Workflows, forms and calendars",["Fast pages people finish","Forms that save every lead"]],
["services","span__2","Blocked texts, emails in spam",["Booking calendar connected","Checkout that just works"]],
["services","span__3","Tested before it goes live",["Lives in GHL or on its own","Your domain and email set up"]],
["services","bento__title__1","Leads, calls and AI",["GHL Automation","GoHighLevel automation"]],
["services","bento__desc__1","“Leads and calls get missed.”",["Follow-up nobody has to remember.","Follow-up that runs on its own."]],
["services","span__4","AI that answers and books",["Messages send themselves","Missed calls get a text back"]],
["services","span__5","Funnels, forms and ad leads",["Leads move on their own","Reminders before every call"]],
["services","span__6","Missed-call texts and follow-up",["AI answers and sorts new leads","AI does the busywork"]],
["services","bento__title__2","Account setup",["CRM Setup","Sub-account setup"]],
["services","bento__desc__2","“I need new accounts ready fast.”",["A CRM your team will actually use.","Founder, GHL, AI Automation","Your whole GoHighLevel account, set up and looked after.","Your whole GoHighLevel sub-account, set up and looked after."]],
["services","sgrid__chip__2","For agencies too",["Easy to use","Start to finish"]],
["services","span__7","Snapshots, pipelines and fields",["Every contact easy to find","Pipelines and custom fields"]],
["services","span__8","A2P, domain and email setup",["A pipeline that fits how you sell","Snapshots and workflows"]],
["services","span__9","Steps written down for your team",["A2P registration for texting","New clients set up without you"]],
["services","bento__title__3","Shopify store work",["Shopify automation","Website"]],
["services","bento__desc__3","“My store takes all my time.”",["Fast, custom, and yours to keep.","Less manual work behind your store."]],
["services","span__10","Products, collections and promos",["Loads fast on every device","Order and customer emails"]],
["services","span__11","Orders, returns and stock",["Abandoned cart follow-up","Connects to your GHL"]],
["services","span__12","Theme fixes, speed and cart emails",["Bulk product uploads","Code you can take anywhere"]],
["services","bento__title__4","CRM cleanup",["Apps","Monthly support"]],
["services","bento__desc__4","“My contacts and tools are a mess.”",["Small tools that fix real problems.","Someone who already knows your setup."]],
["services","sgrid__chip__4","Less copy and paste",["Part-time or full-time","Ships in days"]],
["services","span__13","Duplicates, tags and old fields",["Fixes and small changes","Web, mobile and Chrome apps"]],
["services","span__14","Moving from other tools",["AI built in from day one","New automations as you grow"]],
["services","span__15","Zapier, Make and reports",["Ready in days, not months","Regular updates on what was done"]],
["services","sgrid__flow-title","One form, and every step after it.",["One form. No one forgets to follow up.","One form. The rest runs itself."]],
["services","sgrid__flow-sub","A new lead gets a booking link, two reminders before the call, and the right next step after it.",["A new lead gets a booking link, two reminders before the call, and the right follow-up after it.","Someone fills a form. The system books the call, sends reminders, and sorts what happens next."]],
["about","pgrid__lede","I set up, fix and look after GoHighLevel accounts and Shopify stores.",["I build the systems that run a business when nobody is watching them.","I set up and look after the systems that keep leads answered and stores running."]],
["about","span","Now I fix, build and look after the systems that catch it.",["Now I build the follow-up that doesn't forget.","Now I build the machines that replace the remembering.","[What you do now because of it.]"]],
["contact","p","I look after GoHighLevel accounts and Shopify stores. I've used GoHighLevel since 2022 and worked on it for clients since 2023, with around 15 client sub-accounts so far. There I set up whole accounts, fix workflows that break, clean up contacts, connect your other tools, and set up AI agents, booking, texting and reports. In Shopify I look after products, collections, stock, orders, theme fixes and store emails. On one recent GoHighLevel build, the client's manual work dropped by about 60%.",["GoHighLevel automation, AI automations on n8n, Zapier, and Make, CRM setup, funnels, custom websites, and small apps. Most of it for coaches and agencies who are losing leads to manual follow-up.","I look after whole GoHighLevel sub-accounts and automate Shopify stores. I have used GoHighLevel since 2022 and worked on it for clients since 2023, with around 15 client sub-accounts so far. That covers custom fields, pipelines, snapshots, workflows, AI agents and A2P registration for texting. On one recent GoHighLevel build, the client's manual work dropped by about 60%.","I'm a GoHighLevel and Shopify automation specialist, building since 2022. I set up your CRM and pipelines, then automate the work that loses you money when it's done by hand: lead capture, follow-ups, nurture and abandoned-cart recovery. On one recent GoHighLevel build, the client's manual work dropped by about 60%."]],
["contact","p__1","Coaches, consultants, online stores and agencies, mostly in the US, Australia and Switzerland. Usually they've outgrown their setup: something keeps breaking, new accounts take too long, or the store needs more hours than they have. I'm picky about one thing: I only work with businesses I'm comfortable putting my name on.",["Coaches, consultants and e-commerce brands, mostly in the US, Australia and Switzerland. They're usually growing fast and losing leads because follow-up still depends on someone remembering. I'm picky about one thing: I only work with businesses I'm comfortable putting my name on.","Same week for small fixes. Larger builds get a kickoff call within 48 hours. I work Manila time and overlap most US and EU schedules."]],
["contact","pgrid__lede","Something broken, a new account to set up, or a store that takes all your time? Tell me in plain words. I'll look at your setup and come back with a few options, each with its pros, cons and price.",["Tell me in plain words. I'll look at your setup and come back with a few options, each with its pros, cons and price.","Tell me what is eating your week. If I can automate it you will get a plan back, and if I cannot I will say so."]]]$w$::jsonb) as x(row)
  loop
    if not d ? r.p then
      select content into pub from public.portfolio_pages where member_id = me and page_key = r.p;
      d := d || jsonb_build_object(r.p, coalesce(pub, '{}'::jsonb));
    end if;
    page := d -> r.p;
    cur := page -> r.k;
    was := case jsonb_typeof(cur) when 'object' then coalesce(nullif(cur ->> 'label', ''), cur ->> 'src', cur ->> 'href') else cur #>> '{}' end;
    was := trim(regexp_replace(replace(coalesce(was, ''), chr(160), ' '), '\s+', ' ', 'g'));
    val := case when jsonb_typeof(r.v) = 'object' and jsonb_typeof(cur) = 'object' then cur || r.v else r.v end;
    if val = cur then continue; end if;
    if cur is null or (not cur ? 'none' and r.old ? was) then
      d := jsonb_set(d, array[r.p, r.k], val);
    else
      insert into wording_kept values (r.p, r.k, was);
    end if;
  end loop;

  insert into public.portfolio_drafts (member_id, pages, updated_at) values (me, d, now())
  on conflict (member_id) do update set pages = excluded.pages, updated_at = now();
end
$do$;

-- Your own wording that was kept (an empty list means everything was updated):
select * from wording_kept;
