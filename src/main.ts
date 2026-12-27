import Phaser from "phaser";
import "@fontsource/cinzel/latin-600.css";
import "@fontsource/lora/latin-400.css";
import "./style.css";
import {
  levels,
  spawn,
  step,
  dt,
  distance,
  closest,
  length,
  type Stroke,
  type Point,
} from "./physics";
import { colors, paint } from "./art";

const ui = document.querySelector<HTMLElement>("#ui")!,
  main = document.querySelector("main")!;
const labels = ["Bridge", "Thermal", "Current", "Shelter"];
const tips = [
  "Drag yellow across the gap to build a bridge.",
  "Draw red at the end of a ledge to lift Flicker.",
  "Draw blue in the direction Flicker should fly.",
  "Draw a white roof above the full width of the rain.",
  "Tap a stroke to return its powder.",
];
const goals = [
  "Help Flicker light the Diwali diya. Bridge the gap, then lift off.",
  "Ride a current across the alley. Keep Flicker dry.",
  "Cross the gap, rise and fly beneath a shelter.",
];
type Mode = "home" | "edit" | "run" | "lost" | "win" | "end";
let mode: Mode = "home",
  i = 0,
  q = spawn(i),
  k = 0,
  lines: Stroke[] = [],
  book: Stroke[][] = [],
  active: Stroke | undefined;
let pause = false,
  guide = false,
  elapsed = 0,
  acc = 0,
  clock = 0,
  message = "",
  music = true,
  sfx = true,
  motion = true;
