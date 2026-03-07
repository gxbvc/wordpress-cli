# wordpress-cli

CLI tool for managing WordPress sites via the REST API. Supports posts, pages, media uploads, categories, tags, plugins, settings, users, comments, menus, and search.

## Prerequisites

- Node.js 18+
- A self-hosted WordPress site (5.6+) with REST API enabled
- An Application Password for authentication

## Setup

```bash
npm install && npm run build && npm link
cp .env.example .env
# Fill in your WordPress credentials
```

### Generating an Application Password

1. Log into your WordPress admin panel
2. Go to **Users → Profile**
3. Scroll to **Application Passwords**
4. Enter a name (e.g., `wordpress-cli`) and click **Add New Application Password**
5. Copy the generated password into your `.env` file

## Configuration

Create a `.env` file with:

```env
WORDPRESS_API_URL=https://yoursite.com
WORDPRESS_APP_USER=YourUsername
WORDPRESS_APP_PASSWORD=xxxx xxxx xxxx xxxx xxxx xxxx
```

## Usage

See `AGENTS.md` for full command reference with examples.

```bash
wordpress-cli posts list
wordpress-cli pages list
wordpress-cli plugins list
wordpress-cli settings get
wordpress-cli search "query"
```

## Architecture

- Uses the WordPress REST API v2 (`/wp-json/wp/v2/`)
- Authentication via Application Passwords (Basic Auth over HTTPS)
- All output is JSON with `{ok: true, data: ...}` envelope
- Built with TypeScript + Commander
