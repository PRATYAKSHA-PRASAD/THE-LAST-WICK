import { perDistrict, total, stages, puzzleHint } from "./campaign";
import { expandGame, installed, leaveGame, requestInstall } from "./browser";
import { districts, last } from "./story";
import { modes } from "./routes";
import { pattern } from "./pattern";
import { generate } from "./physics";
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
const labels = ["Bridge", "Thermal", "Current", "Shelter", "Vine", "Portal"];
const tips = [
  "Drag yellow across the gap to build a bridge.",
  "Draw red at the end of a ledge to lift Flicker.",
  "Draw blue in the direction Flicker should fly.",
  "Draw a white roof above the full width of the rain.",
  "Link the green bowl to the flight path to restore light.",
  "Cross the shadow with violet where Flicker passes.",
  "Tap a stroke to return its powder.",
];
function instruction() {
  const map = levels[chapterIndex];
  if (chapterIndex === 6)
    return "Draw at your own pace. After Play, Flicker moves automatically and loses light every second.";
  if (chapterIndex === 7)
    return "Rain drains light faster. Cover the shower with white. Timed stages count down only after Play.";
  if (chapterIndex === 8)
    return "Use all six colours. Link the green bowl to the path for light. Cut the shadow with violet.";
  if (!training() && stage % perDistrict !== 0) {
    const hint = puzzleHint(map);
    return (
      (map.mirrored ? "← Travel right to left" : "Travel left to right →") +
      (hint ? "  ·  " + hint : "")
    );
  }
  if (chapterIndex === 1)
    return "Bridge both gaps and connect the green bowl to the route.";
  if (chapterIndex === 3)
    return "Lift off twice. Draw a green vine from the bowl to your landing.";
  if (chapterIndex === 4)
    return "Ride blue through the sparks. Cut both shadow curtains with violet.";
  if (chapterIndex === 0)
    return map.reverse
      ? "Lift off with red first, then bend your bridge through the gold spark."
      : "Curve your bridge through the gold spark, then lift off with red.";
  if (chapterIndex === 2)
    return "Weave a blue current through the sparks. Shield both showers with white.";
  return map.reverse
    ? "Rise, ride the sheltered blue current, then bridge the last gap."
    : "Cross the gap, rise, ride the blue current and stay sheltered.";
}
const freshSeed = () => Math.floor(Math.random() * 0xffffffff);
let stage = 0;
let seed = freshSeed(),
  difficulty = 0,
  attempts = 0,
  assisted = false;
let trail: Point[] = [],
  flight: Point[] = [],
  miss = -1,
  design = pattern([]),
  scores: number[] = [];
let download = () => {};
type Mode = "story" | "home" | "edit" | "run" | "lost" | "win" | "end";
let mode: Mode = "home",
  chapterIndex = 0,
  flame: ReturnType<typeof spawn>,
  powder = 0,
  lines: Stroke[] = [],
  book: Stroke[][] = [],
  active: Stroke | undefined;
let instructions = false, exited = false;
let titlePanel: "credits" | "install" | undefined;
let pause = false,
  guide = false,
  elapsed = 0,
  acc = 0,
  clock = 0,
  message = "",
  music = true,
  muted = false,
  sfx = true,
  motion = true;
