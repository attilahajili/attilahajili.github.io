import { drawAdaTowerPlayer } from "./draw-explorer.js";

const canvas = document.querySelector("#tower-canvas");
const startButton = document.querySelector("#start-button");
const statusText = document.querySelector("#tower-status");
const roomTitle = document.querySelector("#tower-room-title");
const storyText = document.querySelector("#tower-story");
const achievementText = document.querySelector("#tower-achievement");
const actionList = document.querySelector("#tower-actions");
const touchButtons = Array.from(document.querySelectorAll("[data-control]"));

if (!canvas || !startButton || !statusText || !roomTitle || !storyText || !achievementText || !actionList) {
  throw new Error("ADA Tower could not find its required About-page elements.");
}

const context = canvas.getContext("2d");
if (!context) {
  throw new Error("ADA Tower could not start Canvas 2D.");
}
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const WIDTH = 960;
const HEIGHT = 540;
const FIXED_STEP = 1000 / 60;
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
const rooms = {
  lobby: {
    title: "Lobby / Who I Am",
    story: "I'm Atilla Hajili, a Mathematics student at ADA University. I enjoy game development, cybersecurity, chess, and reading.",
    achievement: "Mathematics · ADA University",
    terminals: [{ x: 480, label: "PROFILE" }]
  },
  education: {
    title: "Education Room",
    story: "I study Mathematics at ADA University. I built this website for SITE 1101 using Git and GitHub.",
    achievement: "SITE 1101 · Git · GitHub",
    terminals: [{ x: 680, label: "COURSE NOTES" }]
  },
  skills: {
    title: "Skills Lab",
    story: "In 2020, I earned certificates in web design, web development, and Python / Python Turtle. I took part in Code Fest 2024 and finished in 4th place.",
    achievement: "Code Fest 2024 · 4th place",
    terminals: [{ x: 480, label: "CERTIFICATES" }]
  },
  clubs: {
    title: "Clubs Room",
    terminals: [
      {
        x: 270,
        label: "SPORTS CLUB",
        title: "Sports Club Security",
        story: "I was part of the sports club security team and helped manage crowds during football games. The experience involved responsibility, teamwork, communication, and working under pressure.",
        achievement: "Responsibility · teamwork · communication · working under pressure"
      },
      {
        x: 700,
        label: "MUN CLUB",
        title: "MUN Club",
        story: "I participated in the MUN club. It involved public speaking, research, diplomacy, critical thinking, and understanding international affairs.",
        achievement: "Public speaking · research · diplomacy · critical thinking · international affairs"
      }
    ]
  },
  interests: {
    title: "Interests Room",
    story: "I enjoy game development and cybersecurity. I also enjoy chess and reading.",
    achievement: "Game development · cybersecurity · chess · reading",
    terminals: [{ x: 480, label: "INTERESTS" }]
  }
};
const roomDirectory = [
  { id: "lobby", title: "Lobby / Who I Am" },
  { id: "education", title: "Education Room" },
  { id: "skills", title: "Skills Lab" },
  { id: "projects", title: "Projects Room" },
  { id: "clubs", title: "Clubs Room" },
  { id: "interests", title: "Interests Room" }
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
const PROGRESS_KEY = "ada-tower-visited-v1";
let active = false;
let lastFrame = 0;
let animationFrame = 0;
let accumulator = 0;
let elapsed = 0;
let currentRoom = "hub";
let hubReturn = null;
let statusMessageUntil = 0;
let jumpQueued = false;
let transitionAlpha = 0;
const visitedRooms = new Set();
const rainDrops = Array.from({ length: reducedMotion ? 8 : 72 }, () => ({
  x: Math.random() * WIDTH,
  y: Math.random() * HEIGHT,
  length: 5 + Math.random() * 9,
  speed: 2 + Math.random() * 3
}));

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

  drawSkylineBand(224, 132, 98, 56, "#111522", 0.004, 0.35);
  drawSkylineBand(238, 185, 74, 49, "#171b2a", 0.012, 0.54);
  context.fillStyle = "rgba(34, 211, 238, 0.09)";
  context.fillRect(0, 232, WIDTH, 3);
}

