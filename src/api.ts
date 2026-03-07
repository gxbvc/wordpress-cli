import { WORDPRESS_API_URL, WORDPRESS_APP_USER, WORDPRESS_APP_PASSWORD } from "./config.js";

const BASE = `${WORDPRESS_API_URL}/wp-json/wp/v2`;
const AUTH = "Basic " + Buffer.from(`${WORDPRESS_APP_USER}:${WORDPRESS_APP_PASSWORD}`).toString("base64");

export interface WPRequestOptions {
  method?: string;
  params?: Record<string, string | number | boolean>;
  body?: Record<string, any>;
  formData?: FormData;
}

export async function wpRequest(endpoint: string, opts: WPRequestOptions = {}): Promise<any> {
  const { method = "GET", params, body, formData } = opts;

  let url = `${BASE}${endpoint}`;
  if (params) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    }
    const qsStr = qs.toString();
    if (qsStr) url += `?${qsStr}`;
  }

  const headers: Record<string, string> = { Authorization: AUTH };

  let fetchBody: any;
  if (formData) {
    fetchBody = formData;
    // Let fetch set the Content-Type for multipart
  } else if (body) {
    headers["Content-Type"] = "application/json";
    fetchBody = JSON.stringify(body);
  }

  const resp = await fetch(url, { method, headers, body: fetchBody });
  const totalPages = resp.headers.get("X-WP-TotalPages");
  const total = resp.headers.get("X-WP-Total");

  if (!resp.ok) {
    const errBody = await resp.json().catch(() => ({}));
    throw new Error(errBody.message || `HTTP ${resp.status}`);
  }

  const data = await resp.json();
  if (total || totalPages) {
    return { items: data, total: Number(total), totalPages: Number(totalPages) };
  }
  return data;
}

export function ok(data: any) {
  console.log(JSON.stringify({ ok: true, data }));
}

export function fail(msg: string) {
  console.log(JSON.stringify({ ok: false, error: msg }));
  process.exit(1);
}
