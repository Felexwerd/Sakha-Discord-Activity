import { DiscordSDK } from "@discord/embedded-app-sdk";
import "./style.css";

const CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID || "1293339855496941639";
const app = document.querySelector("#app");

app.innerHTML = `
  <div class="scene">
    <div class="scene-photo"></div><div class="aurora aurora-one"></div><div class="aurora aurora-two"></div>
    <div class="scene-vignette"></div><canvas id="snow" aria-hidden="true"></canvas>
  </div>
  <main class="page">
    <header class="site-header">
      <a class="brand" href="#" aria-label="Саха — Дух Севера"><span class="brand-seal">ᔕ</span><span class="brand-name">САХА <i>/</i> SAKHA</span></a>
      <nav class="navigation" aria-label="Основная навигация">
        <a href="#culture"><span>♧</span> КУЛЬТУРА</a><a href="#traditions"><span>⌁</span> ТРАДИЦИИ</a><a href="#myths"><span>✧</span> МИФОЛОГИЯ</a><button id="navMusic"><span>♫</span> МУЗЫКА</button>
      </nav>
      <button class="menu-button" id="menuButton" aria-label="Открыть меню">☰</button>
    </header>

    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow"><span></span> ЗЕМЛЯ ВЕЧНОЙ МЕРЗЛОТЫ <span></span></div>
        <h1>ДУХ<br><em>СЕВЕРА</em></h1>
        <p class="hero-description">Там, где небо касается бескрайней тайги,<br class="desktop-break"> а северное сияние хранит историю предков.</p>
        <div class="hero-actions">
          <button class="primary-button" id="enter">ВОЙТИ В МИР САХА <b>›</b></button>
          <button class="listen-button" id="listen"><span class="listen-icon">▶</span><span>Слушать<br>национальную музыку</span></button>
        </div>
        <p class="connection-status" id="hint">Подключение к Discord Activity…</p>
        <p class="participant-count" id="people">УЧАСТНИКИ АКТИВНОСТИ <b>—</b></p>
      </div>
      <div class="hero-emblem" aria-hidden="true">
        <div class="sun-glow"></div><div class="sun-disc"></div>
        <div class="mountain-range mountain-back"></div><div class="mountain-range mountain-front"></div>
        <div class="sacred-mark">✧</div><div class="hero-caption">САХА · ЯКУТИЯ</div>
      </div>
      <div class="hero-bottom-note">РЕСПУБЛИКА САХА (ЯКУТИЯ) <span>•</span> 62° СЕВЕРНОЙ ШИРОТЫ</div>
    </section>

    <section class="feature-grid" aria-label="Разделы культуры">
      <a class="feature-card culture-card" id="culture" href="#culture-story"><span class="card-overlay"></span><span class="card-text"><strong>Культура народа Саха</strong><small>Уникальная культура и искусство<br>якутского народа</small></span><span class="card-arrow">↗</span></a>
      <a class="feature-card tradition-card" id="traditions" href="#traditions-story"><span class="card-overlay"></span><span class="card-text"><strong>Традиции и обычаи</strong><small>Древние традиции, живущие<br>в наших сердцах</small></span><span class="card-arrow">↗</span></a>
      <a class="feature-card myth-card" id="myths" href="#myths-story"><span class="card-overlay"></span><span class="card-text"><strong>Легенды Севера</strong><small>Духовные легенды и предания<br>Якутии</small></span><span class="card-arrow">↗</span></a>
    </section>
    <section class="stories">
      <article id="culture-story"><span>01 / НАСЛЕДИЕ</span><h2>Культура народа Саха</h2><p>Олонхо, хомус, ремёсла и искусство — живая память народа, передаваемая из поколения в поколение.</p></article>
      <article id="traditions-story"><span>02 / ОБЫЧАИ</span><h2>Традиции и обычаи</h2><p>Ысыах, уважение к природе и гостеприимство раскрывают особое отношение народа Саха к миру.</p></article>
      <article id="myths-story"><span>03 / ПРЕДАНИЯ</span><h2>Легенды Севера</h2><p>Предания о древних героях и духах природы хранят связь человека с бескрайним севером.</p></article>
    </section>
    <footer class="site-footer"><span>© САХА — ДУХ СЕВЕРА</span><span>УВАЖЕНИЕ К КУЛЬТУРЕ · СВЯЗЬ ПОКОЛЕНИЙ</span><span>СОЗДАНО С УВАЖЕНИЕМ К НАРОДУ САХА</span></footer>
  </main>

  <aside class="music-dock" aria-label="Музыкальный плеер">
    <div class="track-info"><div class="waveform"><i></i><i></i><i></i><i></i><i></i><i></i></div><div><b>Саха — Дух Севера</b><small>Музыка народа Саха</small></div></div>
    <div class="player-controls"><button id="shuffle" aria-label="Перемешать">⤨</button><button id="restart" aria-label="Сначала">|◀</button><button class="play-button" id="playPause" aria-label="Воспроизвести">▶</button><button id="nextTrack" aria-label="Следующий трек">▶|</button><button id="repeat" aria-label="Повтор">⟳</button></div>
    <div class="volume-area"><span>◖))</span><input id="volume" type="range" min="0" max="1" step=".01" value=".72"><button id="fullscreen" aria-label="Во весь экран">⛶</button></div>
    <div class="player-progress"><span id="progress"></span></div>
  </aside>

  <div class="welcome-modal" id="welcome"><div class="welcome-panel"><span>ЫТЫКТААХ / ДОБРО ПОЖАЛОВАТЬ</span><h2>Север приветствует тебя</h2><p>Открой для себя культуру, традиции и легенды народа Саха.</p><button id="closeWelcome">Продолжить</button></div></div>
  <audio id="music" src="/assets/yakut-welcome.mp3" preload="metadata" loop></audio>
`;

