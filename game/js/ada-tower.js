import { drawAdaTowerPlayer } from "./draw-explorer.js";

const canvas = document.querySelector("#tower-canvas");
const context = canvas.getContext("2d");
const startButton = document.querySelector("#start-button");
const statusText = document.querySelector("#tower-status");
const roomTitle = document.querySelector("#tower-room-title");
const storyText = document.querySelector("#tower-story");
const achievementText = document.querySelector("#tower-achievement");
const actionList = document.querySelector("#tower-actions");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const WIDTH = 960;
const HEIGHT = 540;
const GRAVITY = 0.58;
const JUMP_SPEED = -12.8;
const FLOOR_HEIGHTS = [480, 364, 248];
const FLOOR_PLATFORMS = [
  { x: 0, y: FLOOR_HEIGHTS[0], width: WIDTH, height: 60 },
  { x: 48, y: FLOOR_HEIGHTS[1], width: 370, height: 14 },
  { x: 542, y: FLOOR_HEIGHTS[1], width: 370, height: 14 },
  { x: 48, y: FLOOR_HEIGHTS[2], width: 370, height: 14 },
  { x: 542, y: FLOOR_HEIGHTS[2], width: 370, height: 14 }
];
const doors = [
  { id: "lobby", label: "LOBBY", x: 74, floor: 0 },
  { id: "education", label: "EDUCATION", x: 199, floor: 1 },
  { id: "skills", label: "SKILLS LAB", x: 326, floor: 2 },
  { id: "projects", label: "PROJECTS", x: 602, floor: 2 },
  { id: "clubs", label: "CLUBS", x: 729, floor: 1 },
  { id: "interests", label: "INTERESTS", x: 854, floor: 0 }
];
const projects = [
  {
    title: "Project 1: Logic Gates",
    image: "images/project1-lab.jpg",
    alt: "Logic gates project in a lab",
    video: "https://youtu.be/3O9nRnOHBXc"
  },
  {
    title: "Project 2: Hour of Code",
    image: "images/project2-hour-of-code.jpg",
    alt: "Hour of Code project",
    video: "https://youtu.be/XTUiPmBfP1M"
  },
  {
    title: "Project 3: Robotics",
    image: "images/project3-robotics.jpg",
    alt: "Robotics project",
    video: "https://youtu.be/S5ziIh-250M"
  }
];
const projectImages = projects.map((project) => {
  const image = new Image();
  image.src = project.image;
  image.addEventListener("load", draw);
  return image;
});
const elevator = {
  x: 452,
  width: 56,
  y: FLOOR_HEIGHTS[0] - 58,
  floor: 0,
  targetFloor: 0,
  moving: false
};

const player = {
  x: 95,
  y: FLOOR_HEIGHTS[0] - 112,
  width: 40,
  height: 112,
  vx: 0,
  vy: 0,
  direction: 1,
  grounded: false,
  ridingElevator: false,
  state: "idle"
};

const input = { left: false, right: false, jump: false };
const SESSION_KEY = "ada-tower-session-v1";
let active = false;
let lastFrame = 0;
let animationFrame = 0;
let elapsed = 0;
let currentRoom = "hub";
let hubReturn = null;
let statusMessageUntil = 0;

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.width * (HEIGHT / WIDTH) * ratio);
  context.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  draw();
}

function drawCity() {
  const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#080a12");
  sky.addColorStop(0.65, "#101320");
  sky.addColorStop(1, "#0a0b0d");
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = "#141827";
  for (let index = 0; index < 17; index += 1) {
    const x = index * 64 - 18;
    const buildingHeight = 95 + ((index * 47) % 115);
    context.fillRect(x, 245 - buildingHeight, 48, buildingHeight);
    context.fillStyle = index % 2 ? "rgba(34, 211, 238, 0.42)" : "rgba(232, 121, 249, 0.4)";
    for (let row = 0; row < Math.floor(buildingHeight / 24); row += 1) {
      context.fillRect(x + 9, 260 - buildingHeight + row * 24, 4, 8);
      context.fillRect(x + 29, 260 - buildingHeight + row * 24, 4, 8);
    }
    context.fillStyle = "#141827";
  }

  context.fillStyle = "rgba(34, 211, 238, 0.09)";
  context.fillRect(0, 232, WIDTH, 3);
}

