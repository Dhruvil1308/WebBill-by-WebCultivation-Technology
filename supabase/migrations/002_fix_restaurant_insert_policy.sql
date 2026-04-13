-- Fix onboarding: allow authenticated users to create their first restaurant.
-- The original all-policy required restaurant membership for inserts,
-- which blocks sign-up because no restaurant_id exists yet.

drop policy if exists "restaurant_members" on restaurants;

create policy "restaurants_select_update_delete_members"
  on restaurants
  for select
  using (id in (select restaurant_id from profiles where id = auth.uid()));

create policy "restaurants_update_members"
  on restaurants
  for update
  using (id in (select restaurant_id from profiles where id = auth.uid()))
  with check (id in (select restaurant_id from profiles where id = auth.uid()));

create policy "restaurants_delete_members"
  on restaurants
  for delete
  using (id in (select restaurant_id from profiles where id = auth.uid()));

create policy "restaurants_insert_authenticated"
  on restaurants
  for insert
  with check (auth.role() = 'authenticated');
