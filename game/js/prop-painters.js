// Prop painters: the shared cast of Double Take — cats, stalls, boats,
// lanterns, snowmen and friends — each drawn from flat shapes with a soft
// ink outline. Every prop takes a main colour, an accent, a flip flag and
// an optional extra detail, which is exactly what the twin quietly changes.

const INK = 'rgba(32,22,54,0.38)';

export function paintCircle(ctx, x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function paintRoundedRect(ctx, x, y, width, height, radius, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function paintTriangle(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function paintEllipse(ctx, x, y, radiusX, radiusY, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function paintExtraDetail(ctx, x, y, size, accent) {
  // The "extra stripe" difference: a bold band plus a dot, easy to ring
  // once spotted, easy to miss while scanning a busy scene.
  paintRoundedRect(ctx, x - size * 0.34, y - size * 0.07, size * 0.68, size * 0.14, size * 0.06, accent);
  paintCircle(ctx, x, y + size * 0.24, size * 0.09, accent);
}

function paintCat(ctx, x, y, s, color, accent, flip) {
  const dir = flip ? -1 : 1;
  paintEllipse(ctx, x, y + s * 0.22, s * 0.34, s * 0.26, color); // body
  paintCircle(ctx, x + dir * s * 0.16, y - s * 0.14, s * 0.24, color); // head
  paintTriangle(ctx, x + dir * s * 0.02, y - s * 0.3, x + dir * s * 0.1, y - s * 0.52, x + dir * s * 0.2, y - s * 0.32, color);
  paintTriangle(ctx, x + dir * s * 0.22, y - s * 0.34, x + dir * s * 0.34, y - s * 0.52, x + dir * s * 0.38, y - s * 0.26, color);
  ctx.beginPath(); // tail curling up
  ctx.arc(x - dir * s * 0.36, y + s * 0.05, s * 0.2, Math.PI * 0.4, Math.PI * 1.5, dir < 0);
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.11;
  ctx.stroke();
  paintCircle(ctx, x + dir * s * 0.1, y - s * 0.16, s * 0.035, '#241a3d'); // eyes
  paintCircle(ctx, x + dir * s * 0.24, y - s * 0.16, s * 0.035, '#241a3d');
  ctx.beginPath(); // whiskers, because a café cat insists
  for (const dy of [-0.04, 0.02]) {
    ctx.moveTo(x + dir * s * 0.3, y + s * dy);
    ctx.lineTo(x + dir * s * 0.48, y + s * (dy - 0.03));
    ctx.moveTo(x + dir * s * 0.04, y + s * dy);
    ctx.lineTo(x - dir * s * 0.14, y + s * (dy - 0.03));
  }
  ctx.strokeStyle = 'rgba(36,26,61,0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  paintRoundedRect(ctx, x + dir * s * 0.02, y + s * 0.02, s * 0.28, s * 0.09, s * 0.04, accent); // collar
}

function paintTree(ctx, x, y, s, color, accent) {
  paintRoundedRect(ctx, x - s * 0.07, y + s * 0.08, s * 0.14, s * 0.42, s * 0.05, '#7a4a2b');
  paintCircle(ctx, x, y - s * 0.18, s * 0.34, color);
  paintCircle(ctx, x - s * 0.26, y + s * 0.02, s * 0.24, color);
  paintCircle(ctx, x + s * 0.26, y + s * 0.02, s * 0.24, color);
  paintCircle(ctx, x - s * 0.14, y - s * 0.24, s * 0.07, accent); // fruit
  paintCircle(ctx, x + s * 0.18, y - s * 0.05, s * 0.07, accent);
  paintCircle(ctx, x + s * 0.02, y + s * 0.12, s * 0.07, accent);
}

function paintPine(ctx, x, y, s, color, accent) {
  paintRoundedRect(ctx, x - s * 0.06, y + s * 0.3, s * 0.12, s * 0.22, s * 0.04, '#6b4226');
  paintTriangle(ctx, x, y - s * 0.55, x - s * 0.26, y - s * 0.05, x + s * 0.26, y - s * 0.05, color);
  paintTriangle(ctx, x, y - s * 0.3, x - s * 0.36, y + s * 0.22, x + s * 0.36, y + s * 0.22, color);
  paintTriangle(ctx, x, y - s * 0.02, x - s * 0.44, y + s * 0.46, x + s * 0.44, y + s * 0.46, color);
  paintCircle(ctx, x - s * 0.16, y + s * 0.18, s * 0.06, accent); // baubles
  paintCircle(ctx, x + s * 0.2, y + s * 0.32, s * 0.06, accent);
  paintCircle(ctx, x, y - s * 0.58, s * 0.07, accent); // topper
}

function paintFlower(ctx, x, y, s, color, accent) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.5);
  ctx.quadraticCurveTo(x + s * 0.08, y + s * 0.15, x, y - s * 0.05);
  ctx.strokeStyle = '#3e8e4f';
  ctx.lineWidth = s * 0.07;
  ctx.stroke();
  paintEllipse(ctx, x - s * 0.16, y + s * 0.3, s * 0.15, s * 0.07, '#4caf6d');
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    paintCircle(ctx, x + Math.cos(angle) * s * 0.2, y - s * 0.22 + Math.sin(angle) * s * 0.2, s * 0.15, color);
  }
  paintCircle(ctx, x, y - s * 0.22, s * 0.13, accent);
}

function paintLamp(ctx, x, y, s, color, accent) {
  paintRoundedRect(ctx, x - s * 0.045, y - s * 0.1, s * 0.09, s * 0.6, s * 0.04, '#3a3358');
  paintCircle(ctx, x, y - s * 0.28, s * 0.3, 'rgba(255,214,120,0.35)'); // glow
  paintCircle(ctx, x, y - s * 0.28, s * 0.17, color);
  paintTriangle(ctx, x, y - s * 0.58, x - s * 0.24, y - s * 0.38, x + s * 0.24, y - s * 0.38, accent);
  paintRoundedRect(ctx, x - s * 0.16, y + s * 0.48, s * 0.32, s * 0.08, s * 0.03, '#3a3358');
}

function paintHouse(ctx, x, y, s, color, accent) {
  paintRoundedRect(ctx, x - s * 0.34, y - s * 0.05, s * 0.68, s * 0.55, s * 0.04, color);
  paintTriangle(ctx, x, y - s * 0.52, x - s * 0.46, y - s * 0.02, x + s * 0.46, y - s * 0.02, accent);
  paintRoundedRect(ctx, x - s * 0.1, y + s * 0.14, s * 0.2, s * 0.36, s * 0.08, '#5b3a29'); // door
  paintRoundedRect(ctx, x - s * 0.28, y + s * 0.08, s * 0.16, s * 0.16, s * 0.03, '#ffe9a8'); // windows
  paintRoundedRect(ctx, x + s * 0.13, y + s * 0.08, s * 0.16, s * 0.16, s * 0.03, '#ffe9a8');
  paintCircle(ctx, x, y - s * 0.24, s * 0.08, '#ffe9a8'); // attic round window
}

function paintStall(ctx, x, y, s, color, accent) {
  paintRoundedRect(ctx, x - s * 0.4, y + s * 0.08, s * 0.8, s * 0.42, s * 0.04, '#8a5a33'); // counter
  for (let i = 0; i < 5; i += 1) {
    paintCircle(ctx, x - s * 0.3 + i * s * 0.15, y + s * 0.02, s * 0.09, i % 2 ? accent : color); // produce
  }
  paintRoundedRect(ctx, x - s * 0.44, y - s * 0.42, s * 0.07, s * 0.55, s * 0.03, '#6b4226');
  paintRoundedRect(ctx, x + s * 0.37, y - s * 0.42, s * 0.07, s * 0.55, s * 0.03, '#6b4226');
  for (let i = 0; i < 6; i += 1) {
    // striped awning
    paintTriangle(
      ctx,
      x - s * 0.5 + i * s * 0.167, y - s * 0.18,
      x - s * 0.5 + (i + 0.5) * s * 0.167, y - s * 0.52,
      x - s * 0.5 + (i + 1) * s * 0.167, y - s * 0.18,
      i % 2 ? '#fff6e8' : color,
    );
  }
}

function paintBoat(ctx, x, y, s, color, accent, flip) {
  const dir = flip ? -1 : 1;
  paintTriangle(ctx, x, y - s * 0.52, x, y + s * 0.02, x + dir * s * 0.36, y + s * 0.02, '#fff6e8'); // sail
  paintTriangle(ctx, x - dir * s * 0.04, y - s * 0.4, x - dir * s * 0.04, y + s * 0.02, x - dir * s * 0.3, y + s * 0.02, accent);
  paintRoundedRect(ctx, x - s * 0.03, y - s * 0.56, s * 0.06, s * 0.66, s * 0.03, '#6b4226'); // mast
  paintTriangle(ctx, x, y - s * 0.56, x + dir * s * 0.22, y - s * 0.48, x, y - s * 0.4, accent); // pennant
  ctx.beginPath(); // hull
  ctx.moveTo(x - s * 0.48, y + s * 0.1);
  ctx.lineTo(x + s * 0.48, y + s * 0.1);
  ctx.lineTo(x + s * 0.32, y + s * 0.42);
  ctx.lineTo(x - s * 0.32, y + s * 0.42);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  paintCircle(ctx, x - s * 0.18, y + s * 0.24, s * 0.06, '#ffe9a8'); // portholes
  paintCircle(ctx, x + s * 0.18, y + s * 0.24, s * 0.06, '#ffe9a8');
}

function paintLighthouse(ctx, x, y, s, color, accent) {
  for (let i = 0; i < 4; i += 1) {
    const width = s * (0.34 - i * 0.035);
    paintRoundedRect(ctx, x - width / 2, y + s * 0.42 - (i + 1) * s * 0.21, width, s * 0.21, s * 0.03, i % 2 ? '#fff6e8' : color);
  }
  paintRoundedRect(ctx, x - s * 0.14, y - s * 0.56, s * 0.28, s * 0.16, s * 0.04, '#ffe9a8'); // lamp room
  paintTriangle(ctx, x, y - s * 0.74, x - s * 0.2, y - s * 0.54, x + s * 0.2, y - s * 0.54, accent);
  ctx.beginPath(); // light beam
  ctx.moveTo(x + s * 0.14, y - s * 0.48);
  ctx.lineTo(x + s * 0.72, y - s * 0.66);
  ctx.lineTo(x + s * 0.72, y - s * 0.3);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,233,168,0.4)';
  ctx.fill();
}

