-- Keep legacy rows for existing aspiration history, but stop offering them as active jobdesks.
UPDATE `jobdesks`
SET `is_active` = 0,
    `updated_at` = CURRENT_TIMESTAMP(3)
WHERE `name` IN (
  'Pemangku Adat',
  'Jurlap',
  'Tekpram',
  'Saka',
  'Dewan Ambalan secara keseluruhan'
);
