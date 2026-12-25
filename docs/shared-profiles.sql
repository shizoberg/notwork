-- Ortak profil veritabanı (Neon Postgres). Profillerin tutulduğu veritabanında bir kez çalıştırılır.
--
-- notwork.me tabloya değil, yalnızca aşağıdaki görünüme (public_profiles) erişir. E-posta, telefon ve
-- diğer özel alanlar görünümde yoktur; bağlantı adresi sızsa bile okunamaz ve hiçbir şey yazılamaz.
--
-- Kurulum:
--   1. Profiller başka bir tabloda duruyorsa 1. adımı atla, 2. adımdaki görünümü o tabloya göre yaz.
--      Görünümün adı ve sütun adları aynı kalmalı.
--   2. notwork_reader için parolayı psql içinde `\password notwork_reader` ile belirle.
--   3. notwork_reader bağlantı adresini Netlify'da SHARED_PROFILES_DATABASE_URL olarak kaydet.
--      Adres tanımlı değilken site eski üye listesini göstermeye devam eder.
--   4. Profilin oluşturulduğu sayfanın adresini VITE_SHARED_PROFILES_PAGE olarak kaydet.
--      /profil sayfasındaki "Yeni profil oluştur" düğmesi o adrese gider.
--   5. Geçişten önce mevcut üyeleri bu veritabanına taşı. Taşınmayan üye listede görünmez.

BEGIN;

-- 1. Tablo
CREATE TABLE IF NOT EXISTS profiles (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email       text NOT NULL,
  phone       text,
  name        text NOT NULL,
  title       text NOT NULL DEFAULT '',
  skills      text[] NOT NULL DEFAULT '{}',
  photo_url   text,
  verified    boolean NOT NULL DEFAULT false,
  -- Kişi listede görünmeyi kabul ettiyse true olur.
  listed      boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS profiles_email_key ON profiles (lower(email));

-- 2. Herkese açık alanlar
CREATE OR REPLACE VIEW public_profiles WITH (security_barrier) AS
  SELECT name, title, skills, photo_url, verified, created_at
  FROM profiles
  WHERE listed;

-- 3. Salt okunur kullanıcı
CREATE ROLE notwork_reader LOGIN CONNECTION LIMIT 20;
ALTER ROLE notwork_reader SET default_transaction_read_only = on;
ALTER ROLE notwork_reader SET statement_timeout = '5s';
GRANT USAGE ON SCHEMA public TO notwork_reader;
GRANT SELECT ON public_profiles TO notwork_reader;

COMMIT;