function drawSkylineBand(baseY, heightRange, spacing, width, color, speed, lightOpacity) {
  const offset = reducedMotion ? 0 : (elapsed * speed) % spacing;
  for (let index = -1; index < Math.ceil(WIDTH / spacing) + 1; index += 1) {
    const x = index * spacing - offset;
    const pattern = (index + 40) * 47;
    const buildingHeight = 55 + (pattern % heightRange);
    context.fillStyle = color;
    context.fillRect(x, baseY - buildingHeight, width, buildingHeight);
    context.fillStyle = `rgba(34, 211, 238, ${lightOpacity})`;
    for (let row = 0; row < Math.floor(buildingHeight / 25); row += 1) {
      if ((index + row) % 3 !== 0) context.fillRect(x + 8, baseY - buildingHeight + 12 + row * 25, 4, 7);
    }
    if (index % 4 === 1) {
      context.fillStyle = "rgba(232, 121, 249, 0.45)";
      context.fillRect(x + width - 12, baseY - buildingHeight + 22, 4, 12);
    }
  }
}

function drawLobbyWindows() {
  [42, 350, 658].forEach((windowX, windowIndex) => {
    const windowY = 236;
    const windowWidth = 260;
    const windowHeight = 190;
    context.save();
    context.beginPath();
    context.rect(windowX, windowY, windowWidth, windowHeight);
    context.clip();
    const cityGlow = context.createLinearGradient(0, windowY, 0, windowY + windowHeight);
    cityGlow.addColorStop(0, "#0c1220");
    cityGlow.addColorStop(1, "#111722");
    context.fillStyle = cityGlow;
    context.fillRect(windowX, windowY, windowWidth, windowHeight);
    const parallax = reducedMotion ? 0 : elapsed * (0.006 + windowIndex * 0.002);
    for (let index = 0; index < 9; index += 1) {
      const buildingX = windowX + index * 36 - (parallax % 36);
      const height = 42 + ((index * 37 + windowIndex * 21) % 100);
      context.fillStyle = index % 2 ? "#182032" : "#1d1b2b";
      context.fillRect(buildingX, windowY + windowHeight - height, 31, height);
      context.fillStyle = index % 2 ? "rgba(34, 211, 238, 0.48)" : "rgba(232, 121, 249, 0.42)";
      for (let row = 0; row < Math.floor(height / 21); row += 1) {
        const flicker = reducedMotion ? 0.45 : 0.32 + Math.sin(elapsed / 360 + index + row) * 0.12;
        context.globalAlpha = flicker;
        context.fillRect(buildingX + 7, windowY + windowHeight - height + 10 + row * 21, 4, 6);
      }
    }
    context.globalAlpha = 1;
    context.restore();
    context.strokeStyle = "rgba(34, 211, 238, 0.28)";
    context.lineWidth = 3;
    context.strokeRect(windowX, windowY, windowWidth, windowHeight);
    context.fillStyle = "rgba(232, 121, 249, 0.11)";
    context.fillRect(windowX + 8, windowY + windowHeight - 3, windowWidth - 16, 2);
  });
}

function drawPuddleReflections(surfaceY) {
  const offset = reducedMotion ? 0 : (elapsed * 0.025) % 130;
  for (let index = 0; index < 9; index += 1) {
    const x = (index * 137 + offset) % (WIDTH + 120) - 60;
    context.fillStyle = index % 2
      ? "rgba(232, 121, 249, 0.16)"
      : "rgba(34, 211, 238, 0.2)";
    context.fillRect(x, surfaceY + 13 + (index % 3) * 9, 32 + (index % 4) * 13, 2);
  }
}

