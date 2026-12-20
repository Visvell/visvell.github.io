# VISVELL website: how to put it live

The site is ready to publish. Nothing has been published, bought or signed up for yet.
These steps need you (your accounts, your sign-in). About 20 minutes the first time.

## 1. Put it on GitHub Pages (free)

1. Make a free GitHub account at https://github.com/signup (skip if you have one).
   Pick the username you want in the address: the site will live at `https://<username>.github.io`.
2. Install **GitHub Desktop** (https://desktop.github.com) and sign in with that account.
3. Open the file `.env` in this folder and change the one line to your address, for example
   `VITE_SITE_URL=https://visvell.github.io` (no slash at the end).
4. In GitHub Desktop: **File → Add local repository →** choose this `visvell-3d` folder →
   "create a repository" → name it exactly **`<username>.github.io`** → **Publish repository** (untick "Keep this code private").
5. On github.com open that repository → **Settings → Pages → Source: GitHub Actions**.
6. Wait 2 minutes, then open `https://<username>.github.io`. Every later change you push goes live by itself.

## 2. Get found on Google and Bing

1. Google Search Console: https://search.google.com/search-console → **Add property → URL prefix** → your address.
   Choose **HTML tag** verification, copy the `content="..."` code, and paste it in `index.html` as
   `<meta name="google-site-verification" content="PASTE_HERE" />` right under the `<title>` line. Push, then click Verify.
2. In Search Console → **Sitemaps** → add `sitemap.xml`.
3. Bing Webmaster Tools: https://www.bing.com/webmasters → **Import from Google Search Console** (one click; this also covers
   ChatGPT search and Copilot, which use Bing).
4. Optional but strong for local search: a free **Google Business Profile** for VISVELL.

## 3. Before you share the link

- Real contact details: change `email` and `phone` in `src/data/site.js` (they are placeholders now). Add WhatsApp and Instagram there too.
- Briefs arrive by email: the form opens the visitor's email app with the brief filled in. For briefs to arrive without that,
  make a free form at https://formspree.io and paste its address into `formEndpoint` in `src/data/site.js`.

## 4. Later: your own domain (e.g. visvell.com)

1. Buy the domain (GoDaddy, Namecheap, Cloudflare...).
2. Change the `.env` line to `VITE_SITE_URL=https://visvell.com` and push. The build adds the CNAME file by itself.
3. In the repository → **Settings → Pages → Custom domain** → type the domain, and add the DNS records GitHub shows you at your domain seller.
4. In Search Console add the new domain as a property and submit the sitemap again.

## Running it on this laptop

```
npm install
npm run dev      # live preview at http://localhost:5173
npm run build    # production files in dist/ (with sitemap, robots, llms.txt, per-page SEO files)
```
