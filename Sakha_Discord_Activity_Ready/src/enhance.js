const header=document.querySelector("header");
if(header&&!header.querySelector(".main-nav")){
 header.insertAdjacentHTML("beforeend",'<nav class="main-nav"><a href="#culture">♜ КУЛЬТУРА</a><a href="#traditions">⌁ ТРАДИЦИИ</a><a href="#myths">✧ МИФОЛОГИЯ</a><button id="navMusic">♫ МУЗЫКА</button></nav><button class="mobile-menu" id="mobileMenu">☰</button>');
}
const hero=document.querySelector(".hero");
if(hero){
 hero.insertAdjacentHTML("afterend",'<section class="feature-grid"><a class="feature-card card-culture" href="#culture"><span class="card-shade"></span><span class="card-content"><strong>Культура народа Саха</strong><small>Уникальная культура и искусство<br>якутского народа</small></span><span class="card-arrow">↗</span></a><a class="feature-card card-traditions" href="#traditions"><span class="card-shade"></span><span class="card-content"><strong>Традиции и обычаи</strong><small>Древние традиции, живущие<br>в наших сердцах</small></span><span class="card-arrow">↗</span></a><a class="feature-card card-myths" href="#myths"><span class="card-shade"></span><span class="card-content"><strong>Легенды Севера</strong><small>Духовные легенды и предания<br>Якутии</small></span><span class="card-arrow">↗</span></a></section><section class="story-sections"><article id="culture"><small>01 / НАСЛЕДИЕ</small><h2>Культура народа Саха</h2><p>Музыка, олонхо, ремёсла и искусство — живая память народа, передаваемая из поколения в поколение.</p></article><article id="traditions"><small>02 / ОБЫЧАИ</small><h2>Традиции и обычаи</h2><p>Ысыах, уважение к природе и гостеприимство раскрывают особое отношение народа Саха к миру.</p></article><article id="myths"><small>03 / ПРЕДАНИЯ</small><h2>Легенды Севера</h2><p>Истории о духах природы, древних героях и бескрайнем северном небе создают особый мир преданий.</p></article></section>');
 const art=hero.querySelector(".art");
 if(art){art.insertAdjacentHTML("beforeend",'<div class="horse-silhouette" aria-hidden="true">♞</div><div class="sacred-poles" aria-hidden="true"><i></i><i></i><i></i></div><div class="aurora-ribbon"></div>');}
}
const audio=document.querySelector("#music");
if(audio){
 document.body.insertAdjacentHTML("beforeend",'<div class="music-player"><div class="track"><span class="sound-wave"><i></i><i></i><i></i><i></i><i></i></span><span><b>Саха — Дух Севера</b><small>Музыка народа Саха</small></span></div><div class="player-controls"><button id="trackStart">|◀</button><button class="main-play" id="trackToggle">▶</button><button id="trackRepeat">⟳</button></div><div class="volume-control"><span>◖))</span><input id="trackVolume" type="range" min="0" max="1" step=".01" value=".72"></div><div class="progress-track"><span id="trackProgress"></span></div></div>');
 const toggle=document.querySelector("#trackToggle"),wave=document.querySelector(".sound-wave");
 const play=async()=>{try{await audio.play();toggle.textContent="Ⅱ";toggle.classList.add("playing");wave.classList.add("active");}catch{document.querySelector("#soundText")?.replaceChildren("НАЖМИ ДЛЯ МУЗЫКИ");}};
 const pause=()=>{audio.pause();toggle.textContent="▶";toggle.classList.remove("playing");wave.classList.remove("active");};
 toggle.addEventListener("click",()=>audio.paused?play():pause());
 document.querySelector("#trackStart").addEventListener("click",()=>audio.currentTime=0);
 document.querySelector("#trackRepeat").addEventListener("click",e=>{audio.loop=!audio.loop;e.currentTarget.classList.toggle("selected",audio.loop);});
 document.querySelector("#trackVolume").addEventListener("input",e=>audio.volume=Number(e.target.value));
 audio.addEventListener("timeupdate",()=>{if(audio.duration)document.querySelector("#trackProgress").style.width=(audio.currentTime/audio.duration*100)+"%";});
 document.querySelector("#navMusic")?.addEventListener("click",()=>audio.paused?play():pause());
 document.querySelector("#listen")?.addEventListener("click",()=>audio.paused?play():pause());
 document.querySelector("#sound")?.addEventListener("click",()=>audio.paused?play():pause());
}
document.querySelector("#mobileMenu")?.addEventListener("click",()=>document.querySelector(".main-nav")?.classList.toggle("open"));
