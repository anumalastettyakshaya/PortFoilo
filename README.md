# Akshaya Anumalasetty — Portfolio

A personal portfolio built with plain HTML, CSS and JavaScript. No frameworks, no build step.

## Features

- Halftone portrait made of dots that react to your cursor
- Animated hero name, typing roles and scroll progress bar
- Scroll-linked About text, count-up stats and a drawing education timeline
- Expandable project rows with one open at a time
- Two-way scrolling tech stack marquee
- Responsive layout, keyboard focus styles and reduced-motion support

## Project structure

```
Portfolio/
├── index.html          Page content
├── styles.css          Design and animations
├── script.js           Interactions and the halftone portrait
├── profile.jpg         Original photo (fallback if JavaScript is off)
└── Akshaya_Resume.docx Resume for the download button
```

## Run locally

Open `index.html` in a browser. Keep all files in the same folder.

## Deploy with GitHub Pages

1. Push the files to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.
4. Your site goes live at `https://<username>.github.io/<repository>/`.

## Customize

- **Projects:** edit the `<li class="row">` blocks in `index.html`.
- **Colors:** change the variables at the top of `styles.css`.
- **Photo:** the halftone data is stored in `script.js` (`DATA`). To use a new photo, replace `profile.jpg` and regenerate that data.

## Contact

anumalastetty.akshaya@gmail.com · [GitHub](https://github.com/anumalastettyakshaya) · [LinkedIn](https://www.linkedin.com/in/anumalasetty-akshaya-561028374/) · [LeetCode](https://leetcode.com/u/A_Akshaya/) · [CodeChef](https://www.codechef.com/users/bask_bees_82)