let history: Stroke[][] = [];
const song = new Audio("./light.mp3");
song.loop = true;
song.volume = 0.65;
let audio: AudioContext | undefined;
function sound(hz = 660, d = 0.24) {
  if (!sfx || !audio) return;
  const o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime;
  o.frequency.value = hz;
  o.frequency.exponentialRampToValueAtTime(hz * 1.48, t + d);
  g.gain.setValueAtTime(0.06, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(audio.destination);
  o.start();
  o.stop(t + d);
}
function save() {
  try {
    localStorage.setItem("wick1", JSON.stringify({ book, music, sfx, motion }));
  } catch {}
}
try {
  const data = JSON.parse(localStorage.getItem("wick1") || "null");
  if (data) ({ book, music, sfx, motion } = data);
} catch {}
function remaining(n: number) {
  return Math.max(
    0,
    levels[i].stock[n] -
      lines.reduce((a, s) => a + (s.k === n ? length(s) : 0), 0),
  );
}
const btn = (action: string, name: string, style = "") =>
  '<button data-act="' +
  action +
  '" class="' +
  style +
  '">' +
  name +
  "</button>";
const head = () =>
  "<header><div><small>CHAPTER &nbsp; " +
  ["I", "II", "III"][i] +
  " &nbsp; / &nbsp; III</small><h2>" +
  levels[i].name +
  "</h2></div><aside>" +
  btn("hint", guide ? "Hide guide" : "✧ Guide", guide ? "on" : "") +
  btn("pause", "Ⅱ", "circle") +
  "</aside></header>";
function render() {
  const l = levels[i];
  let html = "";
  if (mode === "home") {
    html =
      '<aside class="corner">' +
      btn("pause", "⚙", "circle") +
      '</aside><section class="title"><div class="orn">✦</div><h1>THE LAST WICK</h1><div class="sub">A World Drawn in Light</div></section><section class="start">' +
      btn(
        "begin",
        book.length === 3
          ? "See your Rangoli"
          : book.length
            ? "Continue journey"
            : "Begin journey",
        "gold",
      ) +
      (book.length ? btn("new", "New journey", "plain") : "") +
      "</section><footer>PRATYAKSHA PRASAD &nbsp; ✦ &nbsp; IIT PATNA</footer>";
  } else if (mode === "edit" || mode === "run") {
    html = head() + '<div class="goal">' + goals[i] + "</div>";
    if (mode === "edit") {
      let pots = "";
      l.stock.forEach((total, n) => {
        if (!total) return;
        pots +=
          '<button style="--ink:' +
          colors[n] +
          '" data-act="' +
          n +
          '" class="pot ' +
          (k === n ? "chosen" : "") +
          '"><b>' +
          ["⌒", "↑", "➜", "☂"][n] +
          "</b><span>" +
          labels[n] +
          '<i><em id="bar' +
          n +
          '" style="width:' +
          (remaining(n) * 100) / total +
          '%"></em></i></span></button>';
      });
      html +=
        '<div class="tips">' +
        (guide
          ? "Trace the dotted paths in matching colours. Draw blue from left to right."
          : tips[k]) +
        "</div><nav>" +
        pots +
        '<div class="tools">' +
        btn("undo", "↶ Undo") +
        btn("4", "Erase", k === 4 ? "on" : "") +
        btn("reset", "Reset") +
        "</div>" +
        btn("play", "▶ &nbsp; Play", "gold") +
        "</nav>";
    } else html += "<nav>" + btn("retry", "↶ &nbsp; Try again") + "</nav>";
  } else if (mode === "end") {
    if (elapsed >= 3)
      html =
        '<section class="final">You drew a path for one little flame.<br>You left a world full of light.<div>' +
        btn("home", "Return home") +
        btn("replay", "Replay Rangoli") +
        "</div></section>";
  } else if (mode === "lost" || elapsed > 1.35) {
    const won = mode === "win";
    html =
      "<article><small>" +
      l.name +
      "</small><h2>" +
      (won ? "The diya is lit" : "A spark in the dark") +
      "</h2><p>" +
      (won
        ? [
            "Light spills across the courtyard. Rain gathers beyond the gate.",
            "A thousand raindrops fall. One flame goes on.",
            "The last wick catches.",
          ][i]
        : message) +
      "</p>" +
      btn(won ? "next" : "retry", won ? "Next chapter" : "Try again", "gold") +
      (won ? "" : btn("help", "Show guide")) +
      "</article>";
  }
  if (pause)
    html =
      "<article><small>THE LAST WICK</small><h2>" +
      (mode === "home" ? "Settings" : "Paused") +
      "</h2>" +
      ["Music", "Effects", "Motion"]
        .map((n, j) =>
          btn(n, n + ([music, sfx, motion][j] ? " · On" : " · Off")),
        )
        .join("") +
      "<p>" +
      btn("pause", mode === "home" ? "Done" : "Resume", "gold") +
      (mode === "home" ? "" : btn("home", "Title screen")) +
      "</p></article>";
  ui.innerHTML = html;
  ui.querySelectorAll("button").forEach((b) => {
    if (b.classList.contains("circle"))
      b.setAttribute("aria-label", mode === "home" ? "Settings" : "Pause");
    b.onclick = () => act(b.dataset.act!);
  });
}
function change(m: Mode) {
  mode = m;
  elapsed = acc = 0;
  pause = false;
  active = undefined;
  render();
}
function chapter(n: number) {
  i = n;
  q = spawn(i);
  k = i === 1 ? 2 : 0;
  lines = [];
  history = [];
  guide = false;
  change("edit");
}
function remember() {
  history.push([...lines]);
  if (history.length > 100) history.shift();
}
function act(a: string) {
  active = undefined;
  if (window.AudioContext) audio ??= new AudioContext();
  if (a === "Music") music = !music;
  if (a === "Effects") sfx = !sfx;
  if (a === "Motion") motion = !motion;
  if (music && song.paused) song.play().catch(() => {});
  if (!music) song.pause();
  sound();
  if (a === "pause") {
    pause = !pause;
    save();
  }
  if (a === "home") change("home");
  if (a === "new") {
    book = [];
    save();
    chapter(0);
  }
  if (a === "begin" || a === "next" || a === "replay") {
    if (book.length === 3) {
      i = 2;
      change("end");
    } else chapter(book.length);
  }
  if (a === "hint") {
    guide = !guide;
    if (mode === "run") {
      q = spawn(i);
      change("edit");
    }
  }
  if (a === "retry" || a === "help") {
    guide = a === "help" || guide;
    q = spawn(i);
    change("edit");
  }
  if (mode === "edit" && !pause) {
    if (/^[0-4]$/.test(a)) k = Number(a);
    if (a === "undo") lines = history.pop() ?? lines;
    if (a === "reset") {
      remember();
      lines = [];
    }
    if (a === "play") {
      q = spawn(i);
      change("run");
    }
  }
  render();
}
function fit() {
  main.style.transform =
    "translate(-50%,-50%) scale(" +
    Math.min(innerWidth / 1280, innerHeight / 720) +
    ")";
}
fit();
window.onresize = fit;
window.onkeydown = (e) => {
  if (e.repeat) return;
  if (e.key === "Escape") act("pause");
  if (pause) return;
  if (e.code === "Space") {
    e.preventDefault();
    if (mode === "edit") act("play");
    else if (mode === "run" || mode === "lost") act("retry");
  }
  if (mode === "edit" && e.key.toLowerCase() === "z") act("undo");
};
let pointer = -1,
  mx = 0,
  my = 0;
function pos(e: PointerEvent) {
  const r = main.getBoundingClientRect();
  return {
    x: Phaser.Math.Clamp(((e.clientX - r.x) * 1280) / r.width, 0, 1280),
    y: Phaser.Math.Clamp(((e.clientY - r.y) * 720) / r.height, 120, 594),
  };
}
main.onpointerdown = (e) => {
  if (
    mode !== "edit" ||
    pause ||
    e.button !== 0 ||
    active ||
    (e.target as Element).closest("button,nav")
  )
    return;
  const p = pos(e);
  if (k === 4) {
    const index = lines.findLastIndex((s) =>
      s.p.some((b, j) => j > 0 && distance(p, closest(p, s.p[j - 1], b)) < 20),
    );
    if (index >= 0) {
      remember();
      lines.splice(index, 1);
      sound(290);
      render();
    }
    return;
  }
  if (remaining(k) < 1) return;
  main.setPointerCapture((pointer = e.pointerId));
  remember();
  active = { k, p: [p] };
  lines.push(active);
  sound(400 + 90 * k);
};
main.onpointermove = (e) => {
  let b = pos(e);
  mx = b.x / 640 - 1;
  my = b.y / 360 - 1;
  if (!active || pointer !== e.pointerId) return;
  const a = active.p.at(-1)!,
    d = distance(a, b),
    r = remaining(k);
  if (d < 4 || r < 0.01) return;
  if (d > r)
    b = { x: a.x + ((b.x - a.x) * r) / d, y: a.y + ((b.y - a.y) * r) / d };
  active.p.push(b);
  document.getElementById("bar" + k)!.style.width =
    (100 * remaining(k)) / levels[i].stock[k] + "%";
};
main.onpointercancel = main.onpointerup = (e) => {
  if (e.pointerId === pointer && active) {
    if (active.p.length === 1) lines = history.pop()!;
    else if (
      guide &&
      levels[i].guide.every(([n]) => lines.some((s) => s.k === n))
    )
      guide = false;
    active = undefined;
    render();
  }
};
class Night extends Phaser.Scene {
  preload() {
    for (let n = 0; n < 4; n++) this.load.image("sky" + n, "./" + n + ".webp");
  }
  create() {
    const bg = this.add.image(640, 360, "sky0");
    const layer = this.textures.createCanvas("light", 1280, 720)!;
    const overlay = this.add.image(640, 360, "light");
    const c = layer.context,
      art = paint(c);
    let sky = 0,
      px = 0,
      py = 0,
      last = 0;
    render();
    this.events.on("update", (_: number, ms: number) => {
      if (pause) return;
      const delta = Math.min(0.1, ms / 1000);
      clock += delta;
      elapsed += delta;
      if (mode === "run") {
        acc += delta;
        while (acc >= dt) {
          acc -= dt;
          const result = step(i, q, lines);
          if (result) {
            if (result === "lit") {
              book[i] = structuredClone(lines);
              save();
              sound(830, 1);
              change("win");
            } else {
              message = result;
              sound(134, 0.65);
              change("lost");
            }
            break;
          }
        }
      }
      if (mode === "win" && elapsed > 1.4 && (i === 2 || !ui.children.length)) {
        if (i === 2) change("end");
        else render();
      }
      if (mode === "end" && elapsed >= 3 && !ui.children.length) {
        render();
        sound(1160, 1);
      }
      const n = mode === "home" ? 0 : i + 1;
      if (sky !== n) {
        sky = n;
        bg.setTexture("sky" + n);
        if (motion) this.cameras.main.fadeIn(620, 6, 7, 26);
      }
      px += (mx - px) * 0.035;
      py += (my - py) * 0.035;
      const zoom = mode === "end" ? Math.max(0, 1 - elapsed / 3) : 1;
      const scale =
        motion && mode === "win" && i === 2
          ? Math.min(1, elapsed / 1.4)
          : mode === "end" && motion
            ? zoom * zoom
            : 0;
      bg.setPosition(
        640 + (motion ? px * 10 : 0),
        360 + (motion ? py * 6 : 0),
      ).setDisplaySize(
        1310 + zoom * 26 + scale * 240,
        738 + zoom * 15 + scale * 135,
      );
      c.clearRect(0, 0, 1280, 720);
      c.fillStyle =
        mode === "home"
          ? "#05062424"
          : mode === "end"
            ? "rgba(5,6,29," + (0.1 + zoom * 0.53) + ")"
            : "#04062380";
      c.fillRect(0, 0, 1280, 720);
      const t = motion ? clock : 1;
      if (motion) art.air(t);
      if (mode === "home") {
        art.flame(640, 151, t, 1.58);
        for (const x of [86, 207, 368, 1003, 1169])
          art.glow(x, 634 + Math.sin(t * 7 + x) * 3, 37);
      } else if (mode === "end") {
        if (elapsed < 1) {
          c.save();
          c.globalAlpha = 1 - elapsed;
          art.world(2, [], t, false, true);
          c.restore();
        }
        art.finale(book, elapsed);
        if (elapsed > 2 && elapsed - last > 0.88) {
          last = elapsed;
          sound(95, 0.32);
        }
      } else {
        last = 0;
        art.world(i, lines, t, guide && mode === "edit", mode === "win");
        if (mode !== "win") art.flame(q.x, q.y, t);
        else
          art.glow(
            1135,
            levels[i].floor.at(-1)![2] - 40,
            100 + Math.min(1, elapsed) * 220,
          );
      }
      layer.refresh();
      overlay.setVisible(true);
    });
  }
}
new Phaser.Game({
  type: Phaser.AUTO,
  parent: main,
  width: 1280,
  height: 720,
  scene: Night,
  backgroundColor: "#090d24",
  audio: { noAudio: true },
  input: { mouse: false, touch: false, keyboard: false },
  banner: false,
});
