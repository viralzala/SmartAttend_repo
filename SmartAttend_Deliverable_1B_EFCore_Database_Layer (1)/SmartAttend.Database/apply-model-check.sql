-- Run this after the SQL database package has been installed.
-- It is intended as a quick smoke-check for the EF mapping's principal tables.
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema IN ('platform','security','organization','device','biometric','attendance','payroll')
ORDER BY table_schema, table_name;
