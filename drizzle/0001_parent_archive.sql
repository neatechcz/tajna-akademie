ALTER TABLE family_backups ADD COLUMN archive_id TEXT;
ALTER TABLE family_backups ADD COLUMN archive_revision INTEGER;
ALTER TABLE family_backups ADD COLUMN archive_stamp INTEGER;
ALTER TABLE family_backups ADD COLUMN archive_data TEXT;
CREATE UNIQUE INDEX parent_archive_id ON family_backups(archive_id);