function paintCup(ctx, x, y, s, color, accent) {
  ctx.beginPath(); // steam curls
  ctx.arc(x - s * 0.12, y - s * 0.34, s * 0.1, Math.PI * 0.2, Math.PI * 1.4);
  ctx.arc(x + s * 0.14, y - s * 0.4, s * 0.1, Math.PI * 0.2, Math.PI * 1.4);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = s * 0.05;
  ctx.stroke();
  paintRoundedRect(ctx, x - s * 0.34, y - s * 0.16, s * 0.62, s * 0.48, s * 0.1, color);
  ctx.beginPath(); // handle
  ctx.arc(x + s * 0.36, y + s * 0.08, s * 0.16, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.09;
  ctx.stroke();
  paintEllipse(ctx, x - s * 0.03, y - s * 0.16, s * 0.3, s * 0.08, '#6b4226'); // coffee
  paintCircle(ctx, x - s * 0.03, y + s * 0.1, s * 0.11, accent); // paw badge
  paintEllipse(ctx, x - s * 0.03, y + s * 0.44, s * 0.42, s * 0.09, '#fff6e8'); // saucer
}

function paintCake(ctx, x, y, s, color, accent) {
  paintRoundedRect(ctx, x - s * 0.4, y + s * 0.05, s * 0.8, s * 0.36, s * 0.05, color);
  paintRoundedRect(ctx, x - s * 0.3, y - s * 0.24, s * 0.6, s * 0.3, s * 0.05, accent);
  for (let i = 0; i < 4; i += 1) {
    paintCircle(ctx, x - s * 0.24 + i * s * 0.16, y - s * 0.3, s * 0.07, '#e63950'); // cherries
  }
  paintRoundedRect(ctx, x - s * 0.035, y - s * 0.52, s * 0.07, s * 0.2, s * 0.03, '#fff6e8'); // candle
  paintEllipse(ctx, x, y - s * 0.58, s * 0.05, s * 0.09, '#ffb340'); // flame
  paintEllipse(ctx, x, y + s * 0.47, s * 0.48, s * 0.08, '#fff6e8'); // plate
}

function paintBalloon(ctx, x, y, s, color, accent) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.28);
  ctx.quadraticCurveTo(x + s * 0.14, y + s * 0.42, x - s * 0.05, y + s * 0.58);
  ctx.strokeStyle = 'rgba(40,30,70,0.6)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  paintEllipse(ctx, x, y - s * 0.12, s * 0.32, s * 0.4, color);
  paintEllipse(ctx, x - s * 0.12, y - s * 0.28, s * 0.1, s * 0.16, 'rgba(255,255,255,0.45)'); // shine
  paintTriangle(ctx, x - s * 0.07, y + s * 0.3, x + s * 0.07, y + s * 0.3, x, y + s * 0.18, accent);
}

