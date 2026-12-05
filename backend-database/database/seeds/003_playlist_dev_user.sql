-- Local development identity used by CurrentUserService (user ID 1001).
-- This account has no usable password and must never be used for login.
USE soundwave;

INSERT INTO users (id, username, email, password_hash, role, is_active)
SELECT 1001, 'soundwaves_dev', 'soundwaves-dev@example.invalid',
       '!DEVELOPMENT_ONLY_DISABLED!', 'user', 0
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 1001)
  AND NOT EXISTS (
      SELECT 1 FROM users
      WHERE username = 'soundwaves_dev'
         OR email = 'soundwaves-dev@example.invalid'
  );

-- Confirm the development identity is present before using playlist endpoints.
SELECT id, username, is_active
FROM users
WHERE id = 1001;
