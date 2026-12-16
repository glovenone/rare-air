import { motionPreference } from "./motion.js";

// Coordinates are in the original 420 × 280 illustration. Keep a margin
// above and below for the arc of the primaries without changing layout.
function rig(image) {
  const left = "M0 0H124L134 115Q142 130 163 160Q137 171 119 192H0Z";
  const right = "M238 188Q249 187 254 180L288 182L420 152V280H211L215 230Q233 215 238 188Z";
  const silk = "M254 167Q279 166 295 145L312 65H420V160L364 166Q318 178 254 182Z";
  function layer(path) {
    const part = document.createElement("canvas");
    part.width = 420;
    part.height = 280;
    const c = part.getContext("2d");
    c.clip(new Path2D(path), "evenodd");
    c.drawImage(image, 0, 0);
    return part;
  }
  const body = layer("M0 0H420V280H0Z" + left + right + silk);
  const farWing = layer(left);
  const nearWing = layer(right);
  const scarf = layer(silk);
  const canvas = document.createElement("canvas");
  canvas.width = 420;
  canvas.height = 392;
  const ctx = canvas.getContext("2d");

  function wing(texture, x, y, angle, depth) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(1 - depth, 1);
    ctx.drawImage(texture, -x, -y);
    ctx.restore();
  }

  function eyelid(x, y, radius, tilt, amount) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(radius, 21);
    ctx.beginPath();
    ctx.arc(0, 0, 1.08, 0, 2 * Math.PI);
    ctx.clip();
    const shade = ctx.createLinearGradient(0, -1, 0, 1);
    shade.addColorStop(0, "#c9864a");
    shade.addColorStop(0.48, "#ffe3b9");
    shade.addColorStop(1, "#f0bc83");
    ctx.fillStyle = shade;
    const edge = -1.3 + amount * 1.45;
    ctx.beginPath();
    ctx.moveTo(-1.2, -1.2);
    ctx.lineTo(-1.2, edge - .25);
    ctx.quadraticCurveTo(0, edge + .47, 1.2, edge - .25);
    ctx.lineTo(1.2, -1.2);
    ctx.fill();
    ctx.fillRect(-1.2, 1.2 - amount * 1.2, 2.4, 1.2);
    ctx.beginPath();
    ctx.moveTo(-1, edge - .14);
    ctx.quadraticCurveTo(0, edge + .38, 1, edge - .14);
    ctx.strokeStyle = "#562913";
    ctx.lineWidth = .15;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
  }

  function draw(time) {
    const beat = time * 9 + .45 * Math.sin(time * 2);
    const stroke = Math.sin(beat) * (.83 + .17 * Math.cos(time * 2.6));
    ctx.clearRect(0, 0, 420, 392);
    ctx.save();
    ctx.translate(0, 56 + Math.round(11 * Math.sin(time * 2.55) + 3 * Math.cos(beat)));
    // Overlap the shoulder and knot seams through the full stroke.
    ctx.fillStyle = "#ce7025";
    ctx.beginPath();
    ctx.ellipse(144, 169, 12, 24, .62, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(232, 202, 11, 21, .55, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = "#067975";
    ctx.beginPath();
    ctx.ellipse(253, 174, 8, 7, 0, 0, 2 * Math.PI);
    ctx.fill();
    wing(farWing, 145, 158, -.08 - .25 * stroke, .05 * (1 + Math.cos(beat)));
    wing(nearWing, 232, 202, -.1 + .36 * stroke, .065 * (1 + Math.cos(beat - .3)));
    // The wave travels from the knot to the forked tips.
    for (let x = 254; x < 420; x += 2) {
      const u = (x - 254) / 166;
      const rise = u * (11 * Math.sin(6 * time - 5 * u) + 4 * Math.sin(beat - 8 * u));
      ctx.drawImage(scarf, x, 65, 2, 120, x, 65 + rise, 2, 120);
    }
    ctx.drawImage(body, 0, 0);
    const cycle = time % 9.4;
    const distance = Math.min(Math.abs(cycle - 2.1), Math.abs(cycle - 6.85), Math.abs(cycle - 7.2));
    if (distance < .14) {
      const close = Math.min(1, (.14 - distance) * 10);
      eyelid(173, 90, 14, .54, close);
      eyelid(230, 107, 21, .35, close);
    }
    ctx.restore();
  }
  return { canvas, draw };
}

function mount(image) {
  if (image.naturalWidth !== 420 || image.naturalHeight !== 280) return;
  const { canvas, draw } = rig(image);
  draw(0);
  const holder = document.createElement("span");
  holder.className = image.className;
  holder.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;left:0;top:-20%;width:100%;height:140%";
  image.replaceWith(holder);
  image.className = "";
  image.style.cssText = "display:block;width:100%;height:auto";
  holder.append(image, canvas);
  let visible = false;
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  function tick(now) {
    if (now - last >= 32) {
      elapsed += Math.min(now - last, 67) / 1000;
      last = now;
      draw(elapsed);
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    const active = visible && !document.hidden && !motionPreference.state().reduced;
    canvas.hidden = !active;
    image.style.opacity = active ? "0" : "1";
    if (active && !frame) {
      draw(elapsed);
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!active && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  const observer = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  });
  observer.observe(holder);
  motionPreference.subscribe(sync);
  document.addEventListener("visibilitychange", sync);
}

const owl = globalThis.document?.querySelector("body > img.wingmate");
if (owl && globalThis.IntersectionObserver && globalThis.Path2D) {
  owl.decode().then(() => mount(owl)).catch(() => { /* Keep the static illustration. */ });
}
