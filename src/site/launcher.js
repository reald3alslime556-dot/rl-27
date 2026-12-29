const stage = document.getElementById("stage");
const gameFrame = document.getElementById("game-frame");
const notice = document.getElementById("notice");

const MINIMUM_GAME_SIZE = { width: 480, height: 270 };

const gameUrl = () => new URL(gameFrame.getAttribute("src"), location.href).href;
const nativeFullscreenElement = () => document.fullscreenElement ?? document.webkitFullscreenElement ?? null;

function requestNativeFullscreen() {
  const request = stage.requestFullscreen ?? stage.webkitRequestFullscreen;
  return request ? Promise.resolve(request.call(stage)) : Promise.reject(new Error("unsupported"));
}

function exitNativeFullscreen() {
  const exit = document.exitFullscreen ?? document.webkitExitFullscreen;
  return exit.call(document);
}

function fillsScreen(host) {
  return host.classList.contains("is-fullscreen") || host.ownerDocument.fullscreenElement === host || !host.id;
}

// iPhones cannot lock or force an orientation, and many players keep rotation
// lock on. A full screen game on an upright phone is turned here instead, so it
// is always playable sideways. Touches inside a rotated frame still line up.
function keepGameLegible(frame, host) {
  const view = host.ownerDocument.defaultView;
  const upright = view.matchMedia("(orientation: portrait) and (pointer: coarse)");
  const fit = () => {
    let { width, height } = host.getBoundingClientRect();
    const turned = upright.matches && fillsScreen(host);
    const across = width;
    if (turned) [width, height] = [height, width];
    const scale = Math.min(1, width / MINIMUM_GAME_SIZE.width, height / MINIMUM_GAME_SIZE.height);
    frame.style.width = `${width / scale}px`;
    frame.style.height = `${height / scale}px`;
    const turn = turned ? `translateX(${across}px) rotate(90deg) ` : "";
    frame.style.transform = turned || scale < 1 ? `${turn}scale(${scale})` : "";
  };
  new view.ResizeObserver(fit).observe(host);
  upright.addEventListener("change", fit);
  fit();
}

function focusGame() {
  gameFrame.focus();
  gameFrame.contentWindow?.focus();
}

function setCssFullscreen(active) {
  stage.classList.toggle("is-fullscreen", active);
  document.documentElement.style.overflow = active ? "hidden" : "";
  if (active) window.scrollTo(0, 0);
  focusGame();
}

async function enterFullscreen() {
  try {
    await requestNativeFullscreen();
    if (onTouchDevice()) lockLandscape();
  } catch {
    setCssFullscreen(true);
    return;
  }
  focusGame();
}

function leaveFullscreen() {
  if (nativeFullscreenElement()) exitNativeFullscreen();
  setCssFullscreen(false);
}

// RL 27: on a phone or tablet the link opens straight into the game, filling
// the screen and sideways (keepGameLegible turns it when the phone is upright).
// The first tap also hides the browser's bars and locks landscape where the
// browser allows it (Android). The X still leads to the page underneath.
function onTouchDevice() {
  return matchMedia("(pointer: coarse)").matches && navigator.maxTouchPoints > 0;
}

function lockLandscape() {
  try {
    screen.orientation?.lock?.("landscape")?.catch(() => {});
  } catch {
    // Not every browser has it.
  }
}

function openAsGame() {
  setCssFullscreen(true);
  const firstTap = () => {
    if (!stage.classList.contains("is-fullscreen") || nativeFullscreenElement()) return;
    requestNativeFullscreen().then(lockLandscape).catch(() => {});
  };
  const listen = () => gameFrame.contentWindow.addEventListener("pointerup", firstTap, { once: true });
  gameFrame.addEventListener("load", listen);
  listen();
}

function onNativeFullscreenChange() {
  focusGame();
}

function showNotice(text) {
  notice.textContent = text;
  notice.hidden = false;
  setTimeout(() => (notice.hidden = true), 6000);
}

