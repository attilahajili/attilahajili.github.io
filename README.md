# Atilla Hajili | Personal Website

This project is Atilla Hajili's personal website for SITE 1101. It introduces Atilla, shares his background and project work, and includes ADA Tower, a small cyberpunk exploration game built around the facts in his portfolio.

## Purpose

The website introduces Atilla, shares his interests and projects, and links to his GitHub profile. ADA Tower is an optional way to explore the same personal information; the About page keeps its written story available without playing.

## Pages

- Home — introductory profile section with a profile photo, personal summary, and calls to view the work or learn more.
- About — ADA Tower at the top, followed by background, qualifications, and interests.
- Projects — project showcase with Project 1: Logic Gates, Project 2: Hour of Code, and Project 3: Robotics.
- Contact — GitHub call-to-action page.
- `game.html` — redirects visitors to ADA Tower on the About page.

### ADA Tower controls

- Start the game before keyboard input is accepted.
- A/D or the arrow keys move; W, Up, or Space jumps.
- E or Enter interacts with doors, room terminals, project displays, and the elevator.
- Escape leaves a room or closes the current detail panel.
- Touch controls appear on smaller and touch-enabled screens.
- Visited-room progress is saved in `localStorage`; the current room and position are saved in `sessionStorage`.

## Folder structure

- `index.html` — Home page
- `about.html` — About page
- `projects.html` — Projects page
- `contact.html` — Contact page
- `game.html` — redirect to `about.html#game`
- `css/` — shared styling files
  - `base.css` — color variables, resets, and base typography
  - `layout.css` — page grids and layout helpers
  - `components.css` — navigation, buttons, cards, footer, and other repeated UI pieces
  - `animations.css` — reveal effects, hover motion, and entrance animations
  - `page.css` — page-specific styles
- `js/` — small JavaScript helpers for navigation and motion
  - `nav.js`
  - `animations.js`
- `images/` — project and profile images
- `game/` — ADA Tower styles and game modules
  - `tower.css` — game layout, neon presentation, and responsive controls
  - `js/ada-tower.js` — Canvas scenes, movement, room interactions, and progress
  - `js/draw-explorer.js` — procedural blonde character renderer

## Technologies used

- HTML for page structure
- CSS for layout, responsive design, and animation styling
- JavaScript for mobile navigation, count-up and timeline animations, scroll reveals, and card motion
- JavaScript ES modules and Canvas 2D for ADA Tower's movement, procedural scenes, and character
- `localStorage` and `sessionStorage` for room progress and return position
- Git and GitHub for version control and repository management
- GitHub Pages for deployment target

## Deployment

This site is designed to be hosted on GitHub Pages from the repository root and uses relative paths for its local resources. The ADA Tower changes are currently on the local `ada-quest` branch and will not appear on the live site until they are approved, merged, and pushed.

## Still to do

- [ ] Test ADA Tower manually with Live Server, including room changes, project links and Back, saved progress, mobile controls, and reduced motion.
- [ ] Merge the `ada-quest` branch into `main` only after approval.
- [ ] Push the approved changes and verify the live GitHub Pages site.
- [ ] Confirm GitHub Pages is enabled for the repository.

