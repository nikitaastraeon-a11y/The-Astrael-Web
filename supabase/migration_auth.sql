-- ============================================================
-- Astraeon Auth Migration
-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/ytavfgscwwwvgbzrkwsg/sql/new
-- ============================================================

-- 1. Profiles table (one row per auth user)
CREATE TABLE IF NOT EXISTS public.profiles (
  id        UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email     TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  role      TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can read and update their own profile
CREATE POLICY "users_select_own_profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "users_update_own_profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Trigger inserts via SECURITY DEFINER so we also allow direct insert for it
CREATE POLICY "users_insert_own_profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Admin can read ALL profiles (used for admin dashboard)
CREATE POLICY "admin_select_all_profiles" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ============================================================
-- 2. Kundlis table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.kundlis (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name         TEXT NOT NULL DEFAULT '',
  birth_year   INT NOT NULL,
  birth_month  INT NOT NULL,
  birth_day    INT NOT NULL,
  birth_hour   INT NOT NULL,
  birth_minute INT NOT NULL,
  city         TEXT NOT NULL DEFAULT '',
  lat          FLOAT NOT NULL DEFAULT 0,
  lng          FLOAT NOT NULL DEFAULT 0,
  tz_str       TEXT NOT NULL DEFAULT '',
  kundli_data  JSONB NOT NULL DEFAULT '{}',
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.kundlis ENABLE ROW LEVEL SECURITY;

-- Users can read, insert, delete their own kundlis
CREATE POLICY "users_select_own_kundlis" ON public.kundlis
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "users_insert_own_kundlis" ON public.kundlis
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_delete_own_kundlis" ON public.kundlis
  FOR DELETE USING (auth.uid() = user_id);

-- Admin can read all kundlis
CREATE POLICY "admin_select_all_kundlis" ON public.kundlis
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ============================================================
-- 3. Auto-create profile on signup trigger
--    nikita.astraeon@gmail.com gets role = 'admin' automatically
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    CASE
      WHEN NEW.email = 'nikita.astraeon@gmail.com' THEN 'admin'
      ELSE 'user'
    END
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