function drawFloor() {
  const wall = context.createLinearGradient(0, 205, 0, 480);
  wall.addColorStop(0, "#151724");
  wall.addColorStop(1, "#20202b");
  context.fillStyle = wall;
  context.fillRect(0, 205, WIDTH, 275);

  context.fillStyle = "#11131b";
  for (let x = 0; x < WIDTH; x += 96) {
    context.fillRect(x, 205, 2, 275);
  }

  context.fillStyle = "rgba(34, 211, 238, 0.25)";
  context.fillRect(0, 214, WIDTH, 2);
  context.fillStyle = "rgba(232, 121, 249, 0.2)";
  context.fillRect(0, 470, WIDTH, 3);

  FLOOR_PLATFORMS.slice(1).forEach((platform) => {
    context.fillStyle = "#282b38";
    context.fillRect(platform.x, platform.y, platform.width, platform.height);
    context.fillStyle = "rgba(34, 211, 238, 0.6)";
    context.fillRect(platform.x, platform.y, platform.width, 2);
  });

  const ground = context.createLinearGradient(0, 480, 0, HEIGHT);
  ground.addColorStop(0, "#242632");
  ground.addColorStop(1, "#12141b");
  context.fillStyle = ground;
  context.fillRect(0, 480, WIDTH, 60);
  context.strokeStyle = "rgba(34, 211, 238, 0.12)";
  context.lineWidth = 1;
  for (let x = 0; x < WIDTH; x += 80) {
    context.beginPath();
    context.moveTo(x, 496);
    context.lineTo(x + 34, HEIGHT);
    context.stroke();
  }
}

function drawElevator() {
  const y = elevator.y;
  context.fillStyle = "#202533";
  context.fillRect(elevator.x, y, elevator.width, 56);
  context.strokeStyle = "rgba(232, 121, 249, 0.8)";
  context.lineWidth = 2;
  context.strokeRect(elevator.x, y, elevator.width, 56);
  context.fillStyle = "rgba(34, 211, 238, 0.75)";
  context.fillRect(elevator.x + 8, y + 7, elevator.width - 16, 3);
  context.fillStyle = "#c5d0dc";
  context.font = "700 9px Inter, sans-serif";
  context.textAlign = "center";
  context.fillText("LIFT", elevator.x + elevator.width / 2, y + 34);
}

function drawDoors() {
  doors.forEach((door) => {
    const floorY = FLOOR_HEIGHTS[door.floor];
    const isNear = Math.abs(player.x + player.width / 2 - (door.x + 31)) < 70
      && Math.abs(player.y + player.height - floorY) < 30;
    const isOpen = door.id === "projects";
    context.fillStyle = "#11151f";
    context.fillRect(door.x, floorY - 74, 62, 74);
    context.strokeStyle = isNear && isOpen ? "#22d3ee" : isOpen ? "#e879f9" : "#51465a";
    context.lineWidth = 2;
    context.strokeRect(door.x, floorY - 74, 62, 74);
    context.fillStyle = "rgba(232, 121, 249, 0.08)";
    context.fillRect(door.x + 6, floorY - 68, 50, 62);
    context.fillStyle = "#e7dff0";
    context.font = "700 7px Inter, sans-serif";
    context.textAlign = "center";
    context.fillText(door.label, door.x + 31, floorY - 12);
    context.fillStyle = isOpen ? "#22d3ee" : "#786d7d";
    context.beginPath();
    context.arc(door.x + 51, floorY - 39, 3, 0, Math.PI * 2);
    context.fill();
    if (isNear) {
      context.font = "700 11px Inter, sans-serif";
      context.fillStyle = "#f4efff";
      context.fillText(isOpen ? "E  ENTER" : "SEALED", door.x + 31, floorY - 86);
    }
  });
}

