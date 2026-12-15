-- 修复：permission denied for table stories
-- 在 Supabase → SQL Editor 里整段 Run

grant usage on schema public to postgres, anon, authenticated, service_role;

grant all on table public.stories to postgres, anon, authenticated, service_role;
grant all on table public.reports to postgres, anon, authenticated, service_role;

grant usage, select on all sequences in schema public to postgres, anon, authenticated, service_role;

alter table public.stories enable row level security;
alter table public.reports enable row level security;

-- 清掉可能冲突的旧策略后重建（仅服务端 service_role 实际写入；anon 无策略则无法越权）
drop policy if exists "stories_service_all" on public.stories;
drop policy if exists "reports_service_all" on public.reports;

-- service_role 会绕过 RLS；下面策略主要约束 anon/authenticated
-- 不给 anon 开放 insert/select，网站只走 Vercel 服务端密钥

notify pgrst, 'reload schema';
