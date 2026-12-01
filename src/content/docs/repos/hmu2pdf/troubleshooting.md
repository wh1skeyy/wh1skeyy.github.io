---
title: "Troubleshooting"
description: "Issues evident from the code and README."
editUrl: "https://github.com/wh1skeyy/hmu2pdf/edit/main/docs/troubleshooting.md"
sidebar: {"label":"Troubleshooting","order":14}
head: [{"tag":"meta","attrs":{"name":"repo","content":"hmu2pdf"}},{"tag":"meta","attrs":{"name":"group","content":"Tools & automation"}}]
prev: false
next: false
---

<p class="sr-only">Repository: hmu2pdf. Group: Tools &amp; automation.</p>

## "Cannot find a page number in URL"

The URL must contain a page number before `.jpg` (for example `000001.jpg`). Provide the URL of a page image, not the book landing page.

## "Domain is not allowed" from Worker

The worker only proxies `thuvien.hmu.edu.vn` and `hmu.edu.vn`. Other hosts are rejected.

## No pages downloaded

Possible causes:
- Invalid or unreachable page URL.
- Network connectivity to thuvien.hmu.edu.vn.
- TLS verification is disabled (`SSL_VERIFY = False`) because the HMU server uses a locally-issued certificate.

## PDF blank or missing pages

- Check browser console for image decode errors in web app mode.
- Large books (500+ pages) may exhaust browser RAM; lower concurrency to 5 threads.

## Contact form submission fails

The local `cloudflare/worker.js` accepts `GET` and `HEAD` only and has no `POST /contact` endpoint. The web app posts to `https://a.63dd3c8d9c26f7c5.workers.dev/contact`; that endpoint must be deployed separately in the Cloudflare dashboard with a `CONTACT_KV` binding.

## Cloudflare Pages shows old content or 404

Confirm the latest commit deployed in the Cloudflare Workers & Pages dashboard. If you changed the output directory, make sure it points to the folder containing the web app (`docs/index.html` in this repo). Clear browser cache after a redeploy.