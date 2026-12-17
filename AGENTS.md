# Publishing niavicta.com

GitHub Pages serves the root of main at https://niavicta.com. Work from current main on a branch and open a pull request. A merge publishes immediately. Keep CNAME in place. Never publish a private draft, vault export, preview file, local cache or node_modules.

## Publish an article

1. Confirm final publication approval after editing and SEO/GEO review. An idea, an inbox candidate or a scheduled draft alone does not authorise publishing. The approved Markdown draft in the private vault is the authority for the words.
2. Set website-path (a lowercase slug ending in .html), canonical-url and publish-date in its frontmatter. Add or update the matching public entry in _site-src/articles.json in newest-first order. Use only the approved slug, title, lead, kind (Founder Insights, Founder Diaries or As We Grow), date (5 December 2026 format), author, public body and optional bank image path. For revisions set updated to the ISO modification date. Include only public prose, never the source notes. Use p, h2, em, strong, ul, ol, li and plain links. No embedded scripts, custom styles or copied page layouts.
3. On the Windows publishing machine with Node 22 or newer and Python 3, run the following from the repository root. The lockfile uses the Windows x64 esbuild binary. The vault is only needed for the local preflight.

```powershell
npm ci --prefix _site-src --no-audit --no-fund
npm run preflight --prefix _site-src
python -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080/ and check the article, its index links, desktop and phone layouts, the animation, booking and downloads. The generator updates the homepage, Resources, Follow the Journey, article pages, metadata, structured data, sitemap and llms.txt. It produces static HTML at real URLs. Verify the article's source draft is counted by check-post-sync.py, which scans content/blog and posted recursively. Resolve differences against the approved draft. The checker never moves drafts. File a draft under posted and mark it published only after verifying the live URL.

4. Commit both source and generated output. In the pull request check the diff, the vault comparison, image report and the clean rebuild using npm test --prefix _site-src. Merge only the reviewed revision. Verify the deployment status and the affected URLs on the custom domain. To roll back, revert the release commit on a branch and review the resulting pull request. Never reset shared history.

## Shared design

Edit _site-src/site.jsx and _site-src/style.css. The shared header is navy. The footer has the full-colour pyramid and both lines of the tagline in DM Sans 700. Only “by design” is teal, with the full stop navy. Use #4ABCAC via var(--teal) for accents and hover. Keep the white background, navy type, thin rules, square corners and restrained motion. Keep the six labels, pause control, reduced motion and final nianav OS artwork. The teal orbit dot is the only dot above the i. Use the corrected vectors in brand/. Calendar controls live in _site-src/appointments.html and calendar.css. Preserve the two existing Microsoft Bookings links, quiz and workbook.

Use a shared component for each new page, register its route and add canonical metadata, sitemap and llms.txt entries. Core pages keep their existing metadata up to the SEO end marker. Edit article metadata in the data file. For existing specialist pages listed in detail-pages.json, edit their main content in place and use secondary.css for shared adjustments. Do not copy the old navigation, footer, inline styling or start a new standalone HTML page. The build owns the shared shell and rejects unregistered pages. Use npm test for public checks without private data. Never copy the vault into CI.

## Image policy

Read dirs/img/README.md and dirs/img/image-bank.json first. Match subject, orientation and use. Run python check-image-usage.py before selection and after editing. Prefer unused images and keep a photo to two pages unless there is a specific reason. Founder portraits are exempt. Use the catalogue alt text. If nothing fits, specify the missing asset. Add new assets through build-image-bank.py and complete their catalogue fields. Preserve author credit and keep inline media within the reading column.

Use plain active English, short paragraphs and the Niavicta house voice. Preserve approved wording.
