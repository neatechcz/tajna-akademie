CREATE TABLE family_backups (
  access_hash TEXT PRIMARY KEY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  sealed TEXT NOT NULL,
  updated_ms INTEGER NOT NULL
);
