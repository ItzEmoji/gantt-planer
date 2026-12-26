# Publish the application on Cloudflare

Cloudflare Workers can host the application for free. This is optional: you can
develop, test and use the application without a Cloudflare account.

**The published site is public.** Anyone who knows the address can open the
application. Your project data is not published. It stays in the browser of each
user and is never sent to Cloudflare.

## Words used on this page

- **Deploy:** copy the finished application to a server, so that others can open it.
- **Wrangler:** the command line tool of Cloudflare. `bun install` installs it.
- **Dry run:** a rehearsal that checks everything but changes nothing.

## Before the first deployment

1. Create a free account at <https://dash.cloudflare.com/sign-up>.
2. Install the packages:

   ```bash
   bun install
   ```

3. Sign in. A browser window opens and asks for your permission:

   ```bash
   bunx wrangler login
   ```

Wrangler stores the sign-in on your computer, outside the project folder. Never
write an account ID or a token into a file of this repository.

## Try it on your own computer

```bash
bun run preview:cloudflare
```

This serves the finished application the way Cloudflare does. Open
<http://localhost:8787>. Press `x` or `Ctrl` + `C` to stop it.

To check only the configuration:

```bash
bun run build
bunx wrangler deploy --dry-run
```

## Deploy

```bash
bun run deploy
```

The script runs all checks, builds the application and uploads it. If a check
fails, nothing is uploaded. On the first deployment, Wrangler may ask you to choose
a subdomain. That is the part of the address that belongs to your account.

At the end, Wrangler prints the public address:

```text
https://iperka-schedule-planner.<your-subdomain>.workers.dev
```

Open it in a private browser window to see what other people see.

## Update

Get the latest version and deploy again. The address stays the same.

```bash
git switch main
git pull
bun install
bun run deploy
```

## Go back to an earlier version

Show the last deployments, then return to the previous one:

```bash
bunx wrangler deployments list
bunx wrangler rollback
```

## Remove the application from the internet

```bash
bunx wrangler delete
```

Users keep the copy that is saved in their own browser, but they can no longer open
the page to reach it. Ask them to save a project file first.

## Use another web server

The folder `dist/` contains ordinary files. Copy its contents to any web server or
into any folder of one. Opening `index.html` by double-clicking does not work,
because browsers block scripts of this kind for local files.
