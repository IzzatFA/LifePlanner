-- Enable RLS on tasks
alter table public.tasks enable row level security;

-- Policy: Users can see their own tasks
create policy "Users can view own tasks"
on public.tasks for select
using (auth.uid() = user_id);

-- Policy: Users can insert their own tasks
create policy "Users can insert own tasks"
on public.tasks for insert
with check (auth.uid() = user_id);

-- Policy: Users can update their own tasks
create policy "Users can update own tasks"
on public.tasks for update
using (auth.uid() = user_id);

-- Policy: Users can delete their own tasks
create policy "Users can delete own tasks"
on public.tasks for delete
using (auth.uid() = user_id);


-- Enable RLS on history
alter table public.history enable row level security;

-- Add user_id to history if not exists (it should have been copied from tasks, but let's ensure)
-- Note: If you created history as a copy, it might not have user_id if tasks didn't have it at the time.
-- Assuming history has user_id or we need to add it.
alter table public.history add column if not exists user_id uuid references auth.users(id);

-- Policy: Users can see their own history
create policy "Users can view own history"
on public.history for select
using (auth.uid() = user_id);

-- Policy: Users can insert their own history
create policy "Users can insert own history"
on public.history for insert
with check (auth.uid() = user_id);

-- Policy: Users can delete their own history
create policy "Users can delete own history"
on public.history for delete
using (auth.uid() = user_id);