function drawRain() {
  context.save();
  context.strokeStyle = "rgba(143, 205, 230, 0.22)";
  context.lineWidth = 1;
  rainDrops.forEach((drop) => {
    context.beginPath();
    context.moveTo(drop.x, drop.y);
    context.lineTo(drop.x - 2, drop.y + drop.length);
    context.stroke();
  });
  context.restore();
}

function updateRain() {
  if (reducedMotion) return;
  rainDrops.forEach((drop) => {
    drop.x -= drop.speed * 0.22;
    drop.y += drop.speed;
    if (drop.y > HEIGHT + drop.length) {
      drop.y = -drop.length;
      drop.x = Math.random() * WIDTH;
    }
    if (drop.x < -5) drop.x = WIDTH + 5;
  });
}

function drawFloor() {
  const wall = context.createLinearGradient(0, 205, 0, 480);
  wall.addColorStop(0, "#151724");
  wall.addColorStop(1, "#20202b");
  context.fillStyle = wall;
  context.fillRect(0, 205, WIDTH, 275);
  drawLobbyWindows();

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
  drawPuddleReflections(480);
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
    const isOpen = true;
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
  drawPuddleReflections(FLOOR_HEIGHTS[0]);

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

function drawStoryRoom(roomId) {
  const palettes = {
    lobby: ["#151a2a", "#102831", "#22d3ee"],
    education: ["#18202b", "#142a30", "#22d3ee"],
    skills: ["#17172a", "#242039", "#e879f9"],
    clubs: ["#16211e", "#24202a", "#22d3ee"],
    interests: ["#1d1928", "#222231", "#e879f9"]
  };
  const [upper, lower, accent] = palettes[roomId];
  const backdrop = context.createLinearGradient(0, 0, 0, HEIGHT);
  backdrop.addColorStop(0, upper);
  backdrop.addColorStop(1, lower);
  context.fillStyle = backdrop;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = "rgba(255, 255, 255, 0.025)";
  for (let x = 35; x < WIDTH; x += 92) context.fillRect(x, 35, 2, 420);
  context.fillStyle = accent;
  context.globalAlpha = 0.32;
  context.fillRect(0, 210, WIDTH, 2);
  context.globalAlpha = 1;

  if (roomId === "lobby") {
    context.fillStyle = "#080d17";
    context.fillRect(90, 60, 780, 260);
    for (let x = 125; x < 850; x += 90) {
      context.strokeStyle = "rgba(34, 211, 238, 0.4)";
      context.lineWidth = 2;
      context.strokeRect(x, 75, 58, 230);
      context.fillStyle = "rgba(34, 211, 238, 0.12)";
      context.fillRect(x + 5, 80, 48, 220);
      context.fillStyle = "rgba(232, 121, 249, 0.55)";
      context.fillRect(x + 13, 135 + (x % 60), 5, 15);
      context.fillRect(x + 34, 180, 5, 18);
    }
    context.fillStyle = "#e9faff";
    context.font = "800 16px Inter, sans-serif";
    context.textAlign = "center";
    context.fillText("ADA TOWER  /  LOBBY", WIDTH / 2, 42);
  } else if (roomId === "education") {
    context.fillStyle = "#081217";
    context.fillRect(270, 75, 420, 160);
    context.strokeStyle = "rgba(34, 211, 238, 0.7)";
    context.lineWidth = 3;
    context.strokeRect(270, 75, 420, 160);
    context.fillStyle = "#c8f7ff";
    context.font = "700 20px Inter, sans-serif";
    context.textAlign = "center";
    context.fillText("MATHEMATICS", 480, 148);
    context.fillStyle = "#53606c";
    for (let x = 110; x < 850; x += 245) {
      context.fillRect(x, 326, 170, 15);
      context.fillRect(x + 12, 341, 8, 48);
      context.fillRect(x + 150, 341, 8, 48);
      context.fillStyle = "rgba(34, 211, 238, 0.55)";
      context.fillRect(x + 20, 320, 36, 3);
      context.fillStyle = "#53606c";
    }
  } else if (roomId === "skills") {
    [60, 790].forEach((x) => {
      context.fillStyle = "#0a1018";
      context.fillRect(x, 78, 100, 350);
      context.strokeStyle = "rgba(232, 121, 249, 0.6)";
      context.lineWidth = 2;
      context.strokeRect(x, 78, 100, 350);
      for (let row = 0; row < 7; row += 1) {
        context.fillStyle = row % 2 ? "#242638" : "#1b2631";
        context.fillRect(x + 10, 95 + row * 45, 80, 34);
        context.fillStyle = "#22d3ee";
        context.fillRect(x + 18, 105 + row * 45, 5, 4);
        context.fillStyle = "#e879f9";
        context.fillRect(x + 29, 105 + row * 45, 5, 4);
      }
    });
    context.fillStyle = "#e4d8ff";
    context.font = "800 17px Inter, sans-serif";
    context.textAlign = "center";
    context.fillText("LEARNING LAB", WIDTH / 2, 105);
    context.fillStyle = "rgba(34, 211, 238, 0.15)";
    context.fillRect(260, 145, 440, 96);
    context.fillStyle = "#c9f8ff";
    context.font = "14px monospace";
    context.fillText("HTML  /  PYTHON  /  IDEAS", WIDTH / 2, 198);
  } else if (roomId === "clubs") {
    context.fillStyle = "#0c1314";
    context.fillRect(24, 70, 418, 286);
    context.fillStyle = "#28333a";
    for (let row = 0; row < 4; row += 1) {
      context.fillRect(30, 91 + row * 39, 405, 8);
      for (let x = 43; x < 425; x += 25) {
        context.fillStyle = (x + row) % 2 ? "#e879f9" : "#22d3ee";
        context.beginPath();
        context.arc(x, 82 + row * 39, 4, 0, Math.PI * 2);
        context.fill();
      }
      context.fillStyle = "#28333a";
    }
    context.fillStyle = "#21483c";
    context.fillRect(36, 252, 390, 95);
    context.strokeStyle = "#b7dbc6";
    context.lineWidth = 2;
    context.strokeRect(36, 252, 390, 95);
    context.beginPath();
    context.moveTo(231, 252);
    context.lineTo(231, 347);
    context.stroke();
    context.beginPath();
    context.arc(231, 300, 24, 0, Math.PI * 2);
    context.stroke();

    context.fillStyle = "#151526";
    context.fillRect(510, 100, 410, 250);
    context.fillStyle = "#312b3a";
    context.fillRect(535, 260, 360, 28);
    for (let x = 560; x < 880; x += 95) {
      context.fillRect(x, 289, 8, 45);
      context.fillStyle = "#e5dbe8";
      context.beginPath();
      context.arc(x + 4, 244, 13, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#e879f9";
      context.fillRect(x - 10, 265, 28, 4);
    }
    context.fillStyle = "#22d3ee";
    context.fillRect(705, 177, 24, 37);
    context.fillStyle = "#e879f9";
    context.fillRect(748, 177, 24, 37);
    context.fillStyle = "#f4efff";
    context.font = "700 11px Inter, sans-serif";
    context.textAlign = "center";
    context.fillText("CONFERENCE", 710, 156);
  } else if (roomId === "interests") {
    [55, 780].forEach((x) => {
      context.fillStyle = "#171522";
      context.fillRect(x, 80, 120, 330);
      context.strokeStyle = "rgba(232, 121, 249, 0.55)";
      context.strokeRect(x, 80, 120, 330);
      for (let row = 0; row < 5; row += 1) {
        context.fillStyle = "#393149";
        context.fillRect(x + 10, 105 + row * 57, 100, 4);
        context.fillStyle = row % 2 ? "#22d3ee" : "#e879f9";
        for (let book = 0; book < 4; book += 1) {
          context.fillRect(x + 15 + book * 22, 75 + row * 57, 15, 30);
        }
      }
    });
    const square = 30;
    const boardX = 376;
    const boardY = 225;
    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        context.fillStyle = (row + col) % 2 ? "#252634" : "#7a7690";
        context.fillRect(boardX + col * square, boardY + row * square, square, square);
        if ((row + col) % 3 === 0) {
          context.fillStyle = row % 2 ? "#e879f9" : "#22d3ee";
          context.beginPath();
          context.arc(boardX + col * square + square / 2, boardY + row * square + square / 2, 7, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
  }

  context.fillStyle = "#191c27";
  context.fillRect(0, FLOOR_HEIGHTS[0], WIDTH, HEIGHT - FLOOR_HEIGHTS[0]);
  context.fillStyle = "rgba(34, 211, 238, 0.5)";
  context.fillRect(0, FLOOR_HEIGHTS[0], WIDTH, 2);
  drawPuddleReflections(FLOOR_HEIGHTS[0]);

  const room = rooms[roomId];
  room.terminals.forEach((terminal) => {
    const x = terminal.x - 47;
    context.fillStyle = "#111723";
    context.fillRect(x, 340, 94, 106);
    context.fillStyle = "rgba(34, 211, 238, 0.12)";
    context.fillRect(x + 6, 346, 82, 62);
    context.strokeStyle = accent;
    context.lineWidth = 2;
    context.strokeRect(x + 5, 345, 84, 64);
    context.fillStyle = "#e9faff";
    context.font = "700 8px Inter, sans-serif";
    context.textAlign = "center";
    context.fillText(terminal.label, terminal.x, 383);
    context.fillStyle = accent;
    context.fillRect(x + 24, 418, 46, 3);
    const nearby = Math.abs(player.x + player.width / 2 - terminal.x) < 82
      && Math.abs(player.y + player.height - FLOOR_HEIGHTS[0]) < 30;
    if (nearby) {
      context.fillStyle = "#fff";
      context.font = "700 11px Inter, sans-serif";
      context.fillText("E  INTERACT", terminal.x, 326);
    }
  });

  context.fillStyle = "#10151d";
  context.fillRect(18, 406, 52, 74);
  context.strokeStyle = "#22d3ee";
  context.lineWidth = 2;
  context.strokeRect(18, 406, 52, 74);
  context.fillStyle = "#e5e7eb";
  context.font = "700 8px Inter, sans-serif";
  context.textAlign = "center";
  context.fillText("EXIT", 44, 467);
  if (player.x + player.width / 2 < 110) {
    context.font = "700 11px Inter, sans-serif";
    context.fillText("E  RETURN", 44, 394);
  }
}

function draw() {
  context.clearRect(0, 0, WIDTH, HEIGHT);
  if (currentRoom === "projects") {
    drawProjectRoom();
  } else if (currentRoom !== "hub") {
    drawStoryRoom(currentRoom);
  } else {
    drawCity();
    drawFloor();
    drawDoors();
    drawElevator();
  }
  drawRain();
  drawAdaTowerPlayer(context, player, elapsed, reducedMotion);
  if (transitionAlpha > 0) {
    context.save();
    context.globalAlpha = transitionAlpha;
    context.fillStyle = "#05060b";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.restore();
  }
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
  updateStatusText(message);
  statusMessageUntil = elapsed + duration;
}

function updateStatusText(message) {
  if (statusText.textContent !== message) statusText.textContent = message;
}

function setPanel(title, story, achievement, actions = []) {
  roomTitle.textContent = title;
  storyText.textContent = story;
  achievementText.textContent = achievement;
  actionList.replaceChildren();
  actions.forEach((action) => actionList.appendChild(action));
}

function clearInput() {
  input.left = false;
  input.right = false;
  input.jump = false;
  jumpQueued = false;
  touchButtons.forEach((button) => button.classList.remove("is-active"));
}

function beginTransition() {
  if (!reducedMotion) transitionAlpha = 0.78;
}

function showRoomPrompt() {
  if (currentRoom === "projects") {
    setPanel(
      "Project Room",
      "Find a holographic screen and press E to open its project details.",
      "Explore the holographic project screens."
    );
    return;
  }
  const room = rooms[currentRoom];
  if (room) {
    setPanel(
      room.title,
      room.terminals.length > 1
        ? "Use either holographic terminal to read about the clubs."
        : "Find the holographic terminal and press E to read this room's story.",
      room.achievement || "Interact with a room terminal."
    );
  }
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

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return;
    const savedRooms = JSON.parse(raw);
    if (!Array.isArray(savedRooms)) throw new TypeError("Saved room map is not a list.");
    savedRooms.forEach((roomId) => {
      if (roomDirectory.some((room) => room.id === roomId)) visitedRooms.add(roomId);
    });
  } catch (error) {
    setStatus("The saved room map could not be read.");
  }
}

function renderRoomList() {
  const list = document.querySelector("#tower-room-list");
  const completionMessage = document.querySelector("#tower-completion");
  list.replaceChildren();
  roomDirectory.forEach((room) => {
    const item = document.createElement("li");
    const name = document.createElement("span");
    const status = document.createElement("span");
    const isVisited = visitedRooms.has(room.id);
    item.classList.toggle("is-visited", isVisited);
    name.textContent = room.title;
    status.textContent = isVisited ? "VISITED" : "NOT VISITED";
    item.append(name, status);
    list.appendChild(item);
  });
  completionMessage.hidden = visitedRooms.size < roomDirectory.length;
}

function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify([...visitedRooms]));
  } catch (error) {
    setStatus("Visited rooms could not be saved in this browser.");
  }
  renderRoomList();
}

