-- La foto familiar es un recuerdo temporal: se elimina 7 días después de subirse
-- (lo hace la función /api/cleanup, programada como cron diario en vercel.json).
alter table public.groups add column if not exists photo_uploaded_at timestamptz;
update public.groups set photo_uploaded_at = now() where photo_path is not null and photo_uploaded_at is null;