function openInBlankTab() {
  const tab = window.open("about:blank", "_blank");
  if (!tab) {
    showNotice("Your browser blocked the new tab. Allow popups for this site and try again.");
    return;
  }

  const { document: doc } = tab;
  doc.head.innerHTML = '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">';
  doc.title = gameFrame.title || document.title;
  doc.body.style.cssText = "margin:0;background:#000;overflow:hidden";

  const host = doc.createElement("div");
  host.style.cssText = "position:fixed;inset:0;overflow:hidden";
  const frame = doc.createElement("iframe");
  frame.src = gameUrl();
  frame.setAttribute("allow", "fullscreen; autoplay; gamepad");
  frame.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;border:0;transform-origin:0 0";
  host.append(frame);
  doc.body.append(host);
  keepGameLegible(frame, host);
  fullscreenOnFirstTap(frame, doc);
}

function fullscreenOnFirstTap(frame, doc) {
  frame.addEventListener("load", () => {
    frame.contentWindow.addEventListener(
      "pointerdown",
      () => {
        if (!doc.fullscreenElement) doc.documentElement.requestFullscreen?.().catch(() => {});
      },
      { once: true },
    );
  });
}

function showInstallTipOnIos() {
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isInstalled = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  if (isIos && !isInstalled) document.getElementById("install-tip").hidden = false;
}

document.getElementById("fullscreen-button").addEventListener("click", enterFullscreen);
document.getElementById("blank-button").addEventListener("click", openInBlankTab);
document.getElementById("exit-fullscreen").addEventListener("click", leaveFullscreen);
document.addEventListener("fullscreenchange", onNativeFullscreenChange);
document.addEventListener("webkitfullscreenchange", onNativeFullscreenChange);
function leaveCssFullscreenOnEscape(event) {
  if (event.key === "Escape" && stage.classList.contains("is-fullscreen")) leaveFullscreen();
}

document.addEventListener("keydown", leaveCssFullscreenOnEscape);
gameFrame.addEventListener("load", () => gameFrame.contentWindow.addEventListener("keydown", leaveCssFullscreenOnEscape));

function launchedAsInstalledApp() {
  return navigator.standalone === true || matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches;
}

keepGameLegible(gameFrame, stage);
showInstallTipOnIos();
if (launchedAsInstalledApp()) {
  document.documentElement.classList.add("is-app");
  setCssFullscreen(true);
} else if (onTouchDevice()) {
  openAsGame();
}

// Updates. version.json is asked for fresh every time. A newer release found while
// the page opens is loaded right away; one found later waits for a tap, and never
// shows during a game.
const VERSION = Number(new URL(import.meta.url).searchParams.get("v")) || 0;

async function newestVersion() {
  try {
    const answer = await fetch(`version.json?t=${Date.now()}`, { cache: "no-store" });
    return answer.ok ? Number((await answer.json()).version) || 0 : 0;
  } catch {
    return 0;
  }
}

function loadVersion(version) {
  const url = new URL(location.href);
  url.searchParams.set("v", version);
  location.replace(url);
}

function midGame() {
  try {
    const game = gameFrame.contentWindow;
    return Boolean(game.RBC27?.controller?.() || game.RL27Stage?.active);
  } catch {
    return false;
  }
}

let updateButton = null;

function offerUpdate(version) {
  if (!updateButton) {
    updateButton = document.createElement("button");
    updateButton.type = "button";
    updateButton.id = "update-button";
    updateButton.textContent = "NEW UPDATE. TAP TO LOAD";
    updateButton.style.cssText =
      "position:absolute;z-index:30;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);padding:8px 14px;border:2px solid #fff;background:#0b3069;color:#fff;font:600 13px system-ui,sans-serif;cursor:pointer";
    updateButton.addEventListener("click", () => loadVersion(version));
    stage.append(updateButton);
    setInterval(() => (updateButton.hidden = midGame()), 1000);
  }
  updateButton.hidden = midGame();
}

async function checkForUpdate(opening) {
  const newest = await newestVersion();
  if (!VERSION || newest <= VERSION) return;
  let tried = 0;
  try {
    tried = Number(sessionStorage.getItem("rl27-update"));
    sessionStorage.setItem("rl27-update", newest);
  } catch {
    tried = newest;
  }
  if (opening && tried !== newest) loadVersion(newest);
  else offerUpdate(newest);
}

checkForUpdate(true);
document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && checkForUpdate(false));
setInterval(() => checkForUpdate(false), 5 * 60 * 1000);
