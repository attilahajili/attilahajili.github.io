# Atilla Hajili - Personal Website

This is Atilla Hajili's personal website for **SITE 1101: Principles of Information Systems, Project 04**. It introduces Atilla, presents his studies and interests, showcases his projects, and provides links to his GitHub profile.

## Live site

https://attilahajili.github.io

## Repository

https://github.com/attilahajili/attilahajili.github.io

## Pages

- **Home** - Personal introduction, profile photo, quick facts, interests, featured project, and links to the rest of the site.
- **About** - Atilla's background, qualifications, interests, and the ADA Tower interactive game.
- **Projects** - Project 1: Logic Gates, Project 2: Hour of Code, and Project 3: Robotics.
- **Contact** - A short contact page linking visitors to Atilla's GitHub profile.
- **game.html** - Redirects visitors to the ADA Tower section on the About page.

## Projects showcased

- [Project 1: Logic Gates](https://youtu.be/3O9nRnOHBXc)
- [Project 2: Hour of Code](https://youtu.be/XTUiPmBfP1M)
- [Project 3: Robotics](https://youtu.be/S5ziIh-250M)

## Interactive game

**ADA Tower** is a 2D cyberpunk exploration game embedded at the top of `about.html`. It has a neon building lobby, an elevator, and separate rooms for Atilla's personal story, education, certificates and Code Fest, projects, clubs, and interests.

The player uses A/D or the arrow keys to move, W/Up/Space to jump, and E/Enter to enter doors or interact with terminals and project displays. Escape leaves a room or closes a detail panel. Large touch controls appear on smaller screens. Visited rooms are saved in `localStorage`, while the current room and position are saved in `sessionStorage`.

## Features

- Responsive layout for phones, tablets, and laptops
- Dark slate palette with cyan and magenta accents
- Scroll reveals, card motion, count-up effects, and transition animation
- Navigation bar and footer across the main pages
- Links to the GitHub repository and GitHub profile
- Procedural Canvas graphics and ES module JavaScript for ADA Tower

## Folder structure

```text
index.html       - Home page
about.html       - About page and embedded ADA Tower game
projects.html    - Projects page
contact.html     - Contact page
game.html        - Redirect to about.html#game
css/             - Shared base, layout, component, animation, and page styles
js/              - Shared navigation and animation JavaScript
images/          - Profile and project images
game/            - ADA Tower styles and JavaScript modules
  tower.css
  js/ada-tower.js
  js/draw-explorer.js
```

## Technologies

- HTML
- CSS
- JavaScript
- Git
- GitHub
- GitHub Pages

## How to run locally

1. Clone the repository:

   ```text
   git clone https://github.com/attilahajili/attilahajili.github.io.git
   ```

2. Open the project folder in VS Code.
3. Install the **Live Server** extension, then open `index.html` and choose **Open with Live Server**.

Do not open `about.html` or `game.html` by double-clicking them under `file://`. ADA Tower uses JavaScript ES modules, so it needs Live Server or GitHub Pages.

## Deployment

The site is deployed with GitHub Pages from the `main` branch. Pushes to `main` update the repository and GitHub Pages deployment.

## Development process

The website was built step by step with an AI coding agent in VS Code, with Git commits used to record the implementation progress.

## Author

Atilla Hajili
