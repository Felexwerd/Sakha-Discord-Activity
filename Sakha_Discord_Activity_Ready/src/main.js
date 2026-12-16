import { DiscordSDK } from "@discord/embedded-app-sdk";
import "./style.css";

const CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID || "1293339855496941639";
const app = document.querySelector("#app");

app.innerHTML = `
  <div class="aurora"></div><canvas id="snow"></canvas>
  <main class="shell">
    <header><div class="brand"><div class="mark">ᔕ</div><span>САХА / SAKHA</span></div><div class="topnote">СЕВЕР · ТРАДИЦИИ · ЕДИНСТВО</div></header>
    <section class="hero">
      <div class="copy">
        <div class="eyebrow">Земля вечной мерзлоты</div>
        <h1>ДУХ <i>СЕВЕРА</i></h1>
        <p class="subtitle">Там, где небо касается бескрайней тайги, а северное сияние хранит истории предков. Добро пожаловать в пространство якутской культуры.</p>
        <button id="enter" class="enter">ВОЙТИ В МИР САХА <b>↗</b></button>
        <p class="hint" id="hint">Подключение к Discord Activity…</p>
        <div class="people" id="people">Участники активности: —</div>
      </div>
      <div class="art" aria-label="Северный пейзаж"><div class="orbit"></div><div class="sun"></div><div class="mountain"></div><div class="foreground"></div><div class="ornament">✧</div><div class="side-label">САХА · ЯКУТИЯ</div></div>
    </section>
    <footer><span>© САХА — ДУХ СЕВЕРА</span><span>УВАЖЕНИЕ К КУЛЬТУРЕ · СВЯЗЬ ПОКОЛЕНИЙ</span><div class="sound"><button id="sound" aria-label="Музыка">♫</button><span id="soundText">МУЗЫКА ВЫКЛЮЧЕНА</span></div></footer>
  </main>
  <div class="modal" id="welcome"><div class="panel"><div class="mini">ЫТЫКТААХ / ДОБРО ПОЖАЛОВАТЬ</div><h2>Север приветствует тебя</h2><p>Пусть это пространство станет местом общения, уважения и новых историй. Почувствуй атмосферу Саха.</p><button class="close" id="close">Продолжить</button></div></div>
  <audio id="music" src="/assets/yakut-welcome.mp3" preload="auto" loop></audio>
  <div class="sdk-error" id="sdkError" hidden></div>
`;

const audio = document.querySelector("#music");
const modal = document.querySelector("#welcome");
const hint = document.querySelector("#hint");
const people = document.querySelector("#people");
const soundText = document.querySelector("#soundText");
let discordSdk = null;

async function startDiscordActivity() {
  if (!CLIENT_ID) {
    hint.textContent = "Предпросмотр сайта: добавьте VITE_DISCORD_CLIENT_ID для подключения Discord.";
    return;
  }
  try {
    discordSdk = new DiscordSDK(CLIENT_ID);
    await discordSdk.ready();
    hint.textContent = "Discord подключён · активность запущена";
    await updateParticipants();
    // Refresh participant list while the activity is open.
    setInterval(updateParticipants, 10000);
  } catch (error) {
    console.error("Discord SDK connection failed:", error);
    hint.textContent = "Не удалось подключиться к Discord. Проверьте Client ID и URL Mapping.";
    const box = document.querySelector("#sdkError");
    box.hidden = false;
    box.textContent = "Ошибка подключения Discord SDK. Откройте активность внутри Discord и проверьте настройки приложения.";
  }
}

async function updateParticipants() {
  if (!discordSdk) return;
  try {
    const result = await discordSdk.commands.getInstanceConnectedParticipants();
    const count = result?.participants?.length ?? 0;
    people.textContent = `Участники активности: ${count}`;
  } catch (e) {
    console.warn("Participant list unavailable:", e);
    people.textContent = "Активность подключена";
  }
}

async function playMusic() {
  try {
    await audio.play();
    soundText.textContent = "МУЗЫКА ВКЛЮЧЕНА";
    document.querySelector("#sound").classList.add("on");
  } catch {
    soundText.textContent = "НАЖМИ ЕЩЁ РАЗ ДЛЯ МУЗЫКИ";
  }
}

document.querySelector("#enter").addEventListener("click", async () => {
  await playMusic();
  modal.classList.add("show");
});
document.querySelector("#sound").addEventListener("click", async () => {
  if (audio.paused) await playMusic();
  else {
    audio.pause();
    soundText.textContent = "МУЗЫКА ВЫКЛЮЧЕНА";
    document.querySelector("#sound").classList.remove("on");
  }
});
document.querySelector("#close").addEventListener("click", () => modal.classList.remove("show"));
modal.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("show"); });

const canvas = document.querySelector("#snow");
const ctx = canvas.getContext("2d");
let w, h, flakes = [];
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  w = canvas.width = innerWidth * dpr; h = canvas.height = innerHeight * dpr;
  flakes = Array.from({length: Math.min(110, Math.floor(innerWidth / 9))}, () => ({
    x: Math.random() * w, y: Math.random() * h,
    r: (Math.random() * 1.8 + .4) * dpr,
    s: (Math.random() * .55 + .2) * dpr, d: Math.random() * 6
  }));
}
function draw() {
  ctx.clearRect(0, 0, w, h);
  for (const f of flakes) {
    f.y += f.s; f.x += Math.sin(f.d += .006) * .25;
    if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(224,250,245,.62)"; ctx.fill();
  }
  requestAnimationFrame(draw);
}
addEventListener("resize", resize); resize(); draw();
startDiscordActivity();
import("./enhance.js");
