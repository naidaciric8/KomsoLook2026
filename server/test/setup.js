// Test settings. Must be the first import in every test file.
// These values win over server/.env, so the tests never touch the real database or send e-mails.

process.env.DB_PATH = ':memory:';
process.env.PORT = '0'; // 0 = any free port
process.env.OFFICIAL_PASSWORD = 'test-password';
process.env.MAIL_USER = '';
process.env.MAIL_APP_PASSWORD = '';