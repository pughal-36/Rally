-- Run once in Supabase Dashboard > SQL Editor.
-- Also: Authentication > Providers > Email > turn OFF "Confirm email" (prototype only).

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  roll_no text unique not null,
  full_name text not null,
  email text not null,
  department text not null,
  year int not null check (year between 1 and 6),
  college text,
  role text not null default 'student' check (role in ('student','admin')),
  notif_enabled boolean not null default true,
  notif_slots text[] not null default '{morning,afternoon,evening,night}',
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default 'General',
  venue text not null default '',
  starts_at timestamptz not null,
  registration_deadline timestamptz not null,
  registration_url text not null default '',
  banner_url text,
  created_at timestamptz not null default now()
);

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  title text not null,
  description text not null default '',
  partner_name text not null,
  discount_text text not null,
  valid_until timestamptz not null
);

create table public.winners (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  position int not null default 1,
  unique (event_id, student_id)
);

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.offers(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  code text unique not null,
  status text not null default 'issued' check (status in ('issued','redeemed','expired')),
  issued_at timestamptz not null default now(),
  redeemed_at timestamptz
);

-- Helpers (security definer avoids RLS recursion)
create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create or replace function public.my_role() returns text
language sql security definer stable set search_path = public as
$$ select role from profiles where id = auth.uid() $$;

-- Create the profile automatically when a student signs up (details come from signUp metadata)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, roll_no, full_name, email, department, year, college)
  values (
    new.id,
    upper(trim(new.raw_user_meta_data->>'roll_no')),
    new.raw_user_meta_data->>'full_name',
    new.email,
    new.raw_user_meta_data->>'department',
    (new.raw_user_meta_data->>'year')::int,
    new.raw_user_meta_data->>'college'
  );
  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users for each row execute function public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.events   enable row level security;
alter table public.offers   enable row level security;
alter table public.winners  enable row level security;
alter table public.coupons  enable row level security;

create policy "own profile read"   on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "own profile update" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and role = public.my_role());

create policy "events read"  on public.events for select to authenticated using (true);
create policy "events admin" on public.events for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "offers read"  on public.offers for select to authenticated using (true);
create policy "offers admin" on public.offers for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "winners read" on public.winners for select to authenticated using (student_id = auth.uid() or public.is_admin());

create policy "coupons read own" on public.coupons for select to authenticated using (student_id = auth.uid() or public.is_admin());

-- Admin: declare winners and issue coupons in one step
create or replace function public.declare_winners(p_event_id uuid, p_offer_id uuid, p_winners jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare w jsonb; sid uuid; issued int := 0; unknown text[] := '{}';
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  for w in select * from jsonb_array_elements(p_winners) loop
    select id into sid from profiles where roll_no = upper(trim(w->>'rollNo'));
    if sid is null then
      unknown := array_append(unknown, w->>'rollNo');
    else
      insert into winners (event_id, student_id, position)
        values (p_event_id, sid, coalesce((w->>'position')::int, 1))
        on conflict (event_id, student_id) do nothing;
      if found then
        insert into coupons (offer_id, student_id, code)
          values (p_offer_id, sid, upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8)));
        issued := issued + 1;
      end if;
    end if;
  end loop;
  return jsonb_build_object('issued', issued, 'unknownRollNos', to_jsonb(unknown));
end $$;

-- Admin: redeem a coupon exactly once
create or replace function public.redeem_coupon(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c record;
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  select cp.*, o.title as offer_title, o.partner_name, o.valid_until, p.full_name, p.roll_no
    into c from coupons cp
    join offers o on o.id = cp.offer_id
    join profiles p on p.id = cp.student_id
    where cp.code = upper(trim(p_code))
    for update of cp;
  if not found then raise exception 'COUPON_NOT_FOUND'; end if;
  if c.status = 'redeemed' then raise exception 'ALREADY_REDEEMED'; end if;
  if c.valid_until < now() then raise exception 'EXPIRED'; end if;
  update coupons set status = 'redeemed', redeemed_at = now() where id = c.id;
  return jsonb_build_object('code', c.code, 'studentName', c.full_name, 'rollNo', c.roll_no,
                            'offerTitle', c.offer_title, 'partnerName', c.partner_name);
end $$;