function paintStar(ctx, x, y, s, color, accent) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 ? s * 0.2 : s * 0.46;
    const angle = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  paintCircle(ctx, x, y, s * 0.1, accent);
}

function paintMushroom(ctx, x, y, s, color, accent) {
  paintRoundedRect(ctx, x - s * 0.16, y - s * 0.02, s * 0.32, s * 0.5, s * 0.12, '#fff1d6'); // stem
  ctx.beginPath(); // cap
  ctx.arc(x, y, s * 0.48, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  paintCircle(ctx, x - s * 0.22, y - s * 0.24, s * 0.09, accent); // spots
  paintCircle(ctx, x + s * 0.14, y - s * 0.36, s * 0.11, accent);
  paintCircle(ctx, x + s * 0.32, y - s * 0.12, s * 0.07, accent);
  paintRoundedRect(ctx, x - s * 0.08, y + s * 0.2, s * 0.16, s * 0.28, s * 0.07, '#7a4a2b'); // door
  paintCircle(ctx, x + s * 0.2, y + s * 0.16, s * 0.06, '#ffe9a8'); // window
}

function paintSnowman(ctx, x, y, s, color, accent) {
  paintCircle(ctx, x, y + s * 0.3, s * 0.34, '#ffffff');
  paintCircle(ctx, x, y - s * 0.18, s * 0.24, '#ffffff');
  paintTriangle(ctx, x + s * 0.04, y - s * 0.2, x + s * 0.42, y - s * 0.13, x + s * 0.04, y - s * 0.08, '#ff8c42'); // carrot
  paintCircle(ctx, x - s * 0.09, y - s * 0.26, s * 0.035, '#241a3d');
  paintCircle(ctx, x + s * 0.1, y - s * 0.26, s * 0.035, '#241a3d');
  paintRoundedRect(ctx, x - s * 0.2, y - s * 0.52, s * 0.4, s * 0.09, s * 0.04, color); // hat brim
  paintRoundedRect(ctx, x - s * 0.14, y - s * 0.78, s * 0.28, s * 0.28, s * 0.04, color); // hat top
  paintRoundedRect(ctx, x - s * 0.22, y - s * 0.02, s * 0.44, s * 0.12, s * 0.05, accent); // scarf
  paintCircle(ctx, x, y + s * 0.24, s * 0.045, '#241a3d'); // buttons
  paintCircle(ctx, x, y + s * 0.4, s * 0.045, '#241a3d');
}

function paintGift(ctx, x, y, s, color, accent) {
  paintRoundedRect(ctx, x - s * 0.34, y - s * 0.08, s * 0.68, s * 0.54, s * 0.05, color);
  paintRoundedRect(ctx, x - s * 0.4, y - s * 0.24, s * 0.8, s * 0.18, s * 0.05, accent); // lid
  paintRoundedRect(ctx, x - s * 0.07, y - s * 0.24, s * 0.14, s * 0.7, s * 0.03, accent); // ribbon
  paintEllipse(ctx, x - s * 0.14, y - s * 0.36, s * 0.14, s * 0.09, accent); // bow
  paintEllipse(ctx, x + s * 0.14, y - s * 0.36, s * 0.14, s * 0.09, accent);
}

function paintFlag(ctx, x, y, s, color, accent, flip) {
  const dir = flip ? -1 : 1;
  paintRoundedRect(ctx, x - s * 0.035, y - s * 0.52, s * 0.07, s * 1.04, s * 0.03, '#6b4226');
  ctx.beginPath(); // waving flag
  ctx.moveTo(x, y - s * 0.52);
  ctx.quadraticCurveTo(x + dir * s * 0.3, y - s * 0.62, x + dir * s * 0.52, y - s * 0.44);
  ctx.quadraticCurveTo(x + dir * s * 0.3, y - s * 0.3, x, y - s * 0.2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  paintCircle(ctx, x + dir * s * 0.24, y - s * 0.4, s * 0.09, accent);
}

function paintUmbrella(ctx, x, y, s, color, accent) {
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.05);
  ctx.lineTo(x, y + s * 0.42);
  ctx.arc(x + s * 0.1, y + s * 0.42, s * 0.1, Math.PI, 0, true);
  ctx.strokeStyle = '#5b3a29';
  ctx.lineWidth = s * 0.06;
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) {
    const start = Math.PI + (i / 5) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.05);
    ctx.arc(x, y - s * 0.05, s * 0.52, start, start + Math.PI / 5);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#fff6e8' : color;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  paintCircle(ctx, x, y - s * 0.6, s * 0.06, accent);
}

