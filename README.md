# 3D Artist Portfolio

Static portfolio site (HTML/CSS/JS, no build step) ready for free hosting on GitHub Pages.

## Structure

```
index.html          Home: hero slideshow, software marquee, project grid, about, contact
project.html        Project detail page (project.html?id=<project-id>)
data/projects.js    ← ALL CONTENT LIVES HERE (bio, socials, projects)
css/style.css       Styles (colors at the top under :root)
js/main.js          Behaviour (animations, filters, lightbox…)
assets/images/      Put your renders here, one folder per project
```

## Adding your work

1. Create a folder per project, e.g. `assets/images/riverside-residence/`.
2. Export renders as **JPG or WebP, ~2400px on the long side, < 600 KB each** (fast loading matters).
3. Edit `data/projects.js`:
   - Update `window.SITE` (name, email, socials, bio, portrait, stats).
   - For each project, replace `images: [ph(...)]` with your paths:
     ```js
     images: [
       "assets/images/riverside-residence/01.jpg",
       "assets/images/riverside-residence/02.jpg",
     ],
     ```
   - The first image is the cover. Set `featured: true` to show the project in the hero slideshow and as a large tile in the grid.
4. Once you no longer use placeholders, you can delete the `ph` helper.

## Preview locally

Just open `index.html` in the browser, or run a tiny server:

```bash
npx serve .        # or: python -m http.server 8000
```

## Free hosting on GitHub Pages

1. Create a GitHub account and a **public** repository named `<your-username>.github.io`.
2. Push this folder to it:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-username>.github.io.git
   git push -u origin main
   ```
3. In the repo: **Settings → Pages → Source: Deploy from a branch → main / (root)**.
4. After ~1 minute your site is live at `https://<your-username>.github.io`.

Alternatives that are also free: Netlify or Vercel (drag & drop the folder / connect the repo), Cloudflare Pages.
