import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

config({ path: resolve(__dirname, "../.env") });

export const WORDPRESS_API_URL = process.env.WORDPRESS_API_URL;
export const WORDPRESS_APP_USER = process.env.WORDPRESS_APP_USER;
export const WORDPRESS_APP_PASSWORD = process.env.WORDPRESS_APP_PASSWORD;

if (!WORDPRESS_API_URL || !WORDPRESS_APP_USER || !WORDPRESS_APP_PASSWORD) {
  console.error(
    JSON.stringify({
      ok: false,
      error: "Missing WORDPRESS_API_URL, WORDPRESS_APP_USER, or WORDPRESS_APP_PASSWORD in .env",
    })
  );
  process.exit(1);
}
