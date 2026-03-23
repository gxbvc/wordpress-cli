import { Command } from "commander";
import "./config.js";
import { wpRequest, ok, fail } from "./api.js";
import { readFileSync } from "fs";

const program = new Command();

program
  .name("wordpress-cli")
  .description("Manage WordPress sites via the REST API (posts, pages, media, plugins, settings)")
  .version("1.0.0");

// ── POSTS ──────────────────────────────────────────────

const posts = program.command("posts").description("Manage posts");

posts
  .command("list")
  .description("List posts")
  .option("--status <status>", "Filter by status (publish, draft, pending, private, trash)", "publish")
  .option("--per-page <n>", "Results per page", "10")
  .option("--page <n>", "Page number", "1")
  .option("--search <query>", "Search posts")
  .option("--category <id>", "Filter by category ID")
  .option("--tag <id>", "Filter by tag ID")
  .option("--orderby <field>", "Order by (date, title, id)", "date")
  .option("--order <dir>", "Order direction (asc, desc)", "desc")
  .action(async (opts) => {
    try {
      const params: Record<string, any> = {
        status: opts.status,
        per_page: opts.perPage,
        page: opts.page,
        orderby: opts.orderby,
        order: opts.order,
      };
      if (opts.search) params.search = opts.search;
      if (opts.category) params.categories = opts.category;
      if (opts.tag) params.tags = opts.tag;
      const result = await wpRequest("/posts", { params });
      ok({
        posts: result.items.map(summarizePost),
        total: result.total,
        totalPages: result.totalPages,
        page: Number(opts.page),
      });
    } catch (e: any) { fail(e.message); }
  });

posts
  .command("get [id]")
  .description("Get a single post")
  .option("--id <id>", "Post ID (alias for positional argument)")
  .action(async (id, opts) => {
    try {
      const resolvedId = opts.id || id;
      if (!resolvedId) fail("Missing post ID. Use positional <id> or --id <id>.");
      const post = await wpRequest(`/posts/${resolvedId}`, { params: { context: "edit" } });
      ok(fullPost(post));
    } catch (e: any) { fail(e.message); }
  });

posts
  .command("create")
  .description("Create a new post")
  .requiredOption("--title <title>", "Post title")
  .option("--content <html>", "Post content (HTML)")
  .option("--content-file <path>", "Read content from file")
  .option("--status <status>", "Post status (draft, publish)", "draft")
  .option("--excerpt <text>", "Post excerpt")
  .option("--categories <ids>", "Comma-separated category IDs")
  .option("--tags <ids>", "Comma-separated tag IDs")
  .option("--slug <slug>", "URL slug")
  .option("--featured-media <id>", "Featured image media ID")
  .action(async (opts) => {
    try {
      const body: Record<string, any> = {
        title: opts.title,
        status: opts.status,
      };
      if (opts.contentFile) body.content = readFileSync(opts.contentFile, "utf-8");
      else if (opts.content) body.content = opts.content;
      if (opts.excerpt) body.excerpt = opts.excerpt;
      if (opts.categories) body.categories = opts.categories.split(",").map(Number);
      if (opts.tags) body.tags = opts.tags.split(",").map(Number);
      if (opts.slug) body.slug = opts.slug;
      if (opts.featuredMedia) body.featured_media = Number(opts.featuredMedia);
      const post = await wpRequest("/posts", { method: "POST", body });
      ok(summarizePost(post));
    } catch (e: any) { fail(e.message); }
  });

posts
  .command("update <id>")
  .description("Update a post")
  .option("--title <title>", "Post title")
  .option("--content <html>", "Post content (HTML)")
  .option("--content-file <path>", "Read content from file")
  .option("--status <status>", "Post status")
  .option("--excerpt <text>", "Post excerpt")
  .option("--categories <ids>", "Comma-separated category IDs")
  .option("--tags <ids>", "Comma-separated tag IDs")
  .option("--slug <slug>", "URL slug")
  .option("--featured-media <id>", "Featured image media ID")
  .action(async (id, opts) => {
    try {
      const body: Record<string, any> = {};
      if (opts.title) body.title = opts.title;
      if (opts.contentFile) body.content = readFileSync(opts.contentFile, "utf-8");
      else if (opts.content) body.content = opts.content;
      if (opts.status) body.status = opts.status;
      if (opts.excerpt) body.excerpt = opts.excerpt;
      if (opts.categories) body.categories = opts.categories.split(",").map(Number);
      if (opts.tags) body.tags = opts.tags.split(",").map(Number);
      if (opts.slug) body.slug = opts.slug;
      if (opts.featuredMedia) body.featured_media = Number(opts.featuredMedia);
      const post = await wpRequest(`/posts/${id}`, { method: "POST", body });
      ok(summarizePost(post));
    } catch (e: any) { fail(e.message); }
  });

