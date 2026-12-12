const OUTLINE = "#101820";
const SKIN = "#d7ad8e";
const HAIR = "#d9b552";
const HAIR_HIGHLIGHT = "#f4dc87";
const JACKET = "#34495b";
const JACKET_SHADOW = "#1f303e";
const CYAN = "#22d3ee";

function strokeSegment(context, points, color, width) {
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  points.slice(1).forEach(([x, y]) => context.lineTo(x, y));
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = OUTLINE;
  context.lineWidth = width + 4;
  context.stroke();
  context.strokeStyle = color;
  context.lineWidth = width;
  context.stroke();
}

function drawHead(context, blink) {
  context.fillStyle = OUTLINE;
  context.beginPath();
  context.ellipse(0, -88, 17, 21, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = SKIN;
  context.beginPath();
  context.ellipse(0, -88, 14.5, 18.5, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = OUTLINE;
  context.beginPath();
  context.ellipse(6, -91, 1.7, blink ? 0.6 : 2.4, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#fff";
  context.beginPath();
  context.arc(6.5, -92, 0.65, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = OUTLINE;
  context.lineWidth = 1.8;
  context.beginPath();
  context.moveTo(2, -79);
  context.quadraticCurveTo(6, -76, 10, -79);
  context.moveTo(3, -96);
  context.quadraticCurveTo(6, -98, 9, -96);
  context.stroke();
}

function drawHair(context, sway) {
  context.save();
  context.translate(0, sway);
  context.fillStyle = OUTLINE;
  context.beginPath();
  context.moveTo(-16, -99);
  context.quadraticCurveTo(-20, -121, 1, -119);
  context.quadraticCurveTo(20, -119, 17, -96);
  context.lineTo(10, -102);
  context.quadraticCurveTo(3, -95, -7, -103);
  context.lineTo(-13, -92);
  context.closePath();
  context.fill();

  const gradient = context.createLinearGradient(-14, -119, 15, -94);
  gradient.addColorStop(0, HAIR_HIGHLIGHT);
  gradient.addColorStop(0.55, HAIR);
  gradient.addColorStop(1, "#9c7130");
  context.fillStyle = gradient;
  context.beginPath();
  context.moveTo(-14, -100);
  context.quadraticCurveTo(-17, -117, 1, -117);
  context.quadraticCurveTo(15, -116, 14, -99);
  context.lineTo(9, -103);
  context.quadraticCurveTo(1, -97, -7, -104);
  context.lineTo(-11, -95);
  context.closePath();
  context.fill();
  context.strokeStyle = HAIR_HIGHLIGHT;
  context.lineWidth = 1.4;
  context.beginPath();
  context.moveTo(-9, -112);
  context.quadraticCurveTo(-2, -117, 5, -112);
  context.moveTo(5, -115);
  context.quadraticCurveTo(12, -112, 12, -105);
  context.stroke();
  context.restore();
}

export function drawAdaTowerPlayer(context, player, time, reducedMotion) {
  const isSecurityUniform = player.outfit === "security";
  const jacket = isSecurityUniform ? "#293747" : JACKET;
  const jacketShadow = isSecurityUniform ? "#17232f" : JACKET_SHADOW;
  const jacketAccent = isSecurityUniform ? "#e879f9" : CYAN;
  const walking = player.state === "walk";
  const cycle = reducedMotion || !walking ? 0 : Math.sin(time / 75) * 5;
  const breathing = reducedMotion ? 0 : Math.sin(time / 330) * 1.1;
  const sway = reducedMotion ? 0 : Math.sin(time / (walking ? 85 : 520)) * (walking ? 1.6 : 0.8);
  const feetY = player.y + player.height;
  context.save();
  context.translate(player.x + player.width / 2, feetY);
  context.scale(player.direction || 1, 1);

  context.fillStyle = "rgba(0, 0, 0, 0.48)";
  context.beginPath();
  context.ellipse(0, 3, 25, 6, 0, 0, Math.PI * 2);
  context.fill();

  strokeSegment(context, [[-7, -38], [-9 + cycle, -20], [-8 + cycle, -5]], "#29394a", 9);
  strokeSegment(context, [[7, -38], [9 - cycle, -20], [8 - cycle, -5]], "#29394a", 9);

  [-8 + cycle, 8 - cycle].forEach((footX) => {
    context.fillStyle = OUTLINE;
    context.beginPath();
    context.moveTo(footX - 5, -10);
    context.quadraticCurveTo(footX - 9, -10, footX - 9, -6);
    context.lineTo(footX - 9, -3);
    context.quadraticCurveTo(footX - 9, 1, footX - 5, 1);
    context.lineTo(footX + 8, 1);
    context.quadraticCurveTo(footX + 12, 1, footX + 12, -3);
    context.lineTo(footX + 12, -6);
    context.quadraticCurveTo(footX + 12, -10, footX + 8, -10);
    context.closePath();
    context.fill();
    context.fillStyle = "#d8dee5";
    context.fillRect(footX - 7, -9, 17, 7);
    context.fillStyle = CYAN;
    context.fillRect(footX - 5, -2, 15, 2);
  });

  context.fillStyle = OUTLINE;
  context.beginPath();
  context.moveTo(-15, -73 + breathing);
  context.quadraticCurveTo(0, -79 + breathing, 15, -73 + breathing);
  context.lineTo(19, -39);
  context.quadraticCurveTo(0, -34, -19, -39);
  context.closePath();
  context.fill();
  context.fillStyle = jacket;
  context.beginPath();
  context.moveTo(-13, -72 + breathing);
  context.quadraticCurveTo(-2, -77 + breathing, 0, -70 + breathing);
  context.quadraticCurveTo(5, -78 + breathing, 13, -72 + breathing);
  context.lineTo(16, -42);
  context.quadraticCurveTo(0, -37, -16, -42);
  context.closePath();
  context.fill();
  context.fillStyle = jacketShadow;
  context.beginPath();
  context.moveTo(0, -69 + breathing);
  context.lineTo(12, -72 + breathing);
  context.lineTo(15, -42);
  context.lineTo(0, -40);
  context.closePath();
  context.fill();
  context.strokeStyle = jacketAccent;
  context.lineWidth = 1.6;
  context.beginPath();
  context.moveTo(-12, -58);
  context.lineTo(-15, -44);
  context.moveTo(12, -58);
  context.lineTo(15, -44);
  context.stroke();
  if (isSecurityUniform) {
    context.fillStyle = "#e5e7eb";
    context.fillRect(3, -64 + breathing, 8, 6);
    context.fillStyle = jacketAccent;
    context.fillRect(-18, -55, 10, 4);
    context.fillRect(8, -55, 10, 4);
  }

  strokeSegment(context, [[-13, -66], [-20 - cycle * 0.35, -51], [-20 - cycle * 0.5, -43]], jacket, 6);
  strokeSegment(context, [[13, -66], [20 + cycle * 0.35, -51], [20 + cycle * 0.5, -43]], jacket, 6);
  context.fillStyle = SKIN;
  context.beginPath();
  context.arc(-20 - cycle * 0.5, -42, 4, 0, Math.PI * 2);
  context.arc(20 + cycle * 0.5, -42, 4, 0, Math.PI * 2);
  context.fill();

  drawHead(context, !reducedMotion && Math.floor(time / 1000) % 4 === 3 && time % 1000 < 120);
  drawHair(context, sway);
  context.restore();
}