function paintFish(ctx, x, y, s, color, accent, flip) {
  const dir = flip ? -1 : 1;
  paintEllipse(ctx, x, y, s * 0.42, s * 0.24, color);
  paintTriangle(ctx, x - dir * s * 0.36, y, x - dir * s * 0.62, y - s * 0.26, x - dir * s * 0.62, y + s * 0.26, accent);
  paintTriangle(ctx, x - dir * s * 0.05, y - s * 0.2, x + dir * s * 0.12, y - s * 0.42, x + dir * s * 0.2, y - s * 0.16, accent);
  paintCircle(ctx, x + dir * s * 0.24, y - s * 0.05, s * 0.05, '#241a3d');
  ctx.beginPath(); // gill curve
  ctx.arc(x + dir * s * 0.12, y, s * 0.16, -Math.PI * 0.4, Math.PI * 0.4, dir < 0);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  paintCircle(ctx, x + dir * s * 0.52, y - s * 0.3, s * 0.06, 'rgba(190,230,255,0.9)'); // bubble
  paintCircle(ctx, x + dir * s * 0.64, y - s * 0.48, s * 0.045, 'rgba(190,230,255,0.9)');
}

function paintBird(ctx, x, y, s, color, accent, flip) {
  const dir = flip ? -1 : 1;
  paintEllipse(ctx, x, y + s * 0.08, s * 0.34, s * 0.26, color);
  paintCircle(ctx, x + dir * s * 0.26, y - s * 0.16, s * 0.19, color);
  paintTriangle(ctx, x + dir * s * 0.42, y - s * 0.18, x + dir * s * 0.64, y - s * 0.1, x + dir * s * 0.42, y - s * 0.04, '#ffb340');
  paintEllipse(ctx, x - dir * s * 0.04, y + s * 0.06, s * 0.2, s * 0.13, accent); // wing
  paintTriangle(ctx, x - dir * s * 0.3, y + s * 0.02, x - dir * s * 0.58, y - s * 0.14, x - dir * s * 0.52, y + s * 0.2, accent);
  paintCircle(ctx, x + dir * s * 0.3, y - s * 0.2, s * 0.04, '#241a3d');
  paintRoundedRect(ctx, x - s * 0.12, y + s * 0.32, s * 0.05, s * 0.18, s * 0.02, '#ff8c42');
  paintRoundedRect(ctx, x + s * 0.06, y + s * 0.32, s * 0.05, s * 0.18, s * 0.02, '#ff8c42');
}