function drawProjectRoom() {
  const roomBackground = context.createLinearGradient(0, 0, 0, HEIGHT);
  roomBackground.addColorStop(0, "#111321");
  roomBackground.addColorStop(0.7, "#171421");
  roomBackground.addColorStop(1, "#0b0d13");
  context.fillStyle = roomBackground;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = "rgba(34, 211, 238, 0.18)";
  context.fillRect(0, 214, WIDTH, 2);
  context.fillStyle = "rgba(232, 121, 249, 0.18)";
  context.fillRect(0, 472, WIDTH, 3);

  for (let x = 25; x < WIDTH; x += 95) {
    context.fillStyle = "rgba(34, 211, 238, 0.025)";
    context.fillRect(x, 45, 2, 410);
  }

  context.fillStyle = "#20222e";
  context.fillRect(0, 480, WIDTH, 60);
  context.strokeStyle = "rgba(34, 211, 238, 0.1)";
  for (let x = 0; x < WIDTH; x += 80) {
    context.beginPath();
    context.moveTo(x, 495);
    context.lineTo(x + 35, HEIGHT);
    context.stroke();
  }

  projects.forEach((project, index) => {
    const x = 50 + index * 235;
    const y = 282;
    const image = projectImages[index];
    context.fillStyle = "#202435";
    context.fillRect(x, y, 198, 154);
    context.fillStyle = "#080c14";
    context.fillRect(x + 7, y + 7, 184, 100);
    context.save();
    context.shadowBlur = 14;
    context.shadowColor = index === 1 ? "#e879f9" : "#22d3ee";
    context.strokeStyle = index === 1 ? "#e879f9" : "#22d3ee";
    context.lineWidth = 2;
    context.strokeRect(x + 5, y + 5, 188, 104);
    context.restore();
    if (image.complete && image.naturalWidth > 0) {
      context.drawImage(image, x + 10, y + 10, 178, 94);
    } else {
      context.fillStyle = "#18202c";
      context.fillRect(x + 10, y + 10, 178, 94);
      context.fillStyle = "#b8c2d2";
      context.font = "12px Inter, sans-serif";
      context.textAlign = "center";
      context.fillText("Loading project image", x + 99, y + 61);
    }
    context.fillStyle = "#dce7f1";
    context.font = "700 11px Inter, sans-serif";
    context.textAlign = "center";
    context.fillText(project.title, x + 99, y + 125);
    context.fillStyle = "#22d3ee";
    context.font = "700 8px Inter, sans-serif";
    context.fillText("WATCH THE VIDEO", x + 99, y + 141);
    context.fillStyle = "#313644";
    context.fillRect(x + 88, y + 154, 22, 27);
    context.fillRect(x + 59, y + 181, 80, 8);

    const nearScreen = Math.abs(player.x + player.width / 2 - (x + 99)) < 90
      && Math.abs(player.y + player.height - FLOOR_HEIGHTS[0]) < 30;
    if (nearScreen) {
      context.fillStyle = "#fff";
      context.font = "700 11px Inter, sans-serif";
      context.fillText("E  VIEW", x + 99, y - 10);
    }
  });

  const portalX = 790;
  const portalY = 314;
  const portalNear = Math.abs(player.x + player.width / 2 - (portalX + 70)) < 98
    && Math.abs(player.y + player.height - FLOOR_HEIGHTS[0]) < 30;
  context.save();
  context.shadowBlur = reducedMotion ? 0 : 24;
  context.shadowColor = "#e879f9";
  context.strokeStyle = "#e879f9";
  context.lineWidth = 5;
  context.beginPath();
  context.ellipse(portalX + 70, portalY + 68, 61, 93, 0, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = "rgba(232, 121, 249, 0.12)";
  context.fill();
  context.restore();
  context.fillStyle = "#f5e8ff";
  context.font = "800 10px Inter, sans-serif";
  context.textAlign = "center";
  context.fillText("EXPLORE MY", portalX + 70, 430);
  context.fillText("PROJECTS", portalX + 70, 444);
  if (portalNear) {
    context.fillStyle = "#fff";
    context.fillText("E  OPEN PORTAL", portalX + 70, 201);
  }

  context.fillStyle = "#11151f";
  context.fillRect(18, 406, 52, 74);
  context.strokeStyle = "#22d3ee";
  context.lineWidth = 2;
  context.strokeRect(18, 406, 52, 74);
  context.fillStyle = "#dce7f1";
  context.font = "700 8px Inter, sans-serif";
  context.fillText("EXIT", 44, 467);
  if (player.x + player.width / 2 < 110 && Math.abs(player.y + player.height - FLOOR_HEIGHTS[0]) < 30) {
    context.font = "700 11px Inter, sans-serif";
    context.fillText("E  RETURN", 44, 394);
  }
}

function draw() {
  context.clearRect(0, 0, WIDTH, HEIGHT);
  if (currentRoom === "projects") {
    drawProjectRoom();
  } else {
    drawCity();
    drawFloor();
    drawDoors();
    drawElevator();
  }
  drawAdaTowerPlayer(context, player, elapsed, reducedMotion);
}

function isNearElevator() {
  const playerCenter = player.x + player.width / 2;
  return Math.abs(playerCenter - (elevator.x + elevator.width / 2)) < 64
    && Math.abs(player.y + player.height - (elevator.y + 56)) < 38;
}

function updateElevator() {
  if (!elevator.moving) return;
  const targetY = FLOOR_HEIGHTS[elevator.targetFloor] - 58;
  const oldY = elevator.y;
  const difference = targetY - oldY;
  if (Math.abs(difference) < 3) {
    elevator.y = targetY;
    elevator.floor = elevator.targetFloor;
    elevator.moving = false;
    player.ridingElevator = false;
    return;
  }
  const nextY = oldY + Math.sign(difference) * Math.min(3, Math.abs(difference));
  elevator.y = nextY;
}

function setStatus(message, duration = 1800) {
  statusText.textContent = message;
  statusMessageUntil = elapsed + duration;
}

function setPanel(title, story, achievement, actions = []) {
  roomTitle.textContent = title;
  storyText.textContent = story;
  achievementText.textContent = achievement;
  actionList.replaceChildren();
  actions.forEach((action) => actionList.appendChild(action));
}

function makeProjectAction(project) {
  const figure = document.createElement("figure");
  figure.className = "tower-project-link";
  const image = document.createElement("img");
  image.src = project.image;
  image.alt = project.alt;
  image.loading = "lazy";
  const caption = document.createElement("figcaption");
  const link = document.createElement("a");
  link.href = project.video;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Watch the video";
  caption.append(link);
  figure.append(image, caption);
  return figure;
}

function makePortalAction() {
  const link = document.createElement("a");
  link.className = "tower-portal-link";
  link.href = "projects.html";
  link.textContent = "EXPLORE MY PROJECTS";
  link.addEventListener("click", saveSession);
  return link;
}

function saveSession() {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      version: 1,
      room: currentRoom,
      x: player.x,
      y: player.y,
      direction: player.direction,
      hubReturn
    }));
  } catch (error) {
    setStatus("The browser could not save your room and position for this visit.");
  }
}

function restoreSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.version !== 1 || !Number.isFinite(saved.x) || !Number.isFinite(saved.y)) return;
    if (saved.room === "projects") currentRoom = "projects";
    player.x = Math.max(12, Math.min(WIDTH - player.width - 12, saved.x));
    player.y = Math.max(0, Math.min(FLOOR_HEIGHTS[0] - player.height, saved.y));
    player.direction = saved.direction === -1 ? -1 : 1;
    if (saved.hubReturn && Number.isFinite(saved.hubReturn.x) && Number.isFinite(saved.hubReturn.y)) {
      hubReturn = {
        x: saved.hubReturn.x,
        y: saved.hubReturn.y,
        direction: saved.hubReturn.direction === -1 ? -1 : 1
      };
    }
    if (currentRoom === "projects") {
      setPanel(
        "Project Room",
        "This room displays three projects from my university journey. Select a screen to see its title, image, and video link.",
        "Explore the holographic project screens."
      );
    }
  } catch (error) {
    setStatus("The saved room could not be restored; the tower has opened at the lobby.");
  }
}

function nearHubDoor() {
  return doors.find((door) => Math.abs(player.x + player.width / 2 - (door.x + 31)) < 70
    && Math.abs(player.y + player.height - FLOOR_HEIGHTS[door.floor]) < 30);
}

