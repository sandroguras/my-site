# create-svelte

Everything you need to build a Svelte project, powered by [`create-svelte`](https://github.com/sveltejs/kit/tree/master/packages/create-svelte).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```bash
# create a new project in the current directory
npm create svelte@latest

# create a new project in my-app
npm create svelte@latest my-app
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```bash
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```bash
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://kit.svelte.dev/docs/adapters) for your target environment.

## Contact form verification

Create a Cloudflare Turnstile widget for sandroguras.dev. Set `PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` in Vercel before building and redeploy after changing them. Only the site key is public.

Local development uses Cloudflare's test keys if the public key is unset. Production keeps hCaptcha until the public Turnstile key is configured. Set both Turnstile keys together.

## Telegram delivery

Create a dedicated bot with [BotFather](https://t.me/BotFather) and press Start in your private chat with the new bot. Set these server-only variables in Vercel Production and redeploy.

- `TELEGRAM_BOT_TOKEN` holds the bot token. Mark it sensitive.
- `TELEGRAM_CHAT_ID` holds your private chat's numeric ID.

To find your chat ID with a new bot, put the token in your ignored local `.env`, message the bot, then run this locally. It prints only private chat IDs. Verify the recipient before configuring delivery.

```sh
node --env-file=.env --input-type=module -e 'try { const data = await (await fetch("https://api.telegram.org/bot"+process.env.TELEGRAM_BOT_TOKEN+"/getUpdates")).json(); if (!data.ok) throw Error(); console.log([...new Set(data.result.map(u=>u.message?.chat).filter(c=>c?.type==="private").map(c=>c.id))]); } catch { console.error("Could not read Telegram updates"); }'
```

The endpoint forwards the visitor's name, email and message after verification. Local development with both Telegram variables configured sends real messages.
