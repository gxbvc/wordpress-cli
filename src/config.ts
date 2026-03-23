import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import { existsSync } from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from tool directory if it exists (won't override existing env vars)
const envPath = resolve(__dirname, "../.env");
if (existsSync(envPath)) {
  config({ path: envPath });
}

export const WORDPRESS_API_URL = process.env.WORDPRESS_API_URL;
export const WORDPRESS_APP_USER = process.env.WORDPRESS_APP_USER;
export const WORDPRESS_APP_PASSWORD = process.env.WORDPRESS_APP_PASSWORD;

// Allow --help and --version to work without credentials
const isHelp = process.argv.includes("--help") || process.argv.includes("-h") || process.argv.includes("--version") || process.argv.includes("-V");
if (!isHelp && (!WORDPRESS_API_URL || !WORDPRESS_APP_USER || !WORDPRESS_APP_PASSWORD)) {
  console.error(
    JSON.stringify({
      ok: false,
      error: "Missing WORDPRESS_API_URL, WORDPRESS_APP_USER, or WORDPRESS_APP_PASSWORD. Set in env or .env file.",
    })
  );
  process.exit(1);
}