function nearProjectScreen() {
  return projects.findIndex((project, index) => {
    const center = 149 + index * 235;
    return Math.abs(player.x + player.width / 2 - center) < 92
      && Math.abs(player.y + player.height - FLOOR_HEIGHTS[0]) < 30;
  });
}

function nearProjectPortal() {
  return Math.abs(player.x + player.width / 2 - 860) < 98
    && Math.abs(player.y + player.height - FLOOR_HEIGHTS[0]) < 30;
}

function enterProjects() {
  hubReturn = { x: player.x, y: player.y, direction: player.direction };
  currentRoom = "projects";
  player.x = 225;
  player.y = FLOOR_HEIGHTS[0] - player.height;
  player.vx = 0;
  player.vy = 0;
  player.grounded = true;
  saveSession();
  setPanel(
    "Project Room",
    "This room displays three projects from my university journey. Select a screen to see its title, image, and video link.",
    "Explore the holographic project screens."
  );
  setStatus("Enter the Projects Room at the Project door.", 0);
  draw();
}

function leaveProjects() {
  currentRoom = "hub";
  if (hubReturn) {
    player.x = hubReturn.x;
    player.y = hubReturn.y;
    player.direction = hubReturn.direction;
  }
  player.vx = 0;
  player.vy = 0;
  player.grounded = true;
  hubReturn = null;
  saveSession();
  setPanel(
    "Lobby corridor",
    "Explore the corridor and use the elevator to reach each floor.",
    "The Projects Room is open."
  );
  setStatus("You returned to the lobby at the Projects door.", 0);
  draw();
}

function update() {
  if (player.ridingElevator) {
    player.x = elevator.x + (elevator.width - player.width) / 2;
    player.y = elevator.y + 56 - player.height;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    updateElevator();
    player.state = "idle";
    return;
  }

  const direction = Number(input.right) - Number(input.left);
  const previousBottom = player.y + player.height;
  player.vx = direction * 3.5;
  if (direction) player.direction = direction;
  if (input.jump && player.grounded) {
    player.vy = JUMP_SPEED;
    player.grounded = false;
  }
  player.vy = Math.min(player.vy + GRAVITY, 14);
  player.x += player.vx;
  player.y += player.vy;
  player.x = Math.max(12, Math.min(WIDTH - player.width - 12, player.x));
  player.grounded = false;

  const platforms = FLOOR_PLATFORMS.concat({
    x: elevator.x,
    y: elevator.y + 56,
    width: elevator.width,
    height: 12
  });
  platforms.forEach((platform) => {
    const bottom = player.y + player.height;
    const overlaps = player.x + player.width > platform.x
      && player.x < platform.x + platform.width;
    if (overlaps && player.vy >= 0 && previousBottom <= platform.y && bottom >= platform.y) {
      player.y = platform.y - player.height;
      player.vy = 0;
      player.grounded = true;
    }
  });

  updateElevator();
  player.state = !player.grounded ? "jump" : direction ? "walk" : "idle";

  if (elapsed < statusMessageUntil) return;
  if (currentRoom === "projects") {
    if (player.x + player.width / 2 < 110 && Math.abs(player.y + player.height - FLOOR_HEIGHTS[0]) < 30) {
      statusText.textContent = "Press E to return to the hub corridor.";
    } else if (nearProjectPortal()) {
      statusText.textContent = "Press E to open the Projects page.";
    } else if (nearProjectScreen() >= 0) {
      statusText.textContent = "Press E to inspect this project screen.";
    } else {
      statusText.textContent = "Explore the project displays and glowing portal.";
    }
  } else if (nearHubDoor()) {
    const door = nearHubDoor();
    statusText.textContent = door.id === "projects"
      ? "Press E to enter the Projects Room."
      : `${door.label} is not open yet.`;
  } else if (isNearElevator()) {
    statusText.textContent = "Press E to ride the elevator. Use Up or W for the next floor.";
  } else {
    statusText.textContent = "Explore the lobby and look for the open Project door.";
  }
}

