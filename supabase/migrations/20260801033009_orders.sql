-- Orders placed on the /reading checkout pages. Written by the submit-order
-- edge function (service role) before any email is sent, so a paid customer
-- is never lost to a Resend hiccup. The service role bypasses RLS, so the
-- policies below only need to block the anon/public key, which is what the
-- browser bundle actually carries.

CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  offer TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- pending -> paid -> delivered (verified and set by hand until Razorpay)
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  whatsapp TEXT,
  birth_date TEXT NOT NULL,
  birth_time TEXT NOT NULL,
  time_source TEXT,
  birth_place TEXT NOT NULL,
  place_resolved TEXT,
  place_lat DOUBLE PRECISION,
  place_lng DOUBLE PRECISION,
  place_tz TEXT,
  focus TEXT,
  upi_ref TEXT,
  price_inr INTEGER NOT NULL,
  screenshot_path TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- No public policies at all: orders carry birth details and a payment
-- screenshot, so only the edge function's service-role key (which bypasses
-- RLS entirely) may read or write this table. The browser never talks to it
-- directly.

CREATE POLICY "No public access"
ON public.orders
FOR ALL
USING (false)
WITH CHECK (false);

-- Payment screenshots. Private bucket: the service role writes on order
-- submission, and you read them from the Supabase dashboard while
-- verifying a payment. Never made public, since these are proof-of-payment
-- images tied to a real name and bank transaction.
--
-- No storage.objects policy is added for it: RLS on that table denies by
-- default, and the service role bypasses RLS entirely, so "private bucket,
-- no policy" is already "service role only". Adding a policy here would
-- apply to every bucket's rows, not just this one, since storage.objects is
-- shared across all buckets.

INSERT INTO storage.buckets (id, name, public)
VALUES ('order-screenshots', 'order-screenshots', false)
ON CONFLICT (id) DO NOTHING;