function paintLantern(ctx, x, y, s, color, accent) {
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.62);
  ctx.lineTo(x, y - s * 0.34);
  ctx.strokeStyle = 'rgba(40,30,70,0.7)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  paintCircle(ctx, x, y, s * 0.42, 'rgba(255,190,90,0.3)'); // glow
  paintEllipse(ctx, x, y, s * 0.3, s * 0.36, color);
  for (const offset of [-0.18, 0, 0.18]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(offset) * s + s * 0.06, s * 0.36, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(90,40,20,0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  paintRoundedRect(ctx, x - s * 0.14, y - s * 0.42, s * 0.28, s * 0.1, s * 0.04, accent);
  paintRoundedRect(ctx, x - s * 0.14, y + s * 0.32, s * 0.28, s * 0.1, s * 0.04, accent);
  ctx.beginPath(); // tassel
  ctx.moveTo(x, y + s * 0.42);
  ctx.lineTo(x, y + s * 0.62);
  ctx.strokeStyle = accent;
  ctx.lineWidth = s * 0.06;
  ctx.stroke();
}

function paintWheel(ctx, x, y, s, color, accent) {
  ctx.beginPath();
  ctx.arc(x, y - s * 0.08, s * 0.46, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.06;
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const px = x + Math.cos(angle) * s * 0.46;
    const py = y - s * 0.08 + Math.sin(angle) * s * 0.46;
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.08);
    ctx.lineTo(px, py);
    ctx.strokeStyle = 'rgba(255,246,232,0.8)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    paintRoundedRect(ctx, px - s * 0.09, py - s * 0.02, s * 0.18, s * 0.15, s * 0.05, i % 2 ? accent : color); // cabin
  }
  paintCircle(ctx, x, y - s * 0.08, s * 0.09, accent);
  paintTriangle(ctx, x, y - s * 0.02, x - s * 0.3, y + s * 0.52, x + s * 0.3, y + s * 0.52, 'rgba(58,51,88,0.85)');
}

