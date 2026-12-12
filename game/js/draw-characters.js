(() => {
  "use strict";

  const OUTLINE = "#101820";
  const SKIN = "#d7ad8e";
  const SKIN_SHADOW = "#a87860";
  const HAIR = "#d9b552";
  const HAIR_SHADOW = "#9c7130";
  const HAIR_HIGHLIGHT = "#f4dc87";
  const JACKET = "#34495b";
  const JACKET_SHADOW = "#1f303e";
  const JACKET_LIGHT = "#536879";
  const SHIRT = "#d1d5db";
  const TROUSERS = "#29394a";
  const SHOE = "#d8dee5";

  function roundedRect(context, x, y, width, height, radius) {
    context.beginPath();
    if (typeof context.roundRect === "function") {
      context.roundRect(x, y, width, height, radius);
      return;
    }
    const r = Math.min(radius, width / 2, height / 2);
    context.moveTo(x + r, y);
    context.lineTo(x + width - r, y);
    context.quadraticCurveTo(x + width, y, x + width, y + r);
    context.lineTo(x + width, y + height - r);
    context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    context.lineTo(x + r, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - r);
    context.lineTo(x, y + r);
    context.quadraticCurveTo(x, y, x + r, y);
    context.closePath();
  }

  function fillOutlined(context, fill, lineWidth = 2.5) {
    context.fillStyle = fill;
    context.fill();
    context.lineWidth = lineWidth;
    context.strokeStyle = OUTLINE;
    context.stroke();
  }

  function drawShoe(context, x, y, stride) {
    context.save();
    context.translate(x, y);
    context.rotate(stride * 0.035);
    roundedRect(context, -11, -8, 24, 11, 5);
    fillOutlined(context, SHOE, 2);
    context.fillStyle = "#7b8998";
    context.fillRect(-8, -1, 21, 3);
    context.strokeStyle = "#f5f7fa";
    context.lineWidth = 1.4;
    context.beginPath();
    context.moveTo(-2, -6);
    context.lineTo(3, -3);
    context.moveTo(3, -6);
    context.lineTo(7, -3);
    context.stroke();
    context.restore();
  }

  function drawLeg(context, side, stride, pose) {
    const hipX = side * 8;
    const kneeX = hipX + stride * (side || 1) * 0.65;
    const footX = kneeX + stride * 0.4;
    const kneeY = pose === "kick" && side === 1 ? -24 : -20;
    const footY = pose === "kick" && side === 1 ? -31 : -5;

    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = OUTLINE;
    context.lineWidth = 17;
    context.beginPath();
    context.moveTo(hipX, -39);
    context.lineTo(kneeX, kneeY);
    context.lineTo(footX, footY);
    context.stroke();

    context.strokeStyle = TROUSERS;
    context.lineWidth = 13;
    context.beginPath();
    context.moveTo(hipX, -39);
    context.lineTo(kneeX, kneeY);
    context.lineTo(footX, footY);
    context.stroke();

    context.strokeStyle = "#516176";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(hipX - 4, kneeY - 5);
    context.lineTo(kneeX - 2, kneeY - 1);
    context.stroke();

    if (!(pose === "kick" && side === 1)) drawShoe(context, footX + side * 5, footY, stride);
  }

  function drawTorso(context, pose, breath) {
    context.save();
    context.translate(0, breath);

    context.fillStyle = OUTLINE;
    context.beginPath();
    context.moveTo(-16, -75);
    context.quadraticCurveTo(0, -82, 16, -75);
    context.lineTo(22, -39);
    context.quadraticCurveTo(0, -32, -22, -39);
    context.closePath();
    context.fill();

    const jacketGradient = context.createLinearGradient(-18, -78, 20, -40);
    jacketGradient.addColorStop(0, JACKET_LIGHT);
    jacketGradient.addColorStop(0.42, JACKET);
    jacketGradient.addColorStop(1, JACKET_SHADOW);
    context.fillStyle = jacketGradient;
    context.beginPath();
    context.moveTo(-14, -75);
    context.quadraticCurveTo(-3, -80, 0, -72);
    context.quadraticCurveTo(5, -81, 15, -75);
    context.lineTo(20, -42);
    context.quadraticCurveTo(0, -35, -20, -42);
    context.closePath();
    context.fill();

    context.fillStyle = SHIRT;
    context.beginPath();
    context.moveTo(-6, -75);
    context.lineTo(0, -65);
    context.lineTo(6, -75);
    context.lineTo(4, -43);
    context.lineTo(-4, -43);
    context.closePath();
    context.fill();

    context.strokeStyle = OUTLINE;
    context.lineWidth = 2.2;
    context.beginPath();
    context.moveTo(0, -70);
    context.lineTo(0, -43);
    context.moveTo(-11, -65);
    context.lineTo(-7, -54);
    context.moveTo(12, -65);
    context.lineTo(8, -53);
    context.stroke();

    context.strokeStyle = "#76899a";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(-15, -53);
    context.quadraticCurveTo(-10, -48, -14, -43);
    context.moveTo(15, -54);
    context.quadraticCurveTo(10, -49, 14, -43);
    context.stroke();

    if (pose === "block") {
      context.fillStyle = "#243542";
      roundedRect(context, -12, -70, 24, 14, 5);
      context.fill();
      context.strokeStyle = "#7d91a0";
      context.stroke();
    }

    context.restore();
  }

  function drawArm(context, side, pose, motion) {
    let shoulder = { x: side * 14, y: -68 };
    let elbow = { x: side * 22, y: -52 + motion * 0.15 };
    let hand = { x: side * 22, y: -42 + motion * 0.15 };

    if (pose === "punch" && side === 1) {
      elbow = { x: 27, y: -62 };
      hand = { x: 43 + motion, y: -58 };
    } else if (pose === "special" && side === 1) {
      elbow = { x: 30, y: -67 };
      hand = { x: 44, y: -69 };
    } else if (pose === "block") {
      shoulder = { x: side * 13, y: -68 };
      elbow = { x: side === 1 ? 18 : 8, y: -82 };
      hand = { x: side === 1 ? 12 : 0, y: -93 };
    } else if (pose === "victory") {
      elbow = { x: side * 28, y: -91 };
      hand = { x: side * 27, y: -108 };
    } else if (pose === "dodge" || pose === "defeat") {
      elbow = { x: side * 19, y: -46 };
      hand = { x: side * 11, y: -37 };
    } else if (pose === "kick" && side === 1) {
      elbow = { x: 25, y: -78 };
      hand = { x: 33, y: -88 };
    } else if (pose === "hurt") {
      elbow = { x: side * 9, y: -54 };
      hand = { x: side * 3, y: -44 };
    }

    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = OUTLINE;
    context.lineWidth = 13;
    context.beginPath();
    context.moveTo(shoulder.x, shoulder.y);
    context.lineTo(elbow.x, elbow.y);
    context.lineTo(hand.x, hand.y);
    context.stroke();

    context.strokeStyle = JACKET;
    context.lineWidth = 9;
    context.beginPath();
    context.moveTo(shoulder.x, shoulder.y);
    context.lineTo(elbow.x, elbow.y);
    context.lineTo(hand.x, hand.y);
    context.stroke();

    context.strokeStyle = JACKET_LIGHT;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(shoulder.x + side * 2, shoulder.y + 3);
    context.lineTo(elbow.x + side * 2, elbow.y);
    context.stroke();

    const fist = pose === "punch" || pose === "special" || pose === "block" || pose === "victory";
    context.fillStyle = SKIN;
    context.beginPath();
    context.arc(hand.x, hand.y, fist ? 6.5 : 5.5, 0, Math.PI * 2);
    context.fill();
    context.lineWidth = 1.8;
    context.strokeStyle = OUTLINE;
    context.stroke();
    if (fist) {
      context.strokeStyle = SKIN_SHADOW;
      context.lineWidth = 1.2;
      context.beginPath();
      context.moveTo(hand.x - 3, hand.y + 1);
      context.lineTo(hand.x + 2, hand.y + 1);
      context.stroke();
    }
  }

  function drawHead(context, pose, blink, time) {
    const hurt = pose === "hurt" || pose === "defeat";
    const headTilt = pose === "hurt" ? -0.08 : pose === "victory" ? 0.04 : 0;
    context.save();
    context.translate(0, -91 + (pose === "run" ? Math.sin(time / 60) * 1.5 : 0));
    context.rotate(headTilt);

    context.fillStyle = OUTLINE;
    context.beginPath();
    context.ellipse(0, 0, 18.5, 21, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = SKIN;
    context.beginPath();
    context.ellipse(0, 0, 16.5, 19, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = SKIN_SHADOW;
    context.beginPath();
    context.ellipse(11, 3, 4, 8, 0.25, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = OUTLINE;
    context.beginPath();
    context.ellipse(6.5, 1, 1.8, blink ? 0.8 : 3.2, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(7, 0, 0.8, 0, Math.PI * 2);
    context.fillStyle = "#f5f7fa";
    context.fill();

    context.strokeStyle = hurt ? "#755345" : OUTLINE;
    context.lineWidth = 2;
    context.beginPath();
    if (pose === "victory") {
      context.moveTo(3, 8);
      context.quadraticCurveTo(7, 12, 11, 8);
    } else if (hurt) {
      context.moveTo(4, 10);
      context.quadraticCurveTo(7, 7, 11, 10);
    } else {
      context.moveTo(4, pose === "punch" || pose === "special" ? 9 : 8);
      context.quadraticCurveTo(7, pose === "punch" || pose === "special" ? 7 : 10, 10, 8);
    }
    context.stroke();

    context.strokeStyle = OUTLINE;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(3, -6);
    context.quadraticCurveTo(7, pose === "punch" ? -10 : -8, 11, -6);
    context.stroke();

    context.strokeStyle = SKIN_SHADOW;
    context.lineWidth = 1.2;
    context.beginPath();
    context.moveTo(10, 1);
    context.lineTo(12, 4);
    context.stroke();

    context.restore();
  }

  function drawHair(context, pose, time, reducedMotion) {
    const bounce = reducedMotion ? 0 : pose === "run" ? Math.sin(time / 55) * 2.5 : Math.sin(time / 650) * 1.2;
    context.save();
    context.translate(0, bounce);

    context.fillStyle = OUTLINE;
    context.beginPath();
    context.moveTo(-17, -100);
    context.quadraticCurveTo(-20, -122, 1, -122);
    context.quadraticCurveTo(20, -119, 18, -96);
    context.lineTo(12, -101);
    context.quadraticCurveTo(3, -94, -7, -101);
    context.lineTo(-12, -92);
    context.closePath();
    context.fill();

    const hairGradient = context.createLinearGradient(-15, -120, 17, -94);
    hairGradient.addColorStop(0, HAIR_HIGHLIGHT);
    hairGradient.addColorStop(0.48, HAIR);
    hairGradient.addColorStop(1, HAIR_SHADOW);
    context.fillStyle = hairGradient;
    context.beginPath();
    context.moveTo(-15, -101);
    context.quadraticCurveTo(-17, -119, 1, -120);
    context.quadraticCurveTo(16, -118, 16, -99);
    context.lineTo(10, -103);
    context.quadraticCurveTo(2, -97, -7, -104);
    context.lineTo(-12, -95);
    context.closePath();
    context.fill();

    context.strokeStyle = HAIR_HIGHLIGHT;
    context.lineWidth = 1.8;
    context.beginPath();
    context.moveTo(-10, -113);
    context.quadraticCurveTo(-3, -119, 4, -114);
    context.moveTo(-7, -108);
    context.quadraticCurveTo(1, -113, 9, -107);
    context.moveTo(11, -116);
    context.quadraticCurveTo(17, -110, 14, -103);
    context.stroke();

    context.strokeStyle = HAIR_SHADOW;
    context.lineWidth = 2.3;
    context.beginPath();
    context.moveTo(-14, -100);
    context.quadraticCurveTo(-17, -89, -13, -81);
    context.moveTo(13, -101);
    context.quadraticCurveTo(17, -90, 13, -83);
    context.stroke();
    context.restore();
  }

  function drawCharacter(context, player, time, reducedMotion) {
    context.save();
    const centerX = player.x + player.width / 2;
    const feetY = player.y + player.height;
    const pose = player.state;
    const direction = player.direction || 1;
    const moving = pose === "walk" || pose === "run";
    const cycle = reducedMotion ? 0 : moving ? Math.sin(time / (pose === "run" ? 55 : 85)) : 0;
    const breath = reducedMotion ? 0 : pose === "idle" ? Math.sin(time / 280) * 1.4 : 0;
    const hurtJolt = pose === "hurt" && !reducedMotion ? Math.sin(time / 18) * 3 : 0;
    const squash = pose === "dodge" || pose === "defeat" ? 0.83 : pose === "victory" ? 1.05 : 1;

    context.translate(centerX + hurtJolt, feetY);
    context.scale(direction, squash);

    context.fillStyle = "rgba(0, 0, 0, 0.42)";
    context.beginPath();
    context.ellipse(0, 3, 28, 7, 0, 0, Math.PI * 2);
    context.fill();

    if (pose === "special") {
      const aura = reducedMotion ? 0 : Math.sin(time / 36) * 4;
      context.save();
      context.shadowBlur = 24;
      context.shadowColor = "#22d3ee";
      context.strokeStyle = "rgba(34, 211, 238, 0.72)";
      context.lineWidth = 3;
      context.beginPath();
      context.ellipse(0, -62, 31 + aura, 56 + aura, 0, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    }

    const kickStride = pose === "kick" ? 8 : 0;
    drawLeg(context, -1, cycle * 8, pose);
    drawLeg(context, 1, cycle * 8 + kickStride, pose);
    drawTorso(context, pose, breath);
    drawArm(context, -1, pose, cycle * 5);
    drawArm(context, 1, pose, cycle * 5);
    drawHead(context, pose, Math.floor(time / 1000) % 4 === 3 && time % 1000 < 120, time);
    drawHair(context, pose, time, reducedMotion);

    if ((pose === "punch" || pose === "kick" || pose === "special") && !reducedMotion) {
      context.globalAlpha = 0.2;
      context.strokeStyle = pose === "special" ? "#22d3ee" : "#cbd5e1";
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(22, -61);
      context.quadraticCurveTo(45, -64, 58, -56);
      context.stroke();
      context.globalAlpha = 1;
    }

    context.restore();
  }

  window.drawAdaQuestPlayer = drawCharacter;
})();
