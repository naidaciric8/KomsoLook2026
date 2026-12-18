// Loads settings (e-mail login, official password) from server/.env into process.env.
// The file is optional: without it the app still starts, but e-mails are skipped and nobody can log in as an official.

try {
  process.loadEnvFile(new URL('../.env', import.meta.url));
} catch {
  // no .env file – that is fine
}
