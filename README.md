# Faizan Ahmad — Portfolio website

Static site: plain HTML, CSS and JavaScript. No build step, no paid assets.

## Replace the hero portrait
1. Export your photo as WebP (or JPG), portrait 4:5 ratio, about 1200 x 1500 px, under ~250 KB.
2. Save it as `assets/portrait.webp` (same name). The placeholder disappears automatically.
   (If you use a JPG, also change `assets/portrait.webp` to `assets/portrait.jpg` in index.html.)
3. Best look: dark or plain background, face in the upper third, soft side light.

## Add a project
In index.html, copy one `<a class="card ...">` block inside the Work section, change the
link, screenshots (`assets/...`), title, text and tags. Delete the "Your project could be next"
slot when you have 3+ real projects.

## Deploy free on Cloudflare Pages
Upload this whole folder (index.html + assets/) to a GitHub repo, then in Cloudflare Pages:
Create project → Connect to Git → pick the repo → Framework preset: None → Build command: empty
→ Output directory: `/` → Deploy.

Fonts: Doto and Inter Tight (SIL Open Font License), self-hosted in assets/fonts.