const training = () => chapterIndex >= 6;
let history: Stroke[][] = [];
const song = new Audio("./carefree.mp3");
song.loop = true;
song.volume = 1;
let audio: AudioContext | undefined;
let effectsBus: GainNode | undefined;
function sound(hz = 660, d = 0.24, end = hz * 1.48, delay = 0, gain = 0.18) {
  if (muted || !sfx || !audio || !effectsBus) return;
  const o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime + delay;
  o.frequency.value = hz;
  o.frequency.exponentialRampToValueAtTime(end, t + d);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(gain * 0.32, t + d * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(effectsBus);
  o.start();
  o.stop(t + d);
}
function lightChime(finale = false) {
  const bells = finale ? [392, 588, 784, 980, 1176, 1568] : [523, 785, 1046];
  bells.forEach((hz, i) => {
    sound(hz, finale ? 1.9 : 1.05, hz, i * 0.13, 0.22);
    sound(hz * 2.01, 0.42, hz * 2, i * 0.13, 0.05);
  });
}
function save() {
  try {
    localStorage.setItem(
      "wick-city-v2",
      JSON.stringify({ book, seed, scores, music, muted, sfx, motion, difficulty }),
    );
  } catch {}
}
try {
  const data = JSON.parse(localStorage.getItem("wick-city-v2") || "null");
  if (data) {
    music = data.music ?? true;
    sfx = data.sfx ?? true;
    motion = data.motion ?? true;
    muted = data.muted ?? false;
    difficulty = data.difficulty ?? 0;
    book = data.book ?? [];
    seed = data.seed ?? seed;
    scores = data.scores ?? [];
  }
} catch {}
function remaining(n: number) {
  return Math.max(
    0,
    levels[chapterIndex].stock[n] -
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
function instructionsPanel() {
  const powders = labels.map((name, i) =>
    '<div><b style="color:' + colors[i] + '">' +
    ["Yellow", "Red", "Blue", "White", "Green", "Violet"][i] +
    " · " + name + "</b>" + tips[i] + "</div>",
  ).join("");
  return `<article class="manual">
    <small>THE LAST WICK &nbsp; ✦ &nbsp; HOW TO PLAY</small>
    <h2>Carry the flame to the next diya</h2>
    <div class="columns">
      <div>
        <b>1 &nbsp; Draw first</b>
        Pick a powder and drag with a finger or mouse. Each bar shows how much remains. Guide reveals a route to trace.
        <b>2 &nbsp; Press Play</b>
        Flicker moves on its own. Pass through every gold spark and reach the unlit lamp. Watch for gusts and avoid pink thorns.
        <b>3 &nbsp; Watch your light</b>
        Planning costs nothing. Light drains during flight, faster in rain. At zero, Flicker goes out. Some Adventure and Expert stages also have a countdown. Beat it before time runs out.
        <b>4 &nbsp; Try another route</b>
        Retry refills light and keeps your lines. Undo or erase to recover powder. Reset clears the drawing. Shuffle replaces the route.
      </div>
      <div>${powders}</div>
    </div>
    <div class="shortcuts">Space · Play or retry &nbsp; ✦ &nbsp; Z · Undo &nbsp; ✦ &nbsp; Esc · Pause or go back</div>
    ${btn("back", pause ? "Back to settings" : mode === "home" ? "Back to title" : "Resume", "gold")}
    ${!pause && mode === "home" ? btn("practice", "Start practice") : ""}
  </article>`;
}
function mediaControls() {
  const icon = (action: string, label: string, path: string) =>
    `<button class="media" data-act="${action}" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="${path}"/></svg></button>`;
  const silent = muted || (!music && !sfx);
  return icon("mute", silent ? "Unmute (M)" : "Mute all (M)",
    "M3 9H7L12 5V19L7 15H3Z " + (silent ? "M15 9L21 15M21 9L15 15" : "M15 8Q19 12 15 16M18 5Q25 12 18 19")) +
    icon("fullscreen", document.fullscreenElement ? "Leave fullscreen (F)" : "Fullscreen (F)",
      document.fullscreenElement ? "M3 8H8V3M16 3V8H21M3 16H8V21M16 21V16H21" : "M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15");
}
const helpMenu = () => btn("instructions", "Instructions") + btn("pause", "Settings") + mediaControls();
const head = () =>
  "<header><div><small>" +
  (training()
    ? "PRACTICE &nbsp; " + (chapterIndex - 5) + " / 3"
    : (stage % 4 === 0
        ? "DISTRICT " + (chapterIndex + 1)
        : districts[chapterIndex].name) +
      " &nbsp; · &nbsp; " +
      (stage + 1) +
      " / " +
      total) +
  "</small><h2>" +
  levels[chapterIndex].name +
  "</h2></div><aside>" +
  (mode === "edit"
    ? (training() ? btn("home", "Leave") : btn("shuffle", "Shuffle")) +
      btn("hint", guide ? "Hide guide" : "✧ Guide", guide ? "on" : "")
    : "") +
  helpMenu() +
  "</aside></header>";
function render() {
  const l = levels[chapterIndex];
  let html = "";
  if (mode === "home") {
    html =
      '<aside class="title-links">' +
      (installed() ? "" : btn("install", "Install game")) +
      btn("credits", "Credits") +
      mediaControls() +
      '</aside><aside class="corner">' +
      btn("instructions", "View instructions", "on") +
      btn("pause", "Settings") +
      btn("exit", "Exit game") +
      '</aside><section class="title"><div class="orn">✦</div><h1>THE LAST WICK</h1><div class="sub">A World Drawn in Light</div></section><section class="start">' +
      btn(
        "begin",
        book.length === total
          ? "See your Rangoli"
          : book.length
            ? "Continue journey"
            : "Begin journey",
        "gold",
      ) +
      (book.length ? btn("new", "New journey", "plain") : "") +
      btn("practice", "Practice", "plain") +
      "</section>" +
      '<div class="difficulty">' +
      modes
        .map((name, index) =>
          btn("mode" + index, name, difficulty === index ? "on" : ""),
        )
        .join("") +
      '</div><div class="mode-note">' +
      [
        "Slower flight · Extra powder · No clock or thorns",
        "24 lamps · Changing winds · Timed crossings",
        "Tight turns · Strong winds · Less powder",
      ][difficulty] +
      "</div>" +
      "<footer>PRATYAKSHA PRASAD &nbsp; ✦ &nbsp; IIT PATNA</footer>";
  } else if (mode === "story") {
    const scene = districts[chapterIndex];
    html =
      '<section class="story"><small>DIWALI &nbsp; ✦ &nbsp; ' +
      chapterIndex +
      " OF 6 DISTRICTS LIT</small><h2>" +
      scene.name +
      "</h2><p>" +
      scene.intro +
      '</p><p class="task">' +
      scene.task +
      "</p>" +
      btn("enter", "Draw the path", "gold") +
      btn("home", "Title screen", "plain") +
      "</section>";
  } else if (mode === "edit" || mode === "run") {
    html =
      head() +
      '<div class="status" data-route="' +
      seed +
      '">' +
      modes[difficulty] +
      ' &nbsp; ✦ &nbsp; <span id="hits">' +
      (training() ? "" : flame.hits) +
      "</span>" +
      (training() ? "" : " / " + l.stars.length) +
      (training() ? "Light <span id='lightValue'>100%</span>" : " sparks") +
      "</div>" +
      '<div class="energy"><span id="fuel" style="width:' +
          Math.max(0, flame.energy) +
          '%"></span></div>' +
      (l.limit
        ? '<div class="timer" id="timer">◷ ' +
          Math.max(0, l.limit - flame.time).toFixed(1) +
          " s</div>"
        : "") +
      '<div class="goal">' +
      instruction() +
      "</div>";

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
          (powder === n ? "chosen" : "") +
          '"><b>' +
          ["⌒", "↑", "➜", "☂", "❧", "✧"][n] +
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
        (training()
          ? tips[powder] + (guide ? " Trace each colour, then press Play." : " Draw first, then press Play.")
          : guide
          ? "Trace the dots in matching colours. Draw from " +
            (l.mirrored ? "right to left." : "left to right.")
          : (powder === 0
              ? "Join the ledges with yellow. "
              : tips[powder] + " ") +
            (difficulty
                ? "Collect all gold sparks. Avoid pink thorns."
                : "Collect every gold spark.")) +
        "</div><nav>" +
        pots +
        '<div class="tools">' +
        btn("undo", "↶ Undo") +
        btn("6", "Erase", powder === 6 ? "on" : "") +
        btn("reset", "Reset") +
        "</div>" +
        btn("play", "▶ &nbsp; Play", "gold") +
        "</nav>";
    } else html += "<nav>" + btn("retry", "↶ &nbsp; Try again") + "</nav>";
  } else if (mode === "end") {
    if (elapsed >= 3 && book.length === perDistrict)
      html =
        '<section class="final">Your Rangoli so far<div>' +
        btn("next", "Continue to stage 5", "gold") +
        "</div></section>";
    else if (elapsed >= 3)
      html =
        '<section class="final">You drew a path for one little flame.<br>You left a world full of light.<div>' +
        "<small>" +
        scores.reduce((a, b) => a + b, 0) +
        " / " +
        total * 3 +
        " ★</small> " +
        btn("home", "Return home") +
        btn("replay", "Replay Rangoli") +
        btn("download", "Save artwork") +
        btn("new", "New journey") +
        "</div></section>";
  } else if (mode === "lost" || elapsed > 1.35) {
    const won = mode === "win";
    html =
      "<article><small>" +
      l.name +
      (won
        ? " · " +
          (training()
            ? "Practice"
            : "★".repeat(scores[stage]) + "☆".repeat(3 - scores[stage]))
        : " · Attempt " + attempts) +
      "</small><h2>" +
      (won ? "The diya is lit" : "A spark in the dark") +
      "</h2><p>" +
      (won
        ? training()
          ? chapterIndex === 8
            ? "You are ready for the city."
            : chapterIndex === 6
              ? "Light fades only during flight. If it runs out, retry with a full flame and your drawing intact."
              : "Next, use all six powders. Draw a green vine from the bowl to your path, then open the shadow with violet."
          : stage % 4 === 3
            ? districts[chapterIndex].win
            : "Next up · " +
              stages[stage + 1][0] +
              "<br>" +
              Math.ceil(flame.energy) +
              "% light left &nbsp; ✦ &nbsp; " +
              (stage + 1) +
              (stage === 0 ? " lamp lit" : " lamps lit")
        : message) +
      "</p>" +
      btn(
        won ? "next" : "retry",
        won
          ? training()
            ? chapterIndex === 8
              ? "Finish practice"
              : "Next lesson"
            : stage % 4 === 3
              ? "Next district"
              : "Next lamp"
          : "Try again",
        "gold",
      ) +
      (won && !training() && stage === perDistrict - 1
        ? btn("preview", "View your Rangoli so far")
        : "") +
      (won ? "" : btn("help", "Show guide")) +
      "</article>";
  }
  if (mode !== "home" && mode !== "edit" && mode !== "run")
    html += '<aside class="corner">' + helpMenu() + "</aside>";
  if (pause)
    html =
      '<article class="settings"><small>THE LAST WICK</small><h2>' +
      (mode === "home" ? "Settings" : "Paused") +
      "</h2>" +
      ([
        ["Sound", "Music", "Music", music, "Plays the background music"],
        ["", "Effects", "Sound effects", sfx, "Plays sounds for clicks, drawing, sparks, wins and losses"],
        ["Visuals", "Motion", "Motion", motion, "Animates the camera, fades and floating particles"],
      ] as const).map(([group, action, label, enabled, description]) =>
          (group ? '<h3>' + group + '</h3>' : '') +
          '<div class="setting">' + btn(action, label + (enabled ? " · On" : " · Off")) +
          '<span>' + description + '</span></div>',
        )
        .join("") +
      '<div class="media-row">' + mediaControls() +
      (muted || (!music && !sfx) ? "All sound muted · Tap the speaker to unmute" : "M · Mute all &nbsp; &nbsp; F · Fullscreen") + "</div><p>" +
      btn("pause", mode === "home" ? "Done" : "Resume", "gold") +
      (mode === "run" ? btn("retry", "Edit path") : "") +
      btn("instructions", "View instructions") +
      (mode === "home" ? "" : btn("exit", "Exit game")) +
      "</p></article>";
  if (titlePanel === "credits")
    html = `<article class="about"><small>THE LAST WICK</small><h2>Credits</h2>
      <p>Game design and development<br>Pratyaksha Prasad · IIT Patna</p>
      <p>Music<br><a target="_blank" rel="noopener" href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037">Carefree by Kevin MacLeod</a><br>
      <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0</a></p>
      <p><a href="https://github.com/PRATYAKSHA-PRASAD/THE-LAST-WICK#credits-and-external-references" target="_blank" rel="noopener">Full credits and licences</a></p>
      ${btn("dismiss", "Back to title", "gold")}</article>`;
  if (titlePanel === "install")
    html = `<article class="about"><small>THE LAST WICK</small><h2>Install game</h2>
      <p><b>Chrome or Edge</b><br>Open the browser menu and choose Install app or Install this site as an app, if offered.</p>
      <p><b>iPhone or iPad</b><br>Open in Safari. Tap Share, then Add to Home Screen.</p>
      <p>Stay online for the first load so the game can save its files for offline play.</p>
      ${btn("dismiss", "Back to title", "gold")}</article>`;
  if (instructions) html = instructionsPanel();
  if (exited) html = '<article><small>THE LAST WICK</small><h2>Game ended</h2><p>Completed lamps are saved on this device. Your browser kept this tab open. Close it with Ctrl+W, ⌘W or the tab’s close button.</p>' + btn("return", "Return to title", "gold") + "</article>";
  ui.innerHTML = html;
  ui.querySelectorAll("button").forEach((b) => {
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
  stage = book.length;
  generate(n, seed, difficulty, stage % 4);
  attempts = 0;
  assisted = false;
  trail = [];
  flight = [];
  miss = -1;
  chapterIndex = n;
  if (!training()) save();
  flame = spawn(chapterIndex);
  powder = levels[n].guide[0].k;
  lines = [];
  history = [];
  guide = training();
  change("edit");
}
function remember() {
  history.push([...lines]);
  if (history.length > 100) history.shift();
}
function act(a: string) {
  active = undefined;
  if (a === "install" || a === "credits") {
    if (a === "install" && requestInstall()) return;
    titlePanel = a;
    render();
    return;
  }
  if (a === "dismiss") {
    titlePanel = undefined;
    render();
    return;
  }
  if (a === "fullscreen") {
    void expandGame(true);
    return;
  }
  if (a === "begin" || a === "new" || a === "practice") void expandGame();
  if (a === "exit") {
    save();
    song.pause();
    void audio?.suspend();
    exited = true;
    pause = true;
    render();
    leaveGame();
    return;
  }
  if (a === "return") {
    exited = false;
    change("home");
  }
  if (window.AudioContext && !audio) {
    audio = new AudioContext();
    effectsBus = audio.createGain();
    effectsBus.connect(audio.destination);
  }
  if (audio?.state === "suspended") void audio.resume();
  if (a === "instructions") instructions = true;
  if (a === "back") instructions = false;
  if (a === "Music") music = !music;
  if (a === "Effects") sfx = !sfx;
  if (a === "Motion") motion = !motion;
  if (a === "mute") {
    if (!music && !sfx) {
      music = sfx = true;
      muted = false;
    } else muted = !muted;
  }
  if ((a === "Music" && music) || (a === "Effects" && sfx)) muted = false;
  if (["mute", "Music", "Effects", "Motion"].includes(a)) save();
  if (effectsBus) effectsBus.gain.value = muted || !sfx ? 0 : 1;
  song.muted = muted || !music;
  if (!song.muted && song.paused) song.play().catch(() => {});
  if (song.muted) song.pause();
  sound();
  if (a === "pause") {
    pause = !pause;
    save();
  }
  if (a === "home") change("home");
  if (a.startsWith("mode")) {
    difficulty = Number(a.slice(-1));
    save();
  }
  if (a === "practice") {
    instructions = false;
    chapter(6);
  }
  if (a === "enter") chapter(chapterIndex);
  if (a === "next" && training()) {
    if (chapterIndex === 8) change("home");
    else chapter(chapterIndex + 1);
    return;
  }
  if (a === "download") download();
  if (a === "shuffle") {
    seed = freshSeed();
    chapter(chapterIndex);
  }
  if (a === "new") {
    seed = freshSeed();
    scores = [];
    book = [];
    save();
    chapterIndex = 0;
    stage = 0;
    change("story");
  }
  if (a === "preview") change("end");
  if (a === "begin" || a === "next" || a === "replay") {
    if (book.length === total) {
      design = pattern(book);
      generate(last, seed, difficulty, 3);
      chapterIndex = last;
      stage = total - 1;
      change("end");
    } else {
      if (a === "next") seed = freshSeed();
      stage = book.length;
      chapterIndex = Math.floor(stage / perDistrict);
      if (stage % 4 === 0) change("story");
      else chapter(chapterIndex);
    }
  }
  if (a === "hint") {
    guide = !guide;
    assisted ||= guide;
    if (mode === "run") {
      flame = spawn(chapterIndex);
      change("edit");
    }
  }
  if (a === "retry" || a === "help") {
    guide = a === "help" || guide;
    assisted ||= guide;
    flame = spawn(chapterIndex);
    change("edit");
  }
  if (mode === "edit" && !pause) {
    if (/^[0-6]$/.test(a)) powder = Number(a);
    if (a === "undo") lines = history.pop() ?? lines;
    if (a === "reset") {
      remember();
      lines = [];
    }
    if (a === "play") {
      attempts++;
      flight = [];
      miss = -1;
      flame = spawn(chapterIndex);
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
document.addEventListener("fullscreenchange", () => {
  fit();
  if (!active) render();
});
window.onkeydown = (e) => {
  if (e.repeat || exited || e.altKey || e.metaKey || e.ctrlKey) return;
  if (!active && (e.code === "KeyM" || e.code === "KeyF")) {
    act(e.code === "KeyM" ? "mute" : "fullscreen");
    return;
  }
  if (titlePanel) {
    if (e.key === "Escape") act("dismiss");
    return;
  }
  if (instructions) {
    if (e.key === "Escape") act("back");
    return;
  }
  if (e.key === "Escape") act("pause");
  if (pause) return;
  if (!active && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
    const direction = e.key === "ArrowRight" ? 1 : -1;
    if (mode === "home") act("mode" + ((difficulty + direction + modes.length) % modes.length));
    if (mode === "edit") {
      const choices = levels[chapterIndex].stock.flatMap((amount, i) => amount ? [i] : []);
      const index = choices.indexOf(powder);
      const next = index < 0 ? (direction > 0 ? 0 : choices.length - 1)
        : (index + direction + choices.length) % choices.length;
      act(String(choices[next]));
    }
    return;
  }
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
    x: Phaser.Math.Clamp(
      levels[chapterIndex]?.mirrored
        ? 1280 - ((e.clientX - r.x) * 1280) / r.width
        : ((e.clientX - r.x) * 1280) / r.width,
      0,
      1280,
    ),
    y: Phaser.Math.Clamp(((e.clientY - r.y) * 720) / r.height, 120, 594),
  };
}
main.onpointerdown = (e) => {
  if (
    mode !== "edit" ||
    pause || instructions ||
    e.button !== 0 ||
    active ||
    (e.target as Element).closest("button,nav")
  )
    return;
  const p = pos(e);
  if (powder === 6) {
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
  if (remaining(powder) < 1) return;
  main.setPointerCapture((pointer = e.pointerId));
  remember();
  active = { k: powder, p: [p] };
  lines.push(active);
  sound(400 + 90 * powder);
};
main.onpointermove = (e) => {
  let b = pos(e);
  mx = b.x / 640 - 1;
  my = b.y / 360 - 1;
  if (!active || pointer !== e.pointerId) return;
  const a = active.p.at(-1)!,
    d = distance(a, b),
    r = remaining(powder);
  if (d < 4 || r < 0.01) return;
  if (d > r)
    b = { x: a.x + ((b.x - a.x) * r) / d, y: a.y + ((b.y - a.y) * r) / d };
  active.p.push(b);
  document.getElementById("bar" + powder)!.style.width =
    (100 * remaining(powder)) / levels[chapterIndex].stock[powder] + "%";
};
main.onpointercancel = main.onpointerup = (e) => {
  if (e.pointerId === pointer && active) {
    if (active.p.length === 1) lines = history.pop()!;
    active = undefined;
    render();
  }
};
class Night extends Phaser.Scene {
  preload() {
    for (let n = 0; n < 7; n++) this.load.image("sky" + n, "./" + n + ".webp");
  }
  create() {
    const bg = this.add.image(640, 360, "sky0");
    const layer = this.textures.createCanvas("light", 1280, 720)!;
    const overlay = this.add.image(640, 360, "light");
    const c = layer.context,
      art = paint(c);
    download = () => {
      const paper = document.createElement("canvas");
      paper.width = 2560;
      paper.height = 1440;
      const ctx = paper.getContext("2d")!;
      ctx.scale(2, 2);
      ctx.drawImage(
        this.textures.get("sky3").getSourceImage() as HTMLImageElement,
        0,
        0,
        1280,
        720,
      );
      paint(ctx).finale(book, 4.72, design);
      ctx.fillStyle = "#fff2c5";
      ctx.textAlign = "center";
      ctx.font = "600 32px Cinzel";
      ctx.fillText("THE LAST WICK", 640, 610);
      ctx.font = "19px Lora";
      ctx.fillText(
        "A World Drawn in Light   ✦   " + design.petals + " petals",
        640,
        648,
      );
      const link = document.createElement("a");
      link.download = "Rangoli-" + design.mark + ".png";
      link.href = paper.toDataURL();
      link.click();
    };
    let sky = 0,
      px = 0,
      py = 0,
      lastBurst = 0;
    render();
    let previousFrame = performance.now();
    this.events.on("update", (_: number, ms: number) => {
      const now = performance.now(),
        realSeconds = (now - previousFrame) / 1000;
      previousFrame = now;
      if (pause || instructions) return;
      const delta =
        Math.min(0.15, ms / 1000) *
        (mode === "run" && difficulty === 0 ? 0.75 : 1);
      clock += delta;
      elapsed += mode === "end" ? Math.min(realSeconds, 0.5) : delta;
      if (mode === "run") {
        acc += delta;
        while (acc >= dt) {
          acc -= dt;
          const before = flame.hits,
            wasFed = flame.fed;
          const result = step(chapterIndex, flame, lines);
          const bar = document.getElementById("fuel");
          if (bar) {
            const value = document.getElementById("lightValue");
            if (value) value.textContent = Math.max(0, Math.ceil(flame.energy)) + "%";
            bar.style.width = Math.max(0, flame.energy) + "%";
            bar.style.background =
              flame.energy < 25 ? "#ff5149" : flame.fed ? "#78ffd9" : "#ffd16c";
          }
          if (flame.fed && !wasFed) sound(1070, 0.55);
          if (!flight.length || distance(flight.at(-1)!, flame) > 8)
            flight.push({ x: flame.x, y: flame.y });
          if (flame.hits > before) {
            sound(750 + flame.hits * 150, 0.32);
            const counter = document.getElementById("hits");
            if (counter) counter.textContent = String(flame.hits);
          }
          if (result) {
            if (result === "lit") {
              if (!training()) {
                book[stage] = [...structuredClone(lines), { k: 6, p: flight }];
                scores[stage] = 1 + Number(!assisted) + Number(attempts === 1);
                if (levels[chapterIndex].mirrored)
                  for (const stroke of book[stage])
                    for (const pt of stroke.p) pt.x = 1280 - pt.x;
                design = pattern(book);
                save();
              }
              lightChime();
              change("win");
            } else {
              message = result;
              trail = flight;
              miss = flame.miss;
              sound(440, 0.36, 225, 0, 0.21);
              sound(220, 0.8, 74, 0.23, 0.26);
              change("lost");
            }
            break;
          }
        }
      }
      if (
        mode === "win" &&
        elapsed > 1.4 &&
        ((!training() && stage === total - 1) || !ui.querySelector("article"))
      ) {
        if (!training() && stage === total - 1) change("end");
        else render();
      }
      if (mode === "end" && elapsed >= 3 && !ui.querySelector(".final")) {
        render();
        lightChime(true);
      }
      const n =
        mode === "home"
          ? 0
          : training()
            ? chapterIndex - 5
            : districts[chapterIndex].sky;
      if (sky !== n) {
        sky = n;
        bg.setTexture("sky" + n);
        if (motion) this.cameras.main.fadeIn(620, 6, 7, 26);
      }
      px += (mx - px) * 0.035;
      py += (my - py) * 0.035;
      const leg =
        mode === "home" || mode === "story" || mode === "end" || training()
          ? 0
          : stage % 4;
      const depth = [0, 1, 0.65, 0.3][leg];
      const zoom = mode === "end" ? Math.max(0, 1 - elapsed / 3) : 1;
      const scale =
        motion && mode === "win" && !training() && stage === total - 1
          ? Math.min(1, elapsed / 1.4)
          : mode === "end" && motion
            ? zoom * zoom
            : 0;
      bg.setPosition(
        640 + (motion ? px * 10 : 0) + [0, 62, -38, 14][leg],
        360 + (motion ? py * 6 : 0) + [0, -22, 16, -11][leg],
      ).setDisplaySize(
        1310 + zoom * 26 + scale * 240 + depth * 160,
        738 + zoom * 15 + scale * 135 + depth * 90,
      );
      c.clearRect(0, 0, 1280, 720);
      c.fillStyle =
        mode === "home"
          ? "#05062424"
          : mode === "end"
            ? "rgba(5,6,29," + (0.1 + zoom * 0.53) + ")"
            : mode === "story"
              ? "#040623a3"
              : mode === "win"
                ? "rgba(4,6,35," + (0.58 - 0.47 * Math.min(1, elapsed)) + ")"
                : ["#04062390", "#13072987", "#02132c81", "#190b257c"][leg];
      c.fillRect(0, 0, 1280, 720);
      const t = motion ? clock : 1;
      if (motion) art.air(t);
      if (mode === "home") {
        art.flame(640, 151, t, 1.58);
        for (const x of [86, 207, 368, 1003, 1169])
          art.glow(x, 634 + Math.sin(t * 7 + x) * 3, 37);
      } else if (mode === "story") {
        art.city(chapterIndex, t, elapsed);
      } else if (mode === "end") {
        if (elapsed < 1) {
          c.save();
          if (levels[chapterIndex].mirrored) {
            c.translate(1280, 0);
            c.scale(-1, 1);
          }
          c.globalAlpha = 1 - elapsed;
          art.world(chapterIndex, [], t, false, true);
          c.restore();
        }
        art.finale(book, elapsed, design);
        if (elapsed > 2 && elapsed - lastBurst > 0.88) {
          lastBurst = elapsed;
          sound(95, 0.32);
        }
      } else {
        lastBurst = 0;
        const map = levels[chapterIndex];
        const timer = document.getElementById("timer");
        if (timer && map.limit)
          timer.textContent =
            "◷ " + Math.max(0, map.limit - flame.time).toFixed(1) + " s";
        c.save();
        if (map.mirrored) {
          c.translate(1280, 0);
          c.scale(-1, 1);
        }
        art.world(
          chapterIndex,
          lines,
          t,
          guide && mode === "edit",
          mode === "win",
          flame.hits,
          mode === "edit" ? trail : [],
          miss,
          flame.time,
          leg,
        );
        if (mode !== "win")
          art.flame(
            flame.x,
            flame.y,
            t,
            0.55 + (0.45 * Math.max(0, flame.energy)) / 100,
          );
        else
          art.glow(
            1135,
            levels[chapterIndex].floor.at(-1)![2] - 40,
            100 + Math.min(1, elapsed) * 220,
          );
        c.restore();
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
