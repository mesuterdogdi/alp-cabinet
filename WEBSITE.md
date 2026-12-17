# ALP Cabinet deployment

## Cloudflare Worker (current hosting)

Worker name: `alp-cabinet`. Production branch: `main`.

- Build command: none
- Deploy command: `npx wrangler deploy`
- Root directory: `/`

`wrangler.jsonc` deploys the static website from the repository root. `.assetsignore` includes only the public HTML, styles, script, images, and Cloudflare header/redirect files. No backend entry point or build step is required.

Routes: `/`, `/services`, `/gallery`, `/gallery/*`, `/process`, `/about`, `/contact`. Each route has its own HTML document. HTML handling serves `.html` files at extensionless URLs; unknown routes use `404.html`. `/approach` redirects to `/process`. Old section links redirect through script.js.

## Updating

Push changes to `main`. In Cloudflare, check the Worker's build history for the new commit and deployment. If a build fails, open the build details and inspect its log. A successful GitHub commit alone does not confirm a successful Cloudflare deployment.

When `styles.css` or `script.js` changes, update the `?v=` value on every page. New public files must also be allowed in `.assetsignore`.

## Estimate form

The form in `contact.html` sends through Web3Forms. Create an access key at https://web3forms.com using info@alpcabinet.com, then replace `YOUR_ACCESS_KEY_HERE` in `contact.html`. The key is designed to be public. Until it is replaced, the form opens an email draft with the visitor's answers.

## Photos

Each `gallery-*` photo has `-320.webp` and `-800.webp` copies for small screens. A new photo needs both copies, plus entries in `index.html`, `gallery.html`, and its category page.

## Content

The business installs customer-supplied cabinets or provides cabinets as part of the installation project, serving metro Atlanta.