function paintBook(ctx, x, y, s, color, accent, flip) {
  const dir = flip ? -1 : 1;
  paintRoundedRect(ctx, x - s * 0.3, y - s * 0.42, s * 0.6, s * 0.84, s * 0.06, color);
  paintRoundedRect(ctx, x - s * 0.3 + (dir > 0 ? s * 0.08 : 0), y - s * 0.34, s * 0.44, s * 0.68, s * 0.04, '#fff6e8');
  paintStar(ctx, x + dir * s * 0.02, y - s * 0.08, s * 0.34, accent, '#fff6e8');
  paintRoundedRect(ctx, x - s * 0.16, y + s * 0.18, s * 0.32, s * 0.06, s * 0.03, accent);
  paintRoundedRect(ctx, x - s * 0.16, y + s * 0.3, s * 0.24, s * 0.06, s * 0.03, accent);
}

function paintCactus(ctx, x, y, s, color, accent) {
  paintRoundedRect(ctx, x - s * 0.13, y - s * 0.52, s * 0.26, s * 1.04, s * 0.13, color);
  // Arms: out, then up, with rounded elbows.
  paintRoundedRect(ctx, x - s * 0.42, y - s * 0.08, s * 0.3, s * 0.16, s * 0.08, color);
  paintRoundedRect(ctx, x - s * 0.46, y - s * 0.42, s * 0.18, s * 0.42, s * 0.09, color);
  paintRoundedRect(ctx, x + s * 0.12, y + s * 0.08, s * 0.3, s * 0.16, s * 0.08, color);
  paintRoundedRect(ctx, x + s * 0.28, y - s * 0.24, s * 0.18, s * 0.4, s * 0.09, color);
  ctx.beginPath(); // rib lines down the trunk
  for (const dx of [-0.05, 0.05]) {
    ctx.moveTo(x + s * dx, y - s * 0.44);
    ctx.lineTo(x + s * dx, y + s * 0.44);
  }
  ctx.strokeStyle = 'rgba(10,60,40,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) { // blossom crown
    const angle = (i / 5) * Math.PI * 2;
    paintCircle(ctx, x + Math.cos(angle) * s * 0.11, y - s * 0.56 + Math.sin(angle) * s * 0.07,
      s * 0.075, accent);
  }
  paintCircle(ctx, x, y - s * 0.56, s * 0.06, '#fff6e8');
  paintEllipse(ctx, x, y + s * 0.54, s * 0.34, s * 0.07, 'rgba(120,64,28,0.35)');
}

