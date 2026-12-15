-- 在 Supabase → SQL Editor 里整段执行（Run）

create table if not exists stories (
  id text primary key,
  name text not null,
  industry text not null,
  topic text not null,
  extra_topics text[] default '{}',
  title text not null,
  summary text not null,
  body text not null,
  city text default '未填写',
  years text default '未填写',
  anonymous boolean default true,
  status text not null default 'pending',
  trust_level text not null default 'anonymous',
  honesty_confirmed boolean default true,
  email_verified boolean default false,
  email text,
  verify_token text,
  answers jsonb,
  attribution jsonb,
  source text,
  report_count int default 0,
  created_at timestamptz default now()
);

create table if not exists reports (
  id bigserial primary key,
  story_id text not null references stories(id) on delete cascade,
  reason text not null,
  note text,
  fingerprint text,
  created_at timestamptz default now()
);

create index if not exists stories_status_idx on stories (status);
create index if not exists stories_topic_idx on stories (topic);
create index if not exists stories_verify_token_idx on stories (verify_token);
create index if not exists reports_story_id_idx on reports (story_id);

alter table stories enable row level security;
alter table reports enable row level security;

-- 授权（否则会出现 permission denied for table stories）
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on table public.stories to postgres, anon, authenticated, service_role;
grant all on table public.reports to postgres, anon, authenticated, service_role;
grant usage, select on all sequences in schema public to postgres, anon, authenticated, service_role;

-- 访客不直接碰表；网站用 service_role 在服务端读写
