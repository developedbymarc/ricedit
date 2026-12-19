WITH duplicates AS (
  SELECT "id", MIN("id") OVER (PARTITION BY "normalizedName") AS "keepId"
  FROM "Distro"
)
UPDATE "Setup" AS setup
SET "distroId" = duplicates."keepId"
FROM duplicates
WHERE setup."distroId" = duplicates."id"
  AND duplicates."id" <> duplicates."keepId";

WITH duplicates AS (
  SELECT "id", MIN("id") OVER (PARTITION BY "normalizedName") AS "keepId"
  FROM "Distro"
)
UPDATE "Report" AS report
SET "distroId" = duplicates."keepId"
FROM duplicates
WHERE report."distroId" = duplicates."id"
  AND duplicates."id" <> duplicates."keepId";

WITH duplicates AS (
  SELECT "id", ROW_NUMBER() OVER (
    PARTITION BY "normalizedName" ORDER BY "id"
  ) AS "rowNumber"
  FROM "Distro"
)
DELETE FROM "Distro" AS distro
USING duplicates
WHERE distro."id" = duplicates."id"
  AND duplicates."rowNumber" > 1;

WITH duplicates AS (
  SELECT "id", MIN("id") OVER (PARTITION BY "normalizedName") AS "keepId"
  FROM "DEWM"
)
UPDATE "Setup" AS setup
SET "dewmId" = duplicates."keepId"
FROM duplicates
WHERE setup."dewmId" = duplicates."id"
  AND duplicates."id" <> duplicates."keepId";

WITH duplicates AS (
  SELECT "id", ROW_NUMBER() OVER (
    PARTITION BY "normalizedName" ORDER BY "id"
  ) AS "rowNumber"
  FROM "DEWM"
)
DELETE FROM "DEWM" AS dewm
USING duplicates
WHERE dewm."id" = duplicates."id"
  AND duplicates."rowNumber" > 1;

WITH duplicates AS (
  SELECT "id", MIN("id") OVER (PARTITION BY "normalizedName") AS "keepId"
  FROM "Shell"
)
UPDATE "Setup" AS setup
SET "shellId" = duplicates."keepId"
FROM duplicates
WHERE setup."shellId" = duplicates."id"
  AND duplicates."id" <> duplicates."keepId";

WITH duplicates AS (
  SELECT "id", ROW_NUMBER() OVER (
    PARTITION BY "normalizedName" ORDER BY "id"
  ) AS "rowNumber"
  FROM "Shell"
)
DELETE FROM "Shell" AS shell
USING duplicates
WHERE shell."id" = duplicates."id"
  AND duplicates."rowNumber" > 1;

WITH duplicates AS (
  SELECT "id", MIN("id") OVER (PARTITION BY "normalizedName") AS "keepId"
  FROM "Terminal"
)
UPDATE "Setup" AS setup
SET "terminalId" = duplicates."keepId"
FROM duplicates
WHERE setup."terminalId" = duplicates."id"
  AND duplicates."id" <> duplicates."keepId";

WITH duplicates AS (
  SELECT "id", ROW_NUMBER() OVER (
    PARTITION BY "normalizedName" ORDER BY "id"
  ) AS "rowNumber"
  FROM "Terminal"
)
DELETE FROM "Terminal" AS terminal
USING duplicates
WHERE terminal."id" = duplicates."id"
  AND duplicates."rowNumber" > 1;

WITH duplicates AS (
  SELECT "id", MIN("id") OVER (PARTITION BY "normalizedName") AS "keepId"
  FROM "QueueStatus"
)
UPDATE "QueueEntry" AS entry
SET "queueStatusId" = duplicates."keepId"
FROM duplicates
WHERE entry."queueStatusId" = duplicates."id"
  AND duplicates."id" <> duplicates."keepId";

WITH duplicates AS (
  SELECT "id", ROW_NUMBER() OVER (
    PARTITION BY "normalizedName" ORDER BY "id"
  ) AS "rowNumber"
  FROM "QueueStatus"
)
DELETE FROM "QueueStatus" AS status
USING duplicates
WHERE status."id" = duplicates."id"
  AND duplicates."rowNumber" > 1;

WITH duplicates AS (
  SELECT "id", MIN("id") OVER (PARTITION BY "normalizedName") AS "keepId"
  FROM "Verdict"
)
UPDATE "Report" AS report
SET "verdictId" = duplicates."keepId"
FROM duplicates
WHERE report."verdictId" = duplicates."id"
  AND duplicates."id" <> duplicates."keepId";

WITH duplicates AS (
  SELECT "id", ROW_NUMBER() OVER (
    PARTITION BY "normalizedName" ORDER BY "id"
  ) AS "rowNumber"
  FROM "Verdict"
)
DELETE FROM "Verdict" AS verdict
USING duplicates
WHERE verdict."id" = duplicates."id"
  AND duplicates."rowNumber" > 1;

CREATE UNIQUE INDEX IF NOT EXISTS "Distro_normalizedName_key" ON "Distro"("normalizedName");
CREATE UNIQUE INDEX IF NOT EXISTS "DEWM_normalizedName_key" ON "DEWM"("normalizedName");
CREATE UNIQUE INDEX IF NOT EXISTS "Shell_normalizedName_key" ON "Shell"("normalizedName");
CREATE UNIQUE INDEX IF NOT EXISTS "Terminal_normalizedName_key" ON "Terminal"("normalizedName");
CREATE UNIQUE INDEX IF NOT EXISTS "QueueStatus_normalizedName_key" ON "QueueStatus"("normalizedName");
CREATE UNIQUE INDEX IF NOT EXISTS "Verdict_normalizedName_key" ON "Verdict"("normalizedName");

INSERT INTO "Distro" ("name", "normalizedName") VALUES
  ('Arch', 'arch'),
  ('CachyOS', 'cachyos'),
  ('Fedora', 'fedora'),
  ('Gentoo', 'gentoo'),
  ('Debian', 'debian'),
  ('NixOS', 'nixos'),
  ('Void', 'void'),
  ('Other', 'other')
ON CONFLICT ("normalizedName") DO NOTHING;

INSERT INTO "DEWM" ("name", "normalizedName") VALUES
  ('Hyprland', 'hyprland'),
  ('i3', 'i3'),
  ('sway', 'sway'),
  ('bspwm', 'bspwm'),
  ('KDE Plasma', 'kde plasma'),
  ('GNOME', 'gnome'),
  ('Other', 'other')
ON CONFLICT ("normalizedName") DO NOTHING;

INSERT INTO "Shell" ("name", "normalizedName") VALUES
  ('zsh', 'zsh'),
  ('bash', 'bash'),
  ('fish', 'fish'),
  ('nushell', 'nushell'),
  ('Other', 'other')
ON CONFLICT ("normalizedName") DO NOTHING;

INSERT INTO "Terminal" ("name", "normalizedName") VALUES
  ('kitty', 'kitty'),
  ('alacritty', 'alacritty'),
  ('GNOME Terminal', 'gnome terminal'),
  ('Konsole', 'konsole'),
  ('foot', 'foot'),
  ('Other', 'other')
ON CONFLICT ("normalizedName") DO NOTHING;

INSERT INTO "QueueStatus" ("name", "normalizedName") VALUES
  ('to try', 'to try'),
  ('tried', 'tried'),
  ('keeper', 'keeper')
ON CONFLICT ("normalizedName") DO NOTHING;

INSERT INTO "Verdict" ("name", "normalizedName") VALUES
  ('worked', 'worked'),
  ('needed tweaks', 'needed tweaks'),
  ('broke', 'broke')
ON CONFLICT ("normalizedName") DO NOTHING;