function paintPyramid(ctx, x, y, s, color, accent) {
  paintTriangle(ctx, x, y - s * 0.52, x - s * 0.56, y + s * 0.48, x + s * 0.56, y + s * 0.48, color);
  paintTriangle(ctx, x, y - s * 0.52, x, y + s * 0.48, x + s * 0.56, y + s * 0.48, accent);
  paintTriangle(ctx, x, y - s * 0.52, x - s * 0.13, y - s * 0.28, x + s * 0.13, y - s * 0.28, '#ffd166');
  ctx.beginPath(); // stone courses
  for (let i = 1; i <= 3; i += 1) {
    const t = i / 4;
    const half = s * 0.56 * t;
    const courseY = y - s * 0.52 + s * t;
    ctx.moveTo(x - half, courseY);
    ctx.lineTo(x + half, courseY);
  }
  ctx.strokeStyle = 'rgba(90,44,20,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  paintRoundedRect(ctx, x - s * 0.08, y + s * 0.2, s * 0.16, s * 0.28, s * 0.06, '#4a2c14'); // doorway
  paintCircle(ctx, x, y + s * 0.14, s * 0.045, '#ffd166');
}

function paintPalm(ctx, x, y, s, color, accent, flip) {
  const dir = flip ? -1 : 1;
  ctx.beginPath(); // curved trunk with ring marks
  ctx.moveTo(x, y + s * 0.54);
  ctx.quadraticCurveTo(x + dir * s * 0.1, y, x + dir * s * 0.26, y - s * 0.34);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = s * 0.13;
  ctx.lineCap = 'round';
  ctx.stroke();
  const crownX = x + dir * s * 0.26;
  const crownY = y - s * 0.36;
  for (let i = 0; i < 6; i += 1) { // fronds fanning out and drooping
    const angle = Math.PI * (0.08 + i * 0.17);
    const reach = s * 0.58;
    ctx.beginPath();
    ctx.moveTo(crownX, crownY);
    ctx.quadraticCurveTo(
      crownX + Math.cos(angle) * reach * 0.6, crownY - Math.sin(angle) * reach * 0.72,
      crownX + Math.cos(angle) * reach, crownY - Math.sin(angle) * reach * 0.34 + s * 0.16,
    );
    ctx.strokeStyle = color;
    ctx.lineWidth = s * 0.075;
    ctx.stroke();
  }
  paintCircle(ctx, crownX - s * 0.09, crownY + s * 0.07, s * 0.09, accent); // coconuts
  paintCircle(ctx, crownX + s * 0.08, crownY + s * 0.1, s * 0.09, accent);
  paintEllipse(ctx, x, y + s * 0.56, s * 0.3, s * 0.06, 'rgba(120,64,28,0.3)');
}

function paintRocket(ctx, x, y, s, color, accent, flip) {
  const dir = flip ? -1 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(dir * 0.5); // leaning into the launch
  paintEllipse(ctx, 0, -s * 0.08, s * 0.24, s * 0.5, '#fff6e8'); // hull
  paintTriangle(ctx, 0, -s * 0.72, -s * 0.2, -s * 0.34, s * 0.2, -s * 0.34, color); // nose
  paintCircle(ctx, 0, -s * 0.14, s * 0.13, '#00bbf9'); // porthole
  paintCircle(ctx, -s * 0.04, -s * 0.18, s * 0.045, '#eaf9ff');
  paintRoundedRect(ctx, -s * 0.24, s * 0.14, s * 0.48, s * 0.11, s * 0.05, accent); // waistband
  paintTriangle(ctx, -s * 0.2, s * 0.08, -s * 0.46, s * 0.46, -s * 0.16, s * 0.42, color); // fins
  paintTriangle(ctx, s * 0.2, s * 0.08, s * 0.46, s * 0.46, s * 0.16, s * 0.42, color);
  paintTriangle(ctx, 0, s * 0.78, -s * 0.15, s * 0.4, s * 0.15, s * 0.4, '#ffb340'); // flame
  paintTriangle(ctx, 0, s * 0.62, -s * 0.08, s * 0.4, s * 0.08, s * 0.4, '#ff8c42');
  ctx.restore();
  paintCircle(ctx, x - dir * s * 0.42, y + s * 0.52, s * 0.1, 'rgba(255,246,232,0.75)'); // smoke puffs
  paintCircle(ctx, x - dir * s * 0.58, y + s * 0.62, s * 0.14, 'rgba(255,246,232,0.55)');
}

