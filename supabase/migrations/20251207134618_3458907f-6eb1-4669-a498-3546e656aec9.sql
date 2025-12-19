-- Create ebooks table
CREATE TABLE public.ebooks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  cover_image_url TEXT,
  file_url TEXT,
  category TEXT,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create orders table
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_email TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  ebook_id UUID REFERENCES public.ebooks(id) ON DELETE SET NULL,
  amount DECIMAL(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  stripe_session_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.ebooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Ebooks should be readable by everyone (public catalog)
CREATE POLICY "Anyone can view ebooks"
ON public.ebooks
FOR SELECT
USING (true);

-- Orders table - allow insert for checkout (no auth required for guest checkout)
CREATE POLICY "Anyone can create orders"
ON public.orders
FOR INSERT
WITH CHECK (true);

-- Create storage bucket for ebook covers
INSERT INTO storage.buckets (id, name, public) VALUES ('ebook-covers', 'ebook-covers', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('ebook-files', 'ebook-files', false);

-- Storage policies for ebook covers (public read)
CREATE POLICY "Anyone can view ebook covers"
ON storage.objects
FOR SELECT
USING (bucket_id = 'ebook-covers');

-- Create admin role for managing ebooks
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Admin policies for ebooks
CREATE POLICY "Admins can insert ebooks"
ON public.ebooks
FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update ebooks"
ON public.ebooks
FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete ebooks"
ON public.ebooks
FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- Admin policies for viewing orders
CREATE POLICY "Admins can view all orders"
ON public.orders
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Storage policies for admin uploads
CREATE POLICY "Admins can upload ebook covers"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'ebook-covers' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can upload ebook files"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'ebook-files' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can view ebook files"
ON storage.objects
FOR SELECT
USING (bucket_id = 'ebook-files' AND public.has_role(auth.uid(), 'admin'));

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_ebooks_updated_at
BEFORE UPDATE ON public.ebooks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();