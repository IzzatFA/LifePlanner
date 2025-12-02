-- Create tasks table
create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  title text not null,
  description text,
  due_date timestamp with time zone,
  is_completed boolean default false,
  type text check (type in ('daily', 'deadline', 'habit', 'project')) default 'daily',
  user_id uuid references auth.users -- Made optional for public access
);

-- Disable RLS for public access (simplest for this stage)
alter table public.tasks disable row level security;

-- OR if you want to keep RLS enabled but allow all:
-- alter table public.tasks enable row level security;
-- create policy "Public access" on public.tasks for all using (true) with check (true);