function paintPlanet(ctx, x, y, s, color, accent) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.3);
  ctx.beginPath(); // back of the ring
  ctx.ellipse(0, 0, s * 0.62, s * 0.19, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = accent;
  ctx.lineWidth = s * 0.11;
  ctx.stroke();
  ctx.restore();
  paintCircle(ctx, x, y, s * 0.36, color);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, s * 0.36, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,246,232,0.4)';
  ctx.fillRect(x - s * 0.36, y - s * 0.2, s * 0.72, s * 0.12); // cloud bands
  ctx.fillRect(x - s * 0.36, y + s * 0.06, s * 0.72, s * 0.1);
  paintEllipse(ctx, x + s * 0.14, y + s * 0.14, s * 0.13, s * 0.08, accent); // storm spot
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.3);
  ctx.beginPath(); // front of the ring
  ctx.ellipse(0, 0, s * 0.62, s * 0.19, 0, 0, Math.PI);
  ctx.strokeStyle = accent;
  ctx.lineWidth = s * 0.11;
  ctx.stroke();
  ctx.restore();
  paintCircle(ctx, x + s * 0.52, y - s * 0.44, s * 0.09, '#e8e4f5'); // moonlet
}

function paintTelescope(ctx, x, y, s, color, accent, flip) {
  const dir = flip ? -1 : 1;
  ctx.save();
  ctx.translate(x, y - s * 0.12);
  ctx.rotate(dir * -0.62); // tube aimed up at the good stars
  paintRoundedRect(ctx, -s * 0.52, -s * 0.13, s * 1.04, s * 0.26, s * 0.1, color);
  paintRoundedRect(ctx, s * 0.34, -s * 0.17, s * 0.2, s * 0.34, s * 0.06, accent); // objective bell
  paintCircle(ctx, s * 0.44, 0, s * 0.1, '#bfe9ff'); // lens glint
  paintRoundedRect(ctx, -s * 0.62, -s * 0.07, s * 0.14, s * 0.14, s * 0.05, '#3a3358'); // eyepiece
  paintRoundedRect(ctx, -s * 0.1, -s * 0.16, s * 0.12, s * 0.32, s * 0.04, accent); // collar
  ctx.restore();
  ctx.beginPath(); // tripod legs
  ctx.moveTo(x, y - s * 0.02);
  ctx.lineTo(x - s * 0.34, y + s * 0.54);
  ctx.moveTo(x, y - s * 0.02);
  ctx.lineTo(x + s * 0.06, y + s * 0.54);
  ctx.moveTo(x, y - s * 0.02);
  ctx.lineTo(x + s * 0.4, y + s * 0.54);
  ctx.strokeStyle = '#3a3358';
  ctx.lineWidth = s * 0.07;
  ctx.lineCap = 'round';
  ctx.stroke();
  paintCircle(ctx, x, y - s * 0.02, s * 0.08, accent); // mount hub
}

const PROP_PAINTERS = {
  cat: paintCat,
  tree: paintTree,
  pine: paintPine,
  flower: paintFlower,
  lamp: paintLamp,
  house: paintHouse,
  stall: paintStall,
  boat: paintBoat,
  lighthouse: paintLighthouse,
  cup: paintCup,
  cake: paintCake,
  balloon: paintBalloon,
  star: paintStar,
  mushroom: paintMushroom,
  snowman: paintSnowman,
  gift: paintGift,
  flag: paintFlag,
  umbrella: paintUmbrella,
  fish: paintFish,
  bird: paintBird,
  lantern: paintLantern,
  wheel: paintWheel,
  book: paintBook,
  cactus: paintCactus,
  pyramid: paintPyramid,
  palm: paintPalm,
  rocket: paintRocket,
  planet: paintPlanet,
  telescope: paintTelescope,
};

export const PROP_KINDS = Object.keys(PROP_PAINTERS);

export function paintProp(ctx, element) {
  const painter = PROP_PAINTERS[element.kind];
  if (!painter) return;
  painter(ctx, element.x, element.y, element.size, element.color, element.accent, element.flip);
  if (element.detail) paintExtraDetail(ctx, element.x, element.y, element.size, element.accent);
}