function frame(timestamp) {
  if (!active) return;
  const delta = Math.min(timestamp - lastFrame, 50);
  lastFrame = timestamp;
  elapsed += delta;
  const steps = Math.max(1, Math.round(delta / (1000 / 60)));
  for (let index = 0; index < steps; index += 1) update();
  draw();
  animationFrame = window.requestAnimationFrame(frame);
}

function start() {
  active = true;
  startButton.hidden = true;
  canvas.focus();
  lastFrame = performance.now();
  animationFrame = window.requestAnimationFrame(frame);
}

function interact() {
  if (currentRoom === "projects") {
    if (player.x + player.width / 2 < 110 && Math.abs(player.y + player.height - FLOOR_HEIGHTS[0]) < 30) {
      leaveProjects();
      return;
    }
    const screenIndex = nearProjectScreen();
    if (screenIndex >= 0) {
      const project = projects[screenIndex];
      setPanel(
        project.title,
        `${project.title}. Use the link below to watch its video.`,
        "Project video",
        [makeProjectAction(project)]
      );
      setStatus(`${project.title} selected.`);
      return;
    }
    if (nearProjectPortal()) {
      setPanel(
        "Explore My Projects",
        "The Projects page has the full project descriptions and screenshots. Use the link below to open it.",
        "Main Projects page",
        [makePortalAction()]
      );
      setStatus("The project portal is ready.");
    }
    return;
  }

  const door = nearHubDoor();
  if (door) {
    if (door.id === "projects") enterProjects();
    else setStatus(`${door.label} is not open yet.`);
    return;
  }
  if (!isNearElevator() || elevator.moving) return;
  elevator.targetFloor = (elevator.floor + 1) % FLOOR_HEIGHTS.length;
  elevator.moving = true;
  player.ridingElevator = true;
}

function setKey(code, pressed) {
  if (code === "ArrowLeft" || code === "KeyA") input.left = pressed;
  if (code === "ArrowRight" || code === "KeyD") input.right = pressed;
  if (code === "ArrowUp" || code === "KeyW" || code === "Space") input.jump = pressed;
  if (pressed && (code === "KeyE" || code === "Enter")) interact();
}

window.addEventListener("keydown", (event) => {
  if (!active || document.activeElement !== canvas) return;
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(event.code)) event.preventDefault();
  if (event.repeat && (event.code === "KeyE" || event.code === "Enter")) return;
  setKey(event.code, true);
});

window.addEventListener("keyup", (event) => {
  setKey(event.code, false);
});

canvas.addEventListener("pointerdown", () => {
  if (!active) start();
  canvas.focus();
});

startButton.addEventListener("click", start);
window.addEventListener("resize", resizeCanvas);
window.addEventListener("blur", () => {
  input.left = false;
  input.right = false;
  input.jump = false;
});

restoreSession();
resizeCanvas();
draw();

window.addEventListener("pagehide", saveSession);
window.addEventListener("beforeunload", () => {
  window.cancelAnimationFrame(animationFrame);
});
