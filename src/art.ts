import { levels, roof, distance, type Point, type Stroke } from "./physics";
export const colors = ["#ffce43", "#ff5257", "#43cdff", "#ffffff"];
const { sin, cos, PI } = Math,
  tau = PI * 2;
export function paint(c: CanvasRenderingContext2D) {
  function dot(x: number, y: number, r: number, color: string, h = r) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, tau);
    c.fill();
  }
  function glow(x: number, y: number, r: number, color = "#ff9a15") {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color + "cc");
    g.addColorStop(0.32, color + "55");
    g.addColorStop(1, color + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function line(points: number[], color: string, w = 1) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function flame(x: number, y: number, t: number, size = 1, face = true) {
    c.save();
    c.translate(x, y + sin(t * 4) * 2);
    c.scale(size, size);
    glow(0, -6, 86);
    glow(0, 0, 49, "#ff6a10");
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(0, 15);
      c.scale(1 - i * 0.23, 1 - i * 0.26);
      c.beginPath();
      c.moveTo(0, 1);
      c.bezierCurveTo(
        -35,
        -1,
        -14,
        -29,
        -5 + sin(6 * t) * 6,
        -55 - sin(t * 8) * 4,
      );
      c.bezierCurveTo(0, -40, 17, -38, 13, -20);
      c.quadraticCurveTo(20, -25, 18, -30);
      c.bezierCurveTo(28, -8, 14, 1, 0, 1);
      c.fillStyle = ["#ff650c", "#ffbf19", "#fff9ae"][i];
      c.fill();
      c.restore();
    }
    if (face) {
      for (const a of [-5, 8]) {
        dot(a, 2, 2, "#522027", t % 3 < 0.13 ? 0.55 : 3);
        dot(a * 1.45, 6, 2.4, "#ff9653", 1.4);
      }
      line([0, 6, 2, 7, 4, 6], "#732828", 1.2);
    }
    for (let i = 0; i < 8; i++) {
      let u = (t + i * 0.39) % 1;
      dot(sin(i * 43 + u * 3) * 14, -23 - u * 41, (1 - u) * 1.7, "#fff19a");
    }
    c.restore();
  }
  function lamp(x: number, y: number, t: number, on: boolean) {
    c.save();
    c.translate(x, y);
    glow(0, -22, 70, on ? "#ff900b" : "#ffe090");
    const g = c.createLinearGradient(0, -26, 0, 0);
    g.addColorStop(0, "#ffbc46");
    g.addColorStop(0.35, "#b14a12");
    g.addColorStop(0.8, "#602115");
    g.addColorStop(1, "#ffaa34");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-45, -26);
    c.quadraticCurveTo(0, 29, 45, -26);
    c.fill();
    dot(0, -25, 45, "#ffcb57", 7);
    dot(0, -25, 39, "#3b101d", 4);
    line([0, -24, -4, -36], "#ffdfa5", 4);
    for (let j = -4; j <= 4; j++) dot(j * 7, -10 - j * j * 0.5, 1.7, "#ffd562");
    if (on) flame(-4, -46, t, 1, false);
    else {
      let a = -63 + 4 * sin(t * 3);
      line([-10, a - 7, 0, a, 10, a - 7], "#fff1a6", 3);
    }
    c.restore();
  }
  function terrace(x: number, end: number, y: number) {
    const w = end - x;
    c.save();
    c.translate(x, y);
    const g = c.createLinearGradient(0, 0, 0, 180);
    ["#e59e5f", "#52263b", "#1a1838", "#080e28"].forEach((v, i) =>
      g.addColorStop([0, 0.09, 0.24, 1][i], v),
    );
    c.fillStyle = g;
    c.fillRect(12, 0, w - 24, 720 - y);
    for (let a = 20; a < w - 43; a += 47) {
      c.fillStyle = "#090d26";
      c.beginPath();
      c.moveTo(a, 430);
      c.lineTo(a, 72);
      c.quadraticCurveTo(a, 53, a + 18, 43);
      c.quadraticCurveTo(a + 36, 53, a + 36, 72);
      c.lineTo(a + 36, 430);
      c.fill();
      c.strokeStyle = "#805045";
      c.lineWidth = 2;
      c.stroke();
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 5; k++)
          dot(a + 8 + j * 6, 70 + k * 9 + (j % 2) * 4, 1.5, "#ffbf6055", 3);
    }
    for (const [off, h, color] of [
      [0, 7, "#ffdd94"],
      [6, 4, "#a24c24"],
      [10, 4, "#572234"],
      [15, 3, "#e89e51"],
      [19, 15, "#542439"],
      [34, 3, "#d48247"],
    ] as const) {
      c.fillStyle = color;
      c.fillRect(off * 0.32, off, w - off * 0.64, h);
    }
    for (let a = 18; a < w - 15; a += 16)
      line([a - 6, 26, a, 21, a + 6, 26, a, 31, a - 6, 26], "#f1ab5e", 1.5);
    for (let a = 22; a < w - 24; a += 4) {
      let b = 39 + Math.abs(sin(((a - 22) * PI) / 76)) * 26;
      dot(a, b, 5, "#93291b");
      dot(a, b - 2, 4, a % 8 === 2 ? "#fc8611" : "#ffb91a");
      dot(a + 1, b - 4, 1.5, "#ffe46a");
    }
    c.restore();
  }
  function powder(s: Stroke, t: number, hint = false) {
    const col = colors[s.k],
      p = s.p;
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    if (hint) {
      c.setLineDash([7, 12]);
      c.lineDashOffset = -t * 20;
      c.globalAlpha = 0.84;
    }
    let pts = p.flatMap((a) => [a.x, a.y]);
    line(pts, "#070b22cc", hint ? 7 : 13);
    line(pts, col, hint ? 3 : 8);
    if (!hint) line(pts, "#fff9db99", 2);
    c.setLineDash([]);
    let offset = 0;
    for (let j = 1; j < p.length; j++) {
      const a = p[j - 1],
        b = p[j],
        d = distance(a, b);
      for (let k = Math.ceil(offset / 3) * 3 - offset; k < d; k += 3) {
        const x = a.x + ((b.x - a.x) * k) / d,
          y = a.y + ((b.y - a.y) * k) / d,
          n = k + offset;
        if (!hint) dot(x + sin(n * 23) * 6, y + cos(n * 34) * 7, 1.5, col);
        if (s.k === 1)
          dot(x + sin(n * 7) * 15, y - ((n * 17 + t * 80) % 75), 2, "#ff9868");
        if (s.k === 2 && Math.floor(n / 3) % 14 === 0) {
          c.save();
          c.translate(x, y);
          c.rotate(Math.atan2(b.y - a.y, b.x - a.x));
          line([-5, -8, 4, 0, -5, 8], "#e5ffff", 3);
          c.restore();
        }
      }
      offset += d;
    }
    if (hint)
      for (const a of [p[0], p.at(-1)!]) {
        dot(a.x, a.y, 9, "#151332");
        dot(a.x, a.y, 6, col);
      }
    c.restore();
  }
  function world(
    i: number,
    lines: Stroke[],
    t: number,
    guide: boolean,
    lit: boolean,
  ) {
    const { floor, rain, guide: paths } = levels[i];
    for (const [x, end, y] of floor) terrace(x, end, y);
    for (let j = 0; j < 210 && rain[1]; j++) {
      let x = rain[0] + ((j * 137.56) % (rain[1] - rain[0])),
        y = (j * 79 + t * 540) % 620;
      const h = roof(x, lines);
      if (y < h) line([x, y - 19, x, y], "#a1e5ff9c", 1.5);
      else if (y < h + 40) dot(x, h - 5, 2, "#ffffff");
    }
    if (guide)
      for (const [k, x, y, u, v] of paths)
        powder(
          {
            k,
            p: [
              { x, y },
              { x: u, y: v },
            ],
          },
          t,
          true,
        );
    lines.forEach((s) => powder(s, t));
    lamp(1135, floor.at(-1)![2], t, lit);
  }
  function air(t: number) {
    for (let j = 0; j < 80; j++) {
      const x = (j * 163.4 + 18 * sin(j + t * 0.7)) % 1280,
        y = 720 - ((j * 93 + t * (9 + (j % 17))) % 740);
      dot(x, y, 1.25 + sin(j + t), "#ffdf86ba");
      if (j % 5 === 0) glow(x, y, 7);
    }
  }
  function finale(book: Stroke[][], t: number) {
    const u = Math.min(1, t / 3),
      f = u * u * (3 - 2 * u);
    c.save();
    c.translate(640, 288);
    for (let i = 0; i < 430; i++) {
      const x = sin(i * 236) * 620,
        y = 100 + sin(i * 26) * 42 + cos(i * 99) * 32;
      if (f > Math.abs(x) / 700) {
        dot(x, y, 1.8, "#fff3a3");
        if (i % 4 === 0) glow(x, y, 13);
      }
    }
    glow(0, 0, 350, "#381442");
    dot(0, 0, 244 * f, "#0e0b2ded");
    for (let n = 0; n < 12; n++) {
      c.save();
      c.rotate(((n * tau) / 12) * f);
      for (const side of [-1, 1]) {
        c.save();
        c.scale(1, side);
        c.globalAlpha = f;
        // Each mirrored sector has a hand-drawn lotus outline behind the player's ink.
        c.beginPath();
        c.moveTo(30, 0);
        c.bezierCurveTo(85, 29, 156, 42, 214, 0);
        c.bezierCurveTo(167, 13, 88, 12, 30, 0);
        c.fillStyle = "#a32a60";
        c.fill();
        c.strokeStyle = "#ff8c41";
        c.lineWidth = 1.6;
        c.stroke();
        for (let j = 0; j < 35; j++) {
          const u = j / 34;
          dot(34 + 176 * u, Math.sin(u * PI) * 24 + 3, 1.3, "#ffdc75");
        }
        c.globalAlpha = n === 0 && side === 1 ? 1 : f;
        for (const [chapter, lines] of book.entries())
          for (const s of lines) {
            const pts = s.p.flatMap(({ x, y }) => {
              const r = 29 + x * 0.153 + chapter * 8,
                a = 0.014 + (y - 130) * 0.00032 + 0.092 * sin((PI * x) / 1220);
              return [
                (x - 640) * (1 - f) + r * cos(a) * f,
                (y - 288) * (1 - f) + r * sin(a) * f,
              ];
            });
            line(pts, colors[s.k] + "45", 8);
            line(pts, colors[s.k], 3);
            for (let j = 0; j < pts.length; j += 4)
              dot(pts[j], pts[j + 1], 1.1, "#fff2c4");
          }
        c.globalAlpha = f;
        for (let i = 0; i <= 65; i++) {
          let a = ((i / 65) * PI) / 12,
            r = 194 + 31 * cos(a * 12);
          dot(r * cos(a), r * sin(a), i % 5 ? 1 : 2.5, "#ffd276");
          if (i % 4 === 0) dot(235 * cos(a), 235 * sin(a), 1.4, "#ffdf91");
        }
        line([0, 0, 16, 10, 34, 0], "#ffac36", 2);
        dot(224, 0, 4, "#ffbb38");
        c.rotate(PI / 12);
        for (let j = 0; j < 48; j++) {
          const a = (j / 48) * PI;
          dot(
            128 + 51 * cos(a),
            11 * sin(a) * (0.9 + 0.45 * cos(a)),
            1.15,
            "#ffc142",
          );
        }
        dot(147, 0, 19, "#b93156", 6);
        dot(155, 0, 8, "#ffae2e", 4);
        for (let j = 0; j < 5; j++)
          dot(185 + j * 9, 0, 3 - j * 0.44, "#ffd782");
        c.restore();
      }
      c.restore();
    }
    if (f === 1) flame(0, 5, t, 0.8);
    c.restore();
    for (let j = 0; j < 6; j++) {
      let phase = (t + j * 0.49) % 2.9;
      if (phase > 1.7 || t < 2) continue;
      let x = j % 2 ? 990 + j * 37 : 90 + j * 49,
        y = 98 + (j % 3) * 118,
        r = 118 * (1 - Math.exp(-phase * 2));
      c.globalAlpha = 1 - (phase / 1.7) ** 2;
      c.globalCompositeOperation = "lighter";
      for (let k = 0; k < 62; k++) {
        const a = (k * tau) / 62,
          b = r * (0.7 + 0.3 * sin(k * 43));
        const xx = x + b * cos(a),
          yy = y + b * sin(a) + phase * phase * 32;
        const ink = ["#ffb639", "#ff4384", "#50deff", "#ffda4a"][
          (j + (k % 2)) % 4
        ];
        line(
          [
            xx,
            yy,
            x + b * 0.76 * cos(a),
            y + b * 0.76 * sin(a) + phase * phase * 24,
          ],
          ink,
          2,
        );
        dot(xx, yy, 2, "#fffccc");
        glow(xx, yy, 9, ink);
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
    }
  }
  return { flame, world, air, finale, glow, lamp };
}
