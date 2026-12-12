import { drawAdaTowerPlayer } from "./draw-explorer.js";

const canvas = document.querySelector("#tower-canvas");
const context = canvas.getContext("2d");
const startButton = document.querySelector("#start-button");
const statusText = document.querySelector("#tower-status");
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
  state: "idle"
};

const input = { left: false, right: false, jump: false };
let active = false;
let lastFrame = 0;
let animationFrame = 0;
let elapsed = 0;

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
    context.fillStyle = "#11151f";
    context.fillRect(door.x, floorY - 74, 62, 74);
    context.strokeStyle = isNear ? "#22d3ee" : "#6f557d";
    context.lineWidth = 2;
    context.strokeRect(door.x, floorY - 74, 62, 74);
    context.fillStyle = "rgba(232, 121, 249, 0.08)";
    context.fillRect(door.x + 6, floorY - 68, 50, 62);
    context.fillStyle = "#e7dff0";
    context.font = "700 7px Inter, sans-serif";
    context.textAlign = "center";
    context.fillText(door.label, door.x + 31, floorY - 12);
    context.fillStyle = isNear ? "#22d3ee" : "#e879f9";
    context.beginPath();
    context.arc(door.x + 51, floorY - 39, 3, 0, Math.PI * 2);
    context.fill();
    if (isNear) {
      context.font = "700 11px Inter, sans-serif";
      context.fillStyle = "#f4efff";
      context.fillText("E  OPEN", door.x + 31, floorY - 86);
    }
  });
}

function draw() {
  context.clearRect(0, 0, WIDTH, HEIGHT);
  drawCity();
  drawFloor();
  drawDoors();
  drawElevator();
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
    return;
  }
  const nextY = oldY + Math.sign(difference) * Math.min(3, Math.abs(difference));
  const carried = player.grounded
    && Math.abs(player.x + player.width / 2 - (elevator.x + elevator.width / 2)) < 33
    && Math.abs(player.y + player.height - (oldY + 56)) < 5;
  if (carried) player.y += nextY - oldY;
  elevator.y = nextY;
}

function update() {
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

  if (isNearElevator()) {
    statusText.textContent = "Press E to ride the elevator. Use Up or W for the next floor.";
  } else {
    statusText.textContent = "Explore the lobby. The room doors are closed for now.";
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
  const door = doors.find((item) => {
    const floorY = FLOOR_HEIGHTS[item.floor];
    return Math.abs(player.x + player.width / 2 - (item.x + 31)) < 70
      && Math.abs(player.y + player.height - floorY) < 30;
  });
  if (door) {
    statusText.textContent = `${door.label} door is not connected yet.`;
    return;
  }
  if (!isNearElevator() || elevator.moving) return;
  const upward = input.jump;
  elevator.targetFloor = (elevator.floor + (upward ? 1 : 2)) % FLOOR_HEIGHTS.length;
  elevator.moving = true;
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

resizeCanvas();
draw();

window.addEventListener("beforeunload", () => {
  window.cancelAnimationFrame(animationFrame);
});
