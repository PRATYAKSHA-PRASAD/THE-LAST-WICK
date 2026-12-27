type InstallPrompt = Event & { prompt(): Promise<unknown> };
let installPrompt: InstallPrompt | undefined;

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {
    console.warn("Offline play is unavailable in this browser.");
  });
}
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event as InstallPrompt;
});
window.addEventListener("appinstalled", () => {
  installPrompt = undefined;
  document.querySelector('[data-act="install"]')?.remove();
});

export function installed() {
  return matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone;
}

export function requestInstall() {
  if (!installPrompt) return false;
  const prompt = installPrompt;
  installPrompt = undefined;
  void prompt.prompt().catch(() => {});
  return true;
}

export async function expandGame(toggle = false) {
  try {
    if (document.fullscreenElement) {
      if (toggle) await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen();
    }
  } catch {
    document.getElementById("browser-note")?.remove();
    const note = document.createElement("div");
    note.id = "browser-note";
    note.setAttribute("role", "status");
    note.textContent = "Fullscreen unavailable here. Open in a browser and use its fullscreen menu.";
    document.querySelector("main")?.append(note);
    setTimeout(() => note.remove(), 4400);
  }
}

export function leaveGame() {
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  // Browsers decide whether this particular window can be closed by script.
  if (window === window.top) window.close();
}
