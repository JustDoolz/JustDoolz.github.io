# Ahmed Dekinesh — portfolio

Single-page portfolio site. Plain HTML, CSS and JavaScript — no build step, no dependencies
to install. Open `index.html` in a browser to view it locally.

```
index.html
assets/styles.css
assets/main.js
assets/Ahmed-Dekinesh-CV.pdf
```

## Publish on GitHub Pages (root site: https://justdoolz.github.io)

1. Go to https://github.com/new
2. Repository name: **`JustDoolz.github.io`** (must match your username exactly, capitalisation included)
3. Set it to **Public**, do not add a README, click **Create repository**
4. On the empty repo page click **uploading an existing file**
5. Drag in `index.html` and the whole `assets` folder (drag the folder itself, not just the files inside it)
6. Click **Commit changes**
7. Open **Settings → Pages**, and under *Build and deployment* set Source to **Deploy from a branch**,
   Branch **main**, folder **/ (root)**, then **Save**
8. Wait about a minute, then open https://justdoolz.github.io

If you would rather use a project repo (`portfolio` instead of the root site), create the repo as
public, upload the same files, and pick branch `main` / root in Settings → Pages. The site then
serves at https://justdoolz.github.io/portfolio/.

### Command line instead of the web UI

```bash
git init
git add .
git commit -m "Portfolio site"
git branch -M main
git remote add origin https://github.com/JustDoolz/JustDoolz.github.io.git
git push -u origin main
```

Then enable Pages in Settings → Pages as in step 7.

## Editing

- All text lives in `index.html`. Sections are marked with comments (`<!-- ABOUT -->`, `<!-- EXPERIENCE -->`, …).
- Colours, spacing and type are CSS custom properties at the top of `assets/styles.css`.
- The theme follows the visitor's system setting and remembers a manual light/dark choice.
- `assets/Ahmed-Dekinesh-CV.pdf` is the file the "Download CV" links serve. Replace it to update.