const audio=document.querySelector("#music");
const hint=document.querySelector("#hint");
const people=document.querySelector("#people");
const modal=document.querySelector("#welcome");
const playButton=document.querySelector("#playPause");
const waveform=document.querySelector(".waveform");
let discordSdk=null;

async function connectDiscord(){
  try{
    discordSdk=new DiscordSDK(CLIENT_ID);
    await discordSdk.ready();
    hint.textContent="Discord подключён · активность запущена";
    await refreshParticipants();
    setInterval(refreshParticipants,10000);
  }catch(error){
    console.info("Discord SDK is available when launched as an Activity.",error);
    hint.textContent="Предпросмотр сайта · запусти его через Discord Activity для подключения";
  }
}
async function refreshParticipants(){
  if(!discordSdk)return;
  try{
    const result=await discordSdk.commands.getInstanceConnectedParticipants();
    people.innerHTML="УЧАСТНИКИ АКТИВНОСТИ <b>"+(result?.participants?.length??0)+"</b>";
  }catch{people.innerHTML="УЧАСТНИКИ АКТИВНОСТИ <b>—</b>";}
}
async function play(){
  try{await audio.play();playButton.textContent="Ⅱ";waveform.classList.add("playing");document.querySelector("#listen .listen-icon").textContent="Ⅱ";}
  catch{hint.textContent="Нажми ещё раз, чтобы разрешить воспроизведение музыки";}
}
function pause(){
  audio.pause();playButton.textContent="▶";waveform.classList.remove("playing");document.querySelector("#listen .listen-icon").textContent="▶";
}
playButton.addEventListener("click",()=>audio.paused?play():pause());
document.querySelector("#listen").addEventListener("click",()=>audio.paused?play():pause());
document.querySelector("#navMusic").addEventListener("click",()=>audio.paused?play():pause());
document.querySelector("#volume").addEventListener("input",e=>audio.volume=Number(e.target.value));
document.querySelector("#restart").addEventListener("click",()=>{audio.currentTime=0;});
document.querySelector("#repeat").addEventListener("click",e=>{audio.loop=!audio.loop;e.currentTarget.classList.toggle("active",audio.loop);});
document.querySelector("#shuffle").addEventListener("click",e=>e.currentTarget.classList.toggle("active"));
document.querySelector("#nextTrack").addEventListener("click",()=>{audio.currentTime=0;play();});
audio.addEventListener("timeupdate",()=>{if(audio.duration)document.querySelector("#progress").style.width=(audio.currentTime/audio.duration*100)+"%";});
document.querySelector("#enter").addEventListener("click",()=>{modal.classList.add("visible");});
document.querySelector("#closeWelcome").addEventListener("click",()=>modal.classList.remove("visible"));
modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.remove("visible");});
document.querySelector("#menuButton").addEventListener("click",()=>document.querySelector(".navigation").classList.toggle("menu-open"));
document.querySelector("#fullscreen").addEventListener("click",()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.();});

const canvas=document.querySelector("#snow"),ctx=canvas.getContext("2d");
let width=0,height=0,flakes=[];
function resize(){
 const dpr=Math.min(devicePixelRatio||1,2);width=canvas.width=innerWidth*dpr;height=canvas.height=innerHeight*dpr;canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";
 flakes=Array.from({length:Math.min(90,Math.floor(innerWidth/13))},()=>({x:Math.random()*width,y:Math.random()*height,r:(Math.random()*1.5+.35)*dpr,s:(Math.random()*.45+.18)*dpr,p:Math.random()*6}));
}
function draw(){
 ctx.clearRect(0,0,width,height);
 for(const f of flakes){f.y+=f.s;f.x+=Math.sin(f.p+=.008)*.18;if(f.y>height+5){f.y=-5;f.x=Math.random()*width;}ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fillStyle="rgba(238,247,247,.7)";ctx.fill();}
 requestAnimationFrame(draw);
}
addEventListener("resize",resize);resize();draw();connectDiscord();
