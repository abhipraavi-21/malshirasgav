ALTER TABLE records
 ADD COLUMN before_media_id CHAR(36) NULL,
 ADD COLUMN after_media_id CHAR(36) NULL,
 ADD FOREIGN KEY (before_media_id) REFERENCES media(id),
 ADD FOREIGN KEY (after_media_id) REFERENCES media(id);
