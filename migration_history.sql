-- Create history table
create table if not exists public.history (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  completed_at timestamp with time zone default timezone('utc'::text, now()) not null,
  title text not null,
  description text,
  type text check (type in ('daily', 'deadline', 'habit', 'project')) default 'daily',
  original_task_id uuid
);

-- Allow public access
alter table public.history disable row level security;
