# wordpress-cli

Manage WordPress sites via the REST API. Posts, pages, media, categories, tags, plugins, settings, users, comments, menus, search.

## Commands

```bash
# Posts
wordpress-cli posts list [--status publish|draft] [--search q] [--per-page 10] [--page 1] [--category ID] [--tag ID]
wordpress-cli posts get [id] [--id ID]
wordpress-cli posts create --title "Title" [--content "<p>HTML</p>"] [--content-file path] [--status draft|publish] [--categories 1,2] [--tags 3,4] [--slug url-slug] [--featured-media ID]
wordpress-cli posts update <id> [--title] [--content] [--content-file] [--status] [--categories] [--tags] [--slug] [--featured-media]
wordpress-cli posts delete <id> [--force]

# Pages
wordpress-cli pages list [--status publish] [--search q] [--per-page 50]
wordpress-cli pages get [id] [--id ID]
wordpress-cli pages create --title "Title" [--content html] [--content-file path] [--status draft] [--slug s] [--parent ID]
wordpress-cli pages update <id> [--title] [--content] [--status] [--slug]
wordpress-cli pages delete <id> [--force]

# Media
wordpress-cli media list [--per-page 20] [--search q] [--media-type image|video]
wordpress-cli media upload <file> [--title t] [--alt-text t] [--caption t]
wordpress-cli media delete <id> [--force]

# Categories & Tags
wordpress-cli categories list [--search q]
wordpress-cli categories create --name "Name" [--slug s] [--parent ID]
wordpress-cli tags list [--search q]
wordpress-cli tags create --name "Name" [--slug s]

# Plugins
wordpress-cli plugins list
wordpress-cli plugins activate <plugin-slug>
wordpress-cli plugins deactivate <plugin-slug>

# Settings
wordpress-cli settings get
wordpress-cli settings update [--title t] [--description t] [--timezone tz]

# Users
wordpress-cli users list
wordpress-cli users me

# Comments
wordpress-cli comments list [--post ID] [--status approve|hold|spam]

# Menus
wordpress-cli menus list
wordpress-cli menus items [--menu ID]

# Search
wordpress-cli search "query" [--type post|page|term]
```

## Examples

```bash
# List all published posts
wordpress-cli posts list --per-page 100

# Create a blog post from a file
wordpress-cli posts create --title "New Post" --content-file post.html --status publish --categories 1

# Upload an image and use it as featured image
wordpress-cli media upload hero.jpg --title "Hero Image" --alt-text "Event photo"
# Then use returned ID:
wordpress-cli posts update 123 --featured-media 456

# Check installed plugins
wordpress-cli plugins list

# Search the site
wordpress-cli search "magic show"
```

## Configuration

Requires `.env` with:
- `WORDPRESS_API_URL` — site URL (e.g., `https://triggmagic.com`)
- `WORDPRESS_APP_USER` — WordPress username
- `WORDPRESS_APP_PASSWORD` — Application Password (generate in WP Admin → Users → Profile → Application Passwords)

See `.env.example`.

## JSON output format

All commands print a single JSON object to stdout.

### Success envelope

```json
{"ok":true,"data":{...}}
```

### Error envelope

```json
{"ok":false,"error":"..."}
```

### Common response shapes

`pages list`:

```json
{
  "ok": true,
  "data": {
    "pages": [
      {
        "id": 2,
        "title": "Sample Page",
        "slug": "sample-page",
        "status": "publish",
        "date": "2026-01-01T12:00:00",
        "link": "https://example.com/sample-page/",
        "parent": 0,
        "menu_order": 0
      }
    ],
    "total": 1,
    "totalPages": 1
  }
}
```

`pages get` (supports either `pages get 2` or `pages get --id 2`; if both are provided, `--id` wins):

```json
{
  "ok": true,
  "data": {
    "id": 2,
    "title": "Sample Page",
    "slug": "sample-page",
    "status": "publish",
    "date": "2026-01-01T12:00:00",
    "link": "https://example.com/sample-page/",
    "parent": 0,
    "menu_order": 0,
    "content": "<p>...</p>",
    "author": 1,
    "modified": "2026-01-02T12:00:00",
    "template": "",
    "meta": {}
  }
}
```

`posts list`:

```json
{
  "ok": true,
  "data": {
    "posts": [
      {
        "id": 123,
        "title": "Hello World",
        "slug": "hello-world",
        "status": "publish",
        "date": "2026-01-01T12:00:00",
        "link": "https://example.com/hello-world/",
        "categories": [1],
        "tags": [4],
        "featured_media": 456,
        "excerpt": "Short excerpt..."
      }
    ],
    "total": 10,
    "totalPages": 1,
    "page": 1
  }
}
```

`posts get` (supports either `posts get 123` or `posts get --id 123`; if both are provided, `--id` wins):

```json
{
  "ok": true,
  "data": {
    "id": 123,
    "title": "Hello World",
    "slug": "hello-world",
    "status": "publish",
    "date": "2026-01-01T12:00:00",
    "link": "https://example.com/hello-world/",
    "categories": [1],
    "tags": [4],
    "featured_media": 456,
    "excerpt": "Short excerpt...",
    "content": "<p>...</p>",
    "author": 1,
    "modified": "2026-01-02T12:00:00",
    "format": "standard",
    "meta": {}
  }
}
```

## Notes

- Uses WordPress REST API v2 with Application Password auth
- Content fields accept raw HTML
- `--content-file` reads HTML from a file (useful for large posts)
- Post/page creation defaults to `draft` status; use `--status publish` to publish immediately