function markVisited(roomId) {
  visitedRooms.add(roomId);
  saveProgress();
}

function restoreSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.version !== 1 || !Number.isFinite(saved.x) || !Number.isFinite(saved.y)) return;
    if (roomDirectory.some((room) => room.id === saved.room)) currentRoom = saved.room;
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
        "Find a holographic screen and press E to open its project details.",
        "Explore the holographic project screens."
      );
    } else if (currentRoom !== "hub") {
      setPanel(
        rooms[currentRoom].title,
        "Find the holographic terminal and press E to read this room's story.",
        rooms[currentRoom].achievement || "Room terminal"
      );
      player.outfit = currentRoom === "clubs" ? "security" : "jacket";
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

function nearRoomTerminal() {
  const room = rooms[currentRoom];
  if (!room) return null;
  return room.terminals.find((terminal) => Math.abs(player.x + player.width / 2 - terminal.x) < 82
    && Math.abs(player.y + player.height - FLOOR_HEIGHTS[0]) < 30) || null;
}

function enterProjects() {
  clearInput();
  beginTransition();
  hubReturn = { x: player.x, y: player.y, direction: player.direction };
  currentRoom = "projects";
  player.x = 225;
  player.y = FLOOR_HEIGHTS[0] - player.height;
  player.vx = 0;
  player.vy = 0;
  player.grounded = true;
  player.outfit = "jacket";
  markVisited("projects");
  saveSession();
  setPanel(
    "Project Room",
    "Find a holographic screen and press E to open its project details.",
    "Explore the holographic project screens."
  );
  setStatus("Enter the Projects Room at the Project door.", 0);
  draw();
}

function enterRoom(roomId) {
  clearInput();
  beginTransition();
  hubReturn = { x: player.x, y: player.y, direction: player.direction };
  currentRoom = roomId;
  player.x = 145;
  player.y = FLOOR_HEIGHTS[0] - player.height;
  player.vx = 0;
  player.vy = 0;
  player.grounded = true;
  player.outfit = roomId === "clubs" ? "security" : "jacket";
  markVisited(roomId);
  saveSession();
  const room = rooms[roomId];
  setPanel(
    room.title,
    room.terminals.length > 1
      ? "Use either holographic terminal to read about the clubs."
      : "Find the holographic terminal and press E to read this room's story.",
    room.achievement || "Interact with a room terminal."
  );
  setStatus(`Welcome to the ${room.title}.`, 0);
  draw();
}

function leaveRoom() {
  clearInput();
  beginTransition();
  currentRoom = "hub";
  if (hubReturn) {
    player.x = hubReturn.x;
    player.y = hubReturn.y;
    player.direction = hubReturn.direction;
  }
  player.vx = 0;
  player.vy = 0;
  player.grounded = true;
  player.outfit = "jacket";
  hubReturn = null;
  saveSession();
  setPanel(
    "Lobby corridor",
    "Explore the corridor and use the elevator to reach each floor.",
    "Explore the tower rooms."
  );
  setStatus("You returned to the lobby at the same door.", 0);
  draw();
}

function update() {
  updateRain();
  transitionAlpha = Math.max(0, transitionAlpha - 0.065);
  if (player.ridingElevator) {
    player.x = elevator.x + (elevator.width - player.width) / 2;
    player.y = elevator.y + 56 - player.height;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    if (currentRoom === "hub") updateElevator();
    player.state = "idle";
    return;
  }

  const direction = Number(input.right) - Number(input.left);
  const previousBottom = player.y + player.height;
  player.vx = direction * 3.5;
  if (direction) player.direction = direction;
  if (jumpQueued) {
    jumpQueued = false;
    if (player.grounded) {
      player.vy = JUMP_SPEED;
      player.grounded = false;
    }
  }
  player.vy = Math.min(player.vy + GRAVITY, 14);
  player.x += player.vx;
  player.y += player.vy;
  player.x = Math.max(12, Math.min(WIDTH - player.width - 12, player.x));
  player.grounded = false;

  const platforms = currentRoom === "hub"
    ? FLOOR_PLATFORMS.concat({
      x: elevator.x,
      y: elevator.y + 56,
      width: elevator.width,
      height: 12
    })
    : [FLOOR_PLATFORMS[0]];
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
  if (currentRoom === "hub" && nearHubDoor()) {
    const door = nearHubDoor();
    const doorTitle = rooms[door.id] ? rooms[door.id].title : "Projects Room";
    updateStatusText(`Press E to enter the ${doorTitle}.`);
  } else if (currentRoom === "hub" && isNearElevator()) {
    updateStatusText("Press E to ride the elevator to the next floor.");
  } else if (currentRoom === "hub") {
    updateStatusText("Explore the lobby and look for a room door.");
  } else if (player.x + player.width / 2 < 110) {
    updateStatusText("Press E to return to the hub corridor.");
  } else if (currentRoom === "projects" && nearProjectPortal()) {
    updateStatusText("Press E to open the Projects page.");
  } else if (currentRoom === "projects" && nearProjectScreen() >= 0) {
    updateStatusText("Press E to inspect this project screen.");
  } else if (currentRoom === "projects") {
    updateStatusText("Explore the project displays and glowing portal.");
  } else if (nearRoomTerminal()) {
    updateStatusText("Press E to interact with this room terminal.");
  } else {
    updateStatusText("Explore the room and find its holographic terminal.");
  }
}

function frame(timestamp) {
  if (!active) return;
  const delta = Math.min(timestamp - lastFrame, 100);
  lastFrame = timestamp;
  accumulator += delta;
  while (accumulator >= FIXED_STEP) {
    elapsed += FIXED_STEP;
    update();
    accumulator -= FIXED_STEP;
  }
  draw();
  animationFrame = window.requestAnimationFrame(frame);
}

function start() {
  active = true;
  startButton.hidden = true;
  touchButtons.forEach((button) => {
    button.disabled = false;
  });
  canvas.focus();
  lastFrame = performance.now();
  accumulator = 0;
  animationFrame = window.requestAnimationFrame(frame);
}

function interact() {
  if (currentRoom !== "hub") {
    if (player.x + player.width / 2 < 110 && Math.abs(player.y + player.height - FLOOR_HEIGHTS[0]) < 30) {
      leaveRoom();
      return;
    }
    if (currentRoom === "projects") {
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
    const terminal = nearRoomTerminal();
    if (terminal) {
      const room = rooms[currentRoom];
      setPanel(
        terminal.title || room.title,
        terminal.story || room.story,
        terminal.achievement || room.achievement
      );
      setStatus(`${terminal.label} terminal opened.`);
    }
    return;
  }

  const door = nearHubDoor();
  if (door) {
    if (door.id === "projects") enterProjects();
    else enterRoom(door.id);
    return;
  }
  if (!isNearElevator() || elevator.moving) return;
  elevator.targetFloor = (elevator.floor + 1) % FLOOR_HEIGHTS.length;
  elevator.moving = true;
  player.ridingElevator = true;
  clearInput();
}

function setKey(code, pressed) {
  if (code === "ArrowLeft" || code === "KeyA") input.left = pressed;
  if (code === "ArrowRight" || code === "KeyD") input.right = pressed;
  if (code === "ArrowUp" || code === "KeyW" || code === "Space") {
    if (pressed && !input.jump) jumpQueued = true;
    input.jump = pressed;
  }
  if (pressed && (code === "KeyE" || code === "Enter")) interact();
}

window.addEventListener("keydown", (event) => {
  if (!active) return;
  if (event.code === "Escape") {
    event.preventDefault();
    if (actionList.childElementCount > 0) showRoomPrompt();
    else if (currentRoom !== "hub") leaveRoom();
    clearInput();
    canvas.focus();
    return;
  }
  if (document.activeElement !== canvas) return;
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
touchButtons.forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    if (!active) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    button.classList.add("is-active");
    const control = button.dataset.control;
    if (control === "left") input.left = true;
    if (control === "right") input.right = true;
    if (control === "jump") jumpQueued = true;
    if (control === "interact") interact();
  });
  const releaseControl = (event) => {
    const control = button.dataset.control;
    if (control === "left") input.left = false;
    if (control === "right") input.right = false;
    button.classList.remove("is-active");
    if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
    canvas.focus();
  };
  button.addEventListener("pointerup", releaseControl);
  button.addEventListener("pointercancel", releaseControl);
  button.addEventListener("click", (event) => {
    if (!active || event.detail !== 0) return;
    event.preventDefault();
    const control = button.dataset.control;
    if (control === "left") player.x = Math.max(12, player.x - 36);
    if (control === "right") player.x = Math.min(WIDTH - player.width - 12, player.x + 36);
    if (control === "jump") jumpQueued = true;
    if (control === "interact") interact();
    draw();
    canvas.focus();
  });
});
document.querySelector("#reset-progress").addEventListener("click", () => {
  clearInput();
  beginTransition();
  visitedRooms.clear();
  try {
    localStorage.removeItem(PROGRESS_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch (error) {
    setStatus("Progress was cleared on screen but the browser could not clear saved data.");
  }
  currentRoom = "hub";
  hubReturn = null;
  player.x = 95;
  player.y = FLOOR_HEIGHTS[0] - player.height;
  player.vx = 0;
  player.vy = 0;
  player.grounded = true;
  player.ridingElevator = false;
  player.outfit = "jacket";
  elevator.floor = 0;
  elevator.targetFloor = 0;
  elevator.y = FLOOR_HEIGHTS[0] - 58;
  elevator.moving = false;
  saveProgress();
  setPanel(
    "Lobby corridor",
    "Explore the corridor and use the elevator to reach each floor.",
    "Visit each room to fill in the tower map."
  );
  setStatus("Tower progress reset.", 0);
  draw();
});
window.addEventListener("resize", resizeCanvas);
window.addEventListener("blur", () => {
  clearInput();
});

loadProgress();
renderRoomList();
restoreSession();
resizeCanvas();
draw();

window.addEventListener("pagehide", saveSession);
window.addEventListener("beforeunload", () => {
  window.cancelAnimationFrame(animationFrame);
});