posts
  .command("delete <id>")
  .description("Delete a post")
  .option("--force", "Bypass trash and permanently delete")
  .action(async (id, opts) => {
    try {
      const params: Record<string, any> = {};
      if (opts.force) params.force = true;
      const post = await wpRequest(`/posts/${id}`, { method: "DELETE", params });
      ok({ deleted: true, id: post.id || Number(id) });
    } catch (e: any) { fail(e.message); }
  });

// ── PAGES ──────────────────────────────────────────────

const pages = program.command("pages").description("Manage pages");

pages
  .command("list")
  .description("List pages")
  .option("--status <status>", "Filter by status", "publish")
  .option("--per-page <n>", "Results per page", "50")
  .option("--page <n>", "Page number", "1")
  .option("--search <query>", "Search pages")
  .option("--orderby <field>", "Order by (date, title, id, menu_order)", "menu_order")
  .option("--order <dir>", "Order direction", "asc")
  .action(async (opts) => {
    try {
      const params: Record<string, any> = {
        status: opts.status,
        per_page: opts.perPage,
        page: opts.page,
        orderby: opts.orderby,
        order: opts.order,
      };
      if (opts.search) params.search = opts.search;
      const result = await wpRequest("/pages", { params });
      ok({
        pages: result.items.map(summarizePage),
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch (e: any) { fail(e.message); }
  });

pages
  .command("get [id]")
  .description("Get a single page")
  .option("--id <id>", "Page ID (alias for positional argument)")
  .action(async (id, opts) => {
    try {
      const resolvedId = opts.id || id;
      if (!resolvedId) fail("Missing page ID. Use positional <id> or --id <id>.");
      const page = await wpRequest(`/pages/${resolvedId}`, { params: { context: "edit" } });
      ok(fullPage(page));
    } catch (e: any) { fail(e.message); }
  });

pages
  .command("create")
  .description("Create a new page")
  .requiredOption("--title <title>", "Page title")
  .option("--content <html>", "Page content (HTML)")
  .option("--content-file <path>", "Read content from file")
  .option("--status <status>", "Page status", "draft")
  .option("--slug <slug>", "URL slug")
  .option("--parent <id>", "Parent page ID")
  .action(async (opts) => {
    try {
      const body: Record<string, any> = { title: opts.title, status: opts.status };
      if (opts.contentFile) body.content = readFileSync(opts.contentFile, "utf-8");
      else if (opts.content) body.content = opts.content;
      if (opts.slug) body.slug = opts.slug;
      if (opts.parent) body.parent = Number(opts.parent);
      const page = await wpRequest("/pages", { method: "POST", body });
      ok(summarizePage(page));
    } catch (e: any) { fail(e.message); }
  });

pages
  .command("update <id>")
  .description("Update a page")
  .option("--title <title>", "Page title")
  .option("--content <html>", "Page content (HTML)")
  .option("--content-file <path>", "Read content from file")
  .option("--status <status>", "Page status")
  .option("--slug <slug>", "URL slug")
  .option("--parent <id>", "Parent page ID")
  .action(async (id, opts) => {
    try {
      const body: Record<string, any> = {};
      if (opts.title) body.title = opts.title;
      if (opts.contentFile) body.content = readFileSync(opts.contentFile, "utf-8");
      else if (opts.content) body.content = opts.content;
      if (opts.status) body.status = opts.status;
      if (opts.slug) body.slug = opts.slug;
      if (opts.parent) body.parent = Number(opts.parent);
      const page = await wpRequest(`/pages/${id}`, { method: "POST", body });
      ok(summarizePage(page));
    } catch (e: any) { fail(e.message); }
  });

pages
  .command("delete <id>")
  .description("Delete a page")
  .option("--force", "Permanently delete")
  .action(async (id, opts) => {
    try {
      const params: Record<string, any> = {};
      if (opts.force) params.force = true;
      await wpRequest(`/pages/${id}`, { method: "DELETE", params });
      ok({ deleted: true, id: Number(id) });
    } catch (e: any) { fail(e.message); }
  });

// ── MEDIA ──────────────────────────────────────────────

const media = program.command("media").description("Manage media/uploads");

media
  .command("list")
  .description("List media items")
  .option("--per-page <n>", "Results per page", "20")
  .option("--page <n>", "Page number", "1")
  .option("--search <query>", "Search media")
  .option("--media-type <type>", "Filter by type (image, video, audio, application)")
  .action(async (opts) => {
    try {
      const params: Record<string, any> = {
        per_page: opts.perPage,
        page: opts.page,
      };
      if (opts.search) params.search = opts.search;
      if (opts.mediaType) params.media_type = opts.mediaType;
      const result = await wpRequest("/media", { params });
      ok({
        media: result.items.map(summarizeMedia),
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch (e: any) { fail(e.message); }
  });

media
  .command("upload <file>")
  .description("Upload a media file")
  .option("--title <title>", "Media title")
  .option("--alt-text <text>", "Alt text")
  .option("--caption <text>", "Caption")
  .action(async (file, opts) => {
    try {
      const { WORDPRESS_API_URL, WORDPRESS_APP_USER, WORDPRESS_APP_PASSWORD } = await import("./config.js");
      const { basename } = await import("path");
      const { readFileSync } = await import("fs");

      const fileBuffer = readFileSync(file);
      const fileName = basename(file);

      const url = `${WORDPRESS_API_URL}/wp-json/wp/v2/media`;
      const auth = "Basic " + Buffer.from(`${WORDPRESS_APP_USER}:${WORDPRESS_APP_PASSWORD}`).toString("base64");

      const headers: Record<string, string> = {
        Authorization: auth,
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Type": guessMime(fileName),
      };

      const resp = await fetch(url, { method: "POST", headers, body: fileBuffer });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.message || `HTTP ${resp.status}`);
      }
      const item = await resp.json();

      // Update title/alt/caption if provided
      if (opts.title || opts.altText || opts.caption) {
        const updateBody: Record<string, any> = {};
        if (opts.title) updateBody.title = opts.title;
        if (opts.altText) updateBody.alt_text = opts.altText;
        if (opts.caption) updateBody.caption = opts.caption;
        await wpRequest(`/media/${item.id}`, { method: "POST", body: updateBody });
      }

      ok(summarizeMedia(item));
    } catch (e: any) { fail(e.message); }
  });

media
  .command("delete <id>")
  .description("Delete a media item")
  .option("--force", "Permanently delete")
  .action(async (id, opts) => {
    try {
      const params: Record<string, any> = { force: opts.force || true };
      await wpRequest(`/media/${id}`, { method: "DELETE", params });
      ok({ deleted: true, id: Number(id) });
    } catch (e: any) { fail(e.message); }
  });

// ── CATEGORIES ─────────────────────────────────────────

const categories = program.command("categories").description("Manage categories");

categories
  .command("list")
  .description("List categories")
  .option("--per-page <n>", "Results per page", "100")
  .option("--search <query>", "Search categories")
  .action(async (opts) => {
    try {
      const params: Record<string, any> = { per_page: opts.perPage };
      if (opts.search) params.search = opts.search;
      const result = await wpRequest("/categories", { params });
      ok({ categories: (result.items || result).map((c: any) => ({ id: c.id, name: c.name, slug: c.slug, count: c.count, parent: c.parent })) });
    } catch (e: any) { fail(e.message); }
  });

categories
  .command("create")
  .description("Create a category")
  .requiredOption("--name <name>", "Category name")
  .option("--slug <slug>", "Category slug")
  .option("--description <desc>", "Category description")
  .option("--parent <id>", "Parent category ID")
  .action(async (opts) => {
    try {
      const body: Record<string, any> = { name: opts.name };
      if (opts.slug) body.slug = opts.slug;
      if (opts.description) body.description = opts.description;
      if (opts.parent) body.parent = Number(opts.parent);
      const cat = await wpRequest("/categories", { method: "POST", body });
      ok({ id: cat.id, name: cat.name, slug: cat.slug });
    } catch (e: any) { fail(e.message); }
  });

// ── TAGS ───────────────────────────────────────────────

const tags = program.command("tags").description("Manage tags");

tags
  .command("list")
  .description("List tags")
  .option("--per-page <n>", "Results per page", "100")
  .option("--search <query>", "Search tags")
  .action(async (opts) => {
    try {
      const params: Record<string, any> = { per_page: opts.perPage };
      if (opts.search) params.search = opts.search;
      const result = await wpRequest("/tags", { params });
      ok({ tags: (result.items || result).map((t: any) => ({ id: t.id, name: t.name, slug: t.slug, count: t.count })) });
    } catch (e: any) { fail(e.message); }
  });

tags
  .command("create")
  .description("Create a tag")
  .requiredOption("--name <name>", "Tag name")
  .option("--slug <slug>", "Tag slug")
  .action(async (opts) => {
    try {
      const body: Record<string, any> = { name: opts.name };
      if (opts.slug) body.slug = opts.slug;
      const tag = await wpRequest("/tags", { method: "POST", body });
      ok({ id: tag.id, name: tag.name, slug: tag.slug });
    } catch (e: any) { fail(e.message); }
  });

// ── PLUGINS ────────────────────────────────────────────

const plugins = program.command("plugins").description("Manage plugins");

plugins
  .command("list")
  .description("List installed plugins")
  .action(async () => {
    try {
      const items = await wpRequest("/plugins");
      ok({
        plugins: items.map((p: any) => ({
          plugin: p.plugin,
          name: p.name,
          status: p.status,
          version: p.version,
        })),
      });
    } catch (e: any) { fail(e.message); }
  });

plugins
  .command("activate <plugin>")
  .description("Activate a plugin (use plugin slug from list)")
  .action(async (plugin) => {
    try {
      const result = await wpRequest(`/plugins/${plugin}`, { method: "POST", body: { status: "active" } });
      ok({ plugin: result.plugin, name: result.name, status: result.status });
    } catch (e: any) { fail(e.message); }
  });

plugins
  .command("deactivate <plugin>")
  .description("Deactivate a plugin")
  .action(async (plugin) => {
    try {
      const result = await wpRequest(`/plugins/${plugin}`, { method: "POST", body: { status: "inactive" } });
      ok({ plugin: result.plugin, name: result.name, status: result.status });
    } catch (e: any) { fail(e.message); }
  });

// ── SETTINGS ───────────────────────────────────────────

const settings = program.command("settings").description("View/update site settings");

settings
  .command("get")
  .description("Get site settings")
  .action(async () => {
    try {
      const s = await wpRequest("/settings");
      ok(s);
    } catch (e: any) { fail(e.message); }
  });

settings
  .command("update")
  .description("Update site settings")
  .option("--title <title>", "Site title")
  .option("--description <desc>", "Site tagline")
  .option("--timezone <tz>", "Timezone string")
  .action(async (opts) => {
    try {
      const body: Record<string, any> = {};
      if (opts.title) body.title = opts.title;
      if (opts.description) body.description = opts.description;
      if (opts.timezone) body.timezone_string = opts.timezone;
      const s = await wpRequest("/settings", { method: "POST", body });
      ok(s);
    } catch (e: any) { fail(e.message); }
  });

// ── USERS ──────────────────────────────────────────────

const users = program.command("users").description("Manage users");

users
  .command("list")
  .description("List users")
  .option("--per-page <n>", "Results per page", "20")
  .action(async (opts) => {
    try {
      const result = await wpRequest("/users", { params: { per_page: opts.perPage, context: "edit" } });
      const items = result.items || result;
      ok({
        users: items.map((u: any) => ({
          id: u.id,
          name: u.name,
          slug: u.slug,
          email: u.email,
          roles: u.roles,
        })),
      });
    } catch (e: any) { fail(e.message); }
  });

users
  .command("me")
  .description("Get current user info")
  .action(async () => {
    try {
      const u = await wpRequest("/users/me", { params: { context: "edit" } });
      ok({ id: u.id, name: u.name, slug: u.slug, email: u.email, roles: u.roles });
    } catch (e: any) { fail(e.message); }
  });

// ── COMMENTS ───────────────────────────────────────────

const comments = program.command("comments").description("Manage comments");

comments
  .command("list")
  .description("List comments")
  .option("--per-page <n>", "Results per page", "20")
  .option("--post <id>", "Filter by post ID")
  .option("--status <status>", "Filter by status (approve, hold, spam, trash)")
  .action(async (opts) => {
    try {
      const params: Record<string, any> = { per_page: opts.perPage };
      if (opts.post) params.post = opts.post;
      if (opts.status) params.status = opts.status;
      const result = await wpRequest("/comments", { params });
      ok({
        comments: (result.items || result).map((c: any) => ({
          id: c.id,
          post: c.post,
          author_name: c.author_name,
          date: c.date,
          content: c.content?.rendered?.replace(/<[^>]*>/g, "").trim().slice(0, 200),
          status: c.status,
        })),
      });
    } catch (e: any) { fail(e.message); }
  });

// ── MENUS ──────────────────────────────────────────────

const menus = program.command("menus").description("View menus and menu items");

menus
  .command("list")
  .description("List menus")
  .action(async () => {
    try {
      const items = await wpRequest("/menus");
      const menuList = items.items || items;
      ok({ menus: menuList.map((m: any) => ({ id: m.id, name: m.name, slug: m.slug, locations: m.locations })) });
    } catch (e: any) { fail(e.message); }
  });

menus
  .command("items")
  .description("List menu items")
  .option("--menu <id>", "Filter by menu ID")
  .option("--per-page <n>", "Results per page", "100")
  .action(async (opts) => {
    try {
      const params: Record<string, any> = { per_page: opts.perPage };
      if (opts.menu) params.menus = opts.menu;
      const result = await wpRequest("/menu-items", { params });
      const items = result.items || result;
      ok({
        items: items.map((i: any) => ({
          id: i.id,
          title: i.title?.rendered || i.title,
          url: i.url,
          menu_order: i.menu_order,
          parent: i.parent,
          menus: i.menus,
        })),
      });
    } catch (e: any) { fail(e.message); }
  });

// ── SEARCH ─────────────────────────────────────────────

program
  .command("search <query>")
  .description("Search across posts, pages, and other content")
  .option("--type <type>", "Limit to type (post, page, term)", "")
  .option("--per-page <n>", "Results per page", "10")
  .action(async (query, opts) => {
    try {
      const params: Record<string, any> = { search: query, per_page: opts.perPage };
      if (opts.type) params.type = opts.type;
      const result = await wpRequest("/search", { params });
      const items = result.items || result;
      ok({ results: items.map((r: any) => ({ id: r.id, title: r.title, type: r.type, subtype: r.subtype, url: r.url })) });
    } catch (e: any) { fail(e.message); }
  });

// ── HELPERS ────────────────────────────────────────────

function summarizePost(p: any) {
  return {
    id: p.id,
    title: p.title?.rendered || p.title?.raw || p.title,
    slug: p.slug,
    status: p.status,
    date: p.date,
    link: p.link,
    categories: p.categories,
    tags: p.tags,
    featured_media: p.featured_media,
    excerpt: p.excerpt?.rendered?.replace(/<[^>]*>/g, "").trim().slice(0, 200),
  };
}

function fullPost(p: any) {
  return {
    ...summarizePost(p),
    content: p.content?.rendered || p.content?.raw || p.content,
    author: p.author,
    modified: p.modified,
    format: p.format,
    meta: p.meta,
  };
}

function summarizePage(p: any) {
  return {
    id: p.id,
    title: p.title?.rendered || p.title?.raw || p.title,
    slug: p.slug,
    status: p.status,
    date: p.date,
    link: p.link,
    parent: p.parent,
    menu_order: p.menu_order,
  };
}

function fullPage(p: any) {
  return {
    ...summarizePage(p),
    content: p.content?.rendered || p.content?.raw || p.content,
    author: p.author,
    modified: p.modified,
    template: p.template,
    meta: p.meta,
  };
}

function summarizeMedia(m: any) {
  return {
    id: m.id,
    title: m.title?.rendered || m.title,
    slug: m.slug,
    mime_type: m.mime_type,
    source_url: m.source_url,
    alt_text: m.alt_text,
    date: m.date,
    media_details: m.media_details
      ? { width: m.media_details.width, height: m.media_details.height, file: m.media_details.file }
      : undefined,
  };
}

function guessMime(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  const mimes: Record<string, string> = {
    jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif",
    webp: "image/webp", svg: "image/svg+xml", mp4: "video/mp4", webm: "video/webm",
    mp3: "audio/mpeg", wav: "audio/wav", pdf: "application/pdf",
  };
  return mimes[ext || ""] || "application/octet-stream";
}

program.parseAsync().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
