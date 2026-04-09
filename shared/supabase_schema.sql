-- MeetMind v3.0 Schema — Run full script in Supabase SQL Editor
create extension if not exists "uuid-ossp";

create table if not exists meetings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null default 'Untitled Meeting',
  description text, audio_url text, audio_key text, duration integer default 0,
  status text not null default 'pending' check (status in ('pending','processing','completed','failed')),
  created_at timestamptz default now() not null, updated_at timestamptz default now() not null
);

create table if not exists transcripts (
  id uuid primary key default uuid_generate_v4(),
  meeting_id uuid references meetings(id) on delete cascade not null unique,
  raw_text text, ocr_text text, summary text, long_summary text,
  key_points jsonb default '[]', action_items jsonb default '[]',
  decisions jsonb default '[]', topics jsonb default '[]',
  keywords jsonb default '[]', coach_feedback jsonb,
  sentiment text default 'neutral' check (sentiment in ('positive','neutral','negative')),
  created_at timestamptz default now() not null, updated_at timestamptz default now() not null
);

create table if not exists screenshots (
  id uuid primary key default uuid_generate_v4(),
  meeting_id uuid references meetings(id) on delete cascade not null,
  image_url text not null, image_key text, ocr_text text,
  captured_at timestamptz default now() not null, created_at timestamptz default now() not null
);

-- TEXT meeting_id to support virtual knowledge thread IDs
create table if not exists messages (
  id uuid primary key default uuid_generate_v4(),
  meeting_id text not null,
  role text not null check (role in ('user','assistant')),
  content text not null, created_at timestamptz default now() not null
);

create table if not exists action_item_states (
  id uuid primary key default uuid_generate_v4(),
  meeting_id uuid references meetings(id) on delete cascade not null,
  task text not null, person text default 'Team', deadline text,
  priority text default 'medium' check (priority in ('high','medium','low')),
  status text default 'pending' check (status in ('pending','completed')),
  sort_order integer default 0,
  created_at timestamptz default now() not null, updated_at timestamptz default now() not null
);

create or replace function update_updated_at() returns trigger as $$ begin new.updated_at=now(); return new; end; $$ language plpgsql;
drop trigger if exists meetings_updated_at on meetings;
drop trigger if exists transcripts_updated_at on transcripts;
drop trigger if exists action_items_updated_at on action_item_states;
create trigger meetings_updated_at    before update on meetings            for each row execute function update_updated_at();
create trigger transcripts_updated_at before update on transcripts         for each row execute function update_updated_at();
create trigger action_items_updated_at before update on action_item_states for each row execute function update_updated_at();

alter table meetings           enable row level security;
alter table transcripts        enable row level security;
alter table screenshots        enable row level security;
alter table messages           enable row level security;
alter table action_item_states enable row level security;

drop policy if exists "meetings_select" on meetings; drop policy if exists "meetings_insert" on meetings;
drop policy if exists "meetings_update" on meetings; drop policy if exists "meetings_delete" on meetings;
drop policy if exists "transcripts_select" on transcripts; drop policy if exists "transcripts_all" on transcripts;
drop policy if exists "screenshots_select" on screenshots; drop policy if exists "screenshots_all" on screenshots;
drop policy if exists "messages_select" on messages; drop policy if exists "messages_all" on messages;
drop policy if exists "action_items_select" on action_item_states; drop policy if exists "action_items_all" on action_item_states;

create policy "meetings_select" on meetings for select using (auth.uid()=user_id);
create policy "meetings_insert" on meetings for insert with check (auth.uid()=user_id);
create policy "meetings_update" on meetings for update using (auth.uid()=user_id);
create policy "meetings_delete" on meetings for delete using (auth.uid()=user_id);
create policy "transcripts_select" on transcripts for select using (exists(select 1 from meetings m where m.id=transcripts.meeting_id and m.user_id=auth.uid()));
create policy "transcripts_all"    on transcripts for all using (exists(select 1 from meetings m where m.id=transcripts.meeting_id and m.user_id=auth.uid()));
create policy "screenshots_select" on screenshots for select using (exists(select 1 from meetings m where m.id=screenshots.meeting_id and m.user_id=auth.uid()));
create policy "screenshots_all"    on screenshots for all using (exists(select 1 from meetings m where m.id=screenshots.meeting_id and m.user_id=auth.uid()));
create policy "messages_select" on messages for select using (true);
create policy "messages_all"    on messages for all    using (true);
create policy "action_items_select" on action_item_states for select using (exists(select 1 from meetings m where m.id=action_item_states.meeting_id and m.user_id=auth.uid()));
create policy "action_items_all"    on action_item_states for all using (exists(select 1 from meetings m where m.id=action_item_states.meeting_id and m.user_id=auth.uid()));

-- Storage: create buckets "audio" and "screenshots" (Public=true) in dashboard, then run:
drop policy if exists "audio_public_read"       on storage.objects;
drop policy if exists "audio_auth_insert"       on storage.objects;
drop policy if exists "audio_auth_delete"       on storage.objects;
drop policy if exists "screenshots_public_read" on storage.objects;
drop policy if exists "screenshots_auth_insert" on storage.objects;
drop policy if exists "screenshots_auth_delete" on storage.objects;
create policy "audio_public_read"       on storage.objects for select using (bucket_id='audio');
create policy "audio_auth_insert"       on storage.objects for insert with check (bucket_id='audio' and auth.role()='authenticated');
create policy "audio_auth_delete"       on storage.objects for delete using (bucket_id='audio' and auth.role()='authenticated');
create policy "screenshots_public_read" on storage.objects for select using (bucket_id='screenshots');
create policy "screenshots_auth_insert" on storage.objects for insert with check (bucket_id='screenshots' and auth.role()='authenticated');
create policy "screenshots_auth_delete" on storage.objects for delete using (bucket_id='screenshots' and auth.role()='authenticated');
