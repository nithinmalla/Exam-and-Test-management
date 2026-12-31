-- Upgrades an existing database without losing data. Run it once.
-- New databases don't need it: schema.sql already has these columns.
USE exam_management_system;
ALTER TABLE teacher ADD COLUMN password_hash VARCHAR(255) NULL AFTER email;
ALTER TABLE student ADD COLUMN password_hash VARCHAR(255) NULL AFTER email;
