-- Ensure ebook-covers bucket exists and is public
INSERT INTO storage.buckets (id, name, public)
VALUES ('ebook-covers', 'ebook-covers', true)
ON CONFLICT (id) DO UPDATE
SET public = true;

-- Ensure ebook-files bucket exists and is public
INSERT INTO storage.buckets (id, name, public)
VALUES ('ebook-files', 'ebook-files', true)
ON CONFLICT (id) DO UPDATE
SET public = true;

-- Ensure policies exist (re-applying safely)
DROP POLICY IF EXISTS "Anyone can view ebook covers" ON storage.objects;
CREATE POLICY "Anyone can view ebook covers"
ON storage.objects FOR SELECT
USING (bucket_id = 'ebook-covers');

DROP POLICY IF EXISTS "Anyone can view ebook files" ON storage.objects;
CREATE POLICY "Anyone can view ebook files"
ON storage.objects FOR SELECT
USING (bucket_id = 'ebook-files');

DROP POLICY IF EXISTS "Admins can upload ebook covers" ON storage.objects;
CREATE POLICY "Admins can upload ebook covers"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'ebook-covers' AND public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can upload ebook files" ON storage.objects;
CREATE POLICY "Admins can upload ebook files"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'ebook-files' AND public.has_role(auth.uid(), 'admin'));
