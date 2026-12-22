# Al Fahad

## live.alfahadauto.com

Read-only, real-time page for the owners of Al Fahad Auto.

- `live/page.html` is the page.
- `live/worker.js` is the Cloudflare Worker (`alfahad-live`). On deploy, the page is built into it in place of `__PAGE__`, and `__VERSION__` becomes the commit, so open pages reload themselves.
- Data, sign-in, chats and files come from n8n (`live-af-*` webhooks), which read Supabase.

Push to `main` and it goes live by itself within 5 minutes: n8n ("Live AF · deploy") checks this repo, and deploys any new commit to Cloudflare.

© 2027, Al Fahad Auto
