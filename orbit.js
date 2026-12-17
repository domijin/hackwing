// An illustrated orbital model, independent of the recorded hackathon results.
(() => {
  const stage = document.getElementById("orbit-stage");
  if (!stage) return;
  stage.innerHTML = `
    <style>
    #orbit-stage{position:relative;margin:24px 0;background:#061327;color:#edfaff;border-radius:22px;overflow:hidden;text-align:left;font:14px/1.45 system-ui}
    .orbit-dock{position:fixed;right:clamp(12px,3vw,36px);bottom:calc(var(--player-height,76px) + 12px);width:clamp(180px,26vw,320px);z-index:8;pointer-events:none;visibility:hidden;opacity:0;transform:translate(34px,-22px) scale(.85);transform-origin:right bottom;background:#061327;color:#eff9ff;border:1px solid #496785;border-radius:12px;overflow:hidden;box-shadow:0 10px 32px #0005;transition:transform .36s ease-in,opacity .30s ease-in,visibility 0s linear .36s}
    .orbit-dock[data-visible]{visibility:visible;opacity:1;transform:none;transition:transform .38s cubic-bezier(.2,.7,.24,1),opacity .24s ease-out}
    .orbit-dock canvas{display:block;width:100%;height:auto;max-height:24svh;object-fit:contain}
    .orbit-dock figcaption{font:600 11px system-ui;padding:6px 9px}
    @media(max-width:700px){.orbit-dock{width:min(46vw,178px)}}
    @media(prefers-reduced-motion:reduce){.orbit-dock,.orbit-dock[data-visible]{transition:none;transform:none}}
    #orbit-stage canvas{display:block;width:100%;height:clamp(285px,39vw,470px)}
    #orbit-stage .legend{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:14px 16px 0}
    #orbit-stage .legend-row{display:flex;flex-direction:column;gap:3px;text-align:left;font:600 13px/1.3 system-ui;color:#dff1ff;background:#0d2036;border:1px solid #63819a;border-radius:8px;padding:9px 11px;min-height:40px;cursor:pointer}
    #orbit-stage .legend-row span{font:400 11px/1.35 system-ui;color:#aec4da}
    #orbit-stage .legend-row[aria-pressed=true]{background:#92f6d3;color:#092638;border-color:transparent}
    #orbit-stage .legend-row[aria-pressed=true] span{color:#14503f}
    #orbit-stage .legend-row:hover{border-color:#fff}
    #orbit-stage .motion{flex:0 0 auto;font:600 12px/1.3 ui-monospace,monospace;color:#dff1ff;background:transparent;border:1px solid #63819a;border-radius:999px;padding:8px 12px;min-height:32px;cursor:pointer}
    #orbit-stage .motion:hover{border-color:#fff}
    #orbit-stage .scrub{display:flex;align-items:center;gap:12px;padding:12px 16px 0}
    #orbit-stage .scrub input[type=range]{flex:1;min-width:120px;min-height:28px;accent-color:#92f6d3}
    #orbit-stage .scrub .scrub-time{font:500 12px/1.3 ui-monospace,monospace;color:#aec4da;white-space:nowrap}
    #orbit-stage .beats{position:relative;height:12px;margin:0 16px}
    #orbit-stage .beats i{position:absolute;top:0;width:2px;height:7px;background:#63819a;transform:translateX(-1px)}
    #orbit-stage .beats i.on{background:#92f6d3}
    #orbit-stage .readout{padding:10px 20px 18px;border-top:1px solid #25435c}
    #orbit-stage small{display:block;color:#aec4da;margin-top:6px;font:12px/1.4 system-ui}
    #orbit-stage .crew{position:absolute;left:16px;bottom:72px;width:clamp(150px,21vw,224px);margin:0;background:#f8f4e9;border:1px solid #3c5b74;border-radius:10px;overflow:hidden;box-shadow:0 8px 22px #0007}
    #orbit-stage .crew svg{display:block;width:100%;height:auto}
    #orbit-stage .crew figcaption{font:600 10px/1.35 ui-monospace,monospace;color:#415d50;background:#ece4d2;padding:5px 8px}
    @media(max-width:540px){#orbit-stage .legend{grid-template-columns:repeat(2,minmax(0,1fr));padding:10px 10px 0}#orbit-stage .legend-row{font-size:12px;padding:7px 9px}#orbit-stage .scrub{padding:10px 10px 0}#orbit-stage .beats{margin:0 10px}#orbit-stage .crew{width:124px;left:8px;bottom:64px}#orbit-stage .crew figcaption{font-size:9px}}
    </style>
    <div class="legend" role="group" aria-label="Scene chapters and legend">
      <button type="button" class="legend-row" data-chapter="0" aria-pressed="true"><b>Fleet</b><span>One busy orbit; every station shared the risk.</span></button>
      <button type="button" class="legend-row" data-chapter="1" aria-pressed="false"><b>Cascade</b><span>2:33 PM · Debris swept the fleet. 205 stations lost.</span></button>
      <button type="button" class="legend-row" data-chapter="2" aria-pressed="false"><b>Rebuild</b><span>2:48 PM · Rebuild across four orbits, including EML-1 and EML-4.</span></button>
      <button type="button" class="legend-row" data-chapter="3" aria-pressed="false"><b>Solar system</b><span>The Sun's planets — where the fleet sits among them.</span></button>
    </div>
    <div class="scrub"><button type="button" class="motion">Pause</button><input type="range" data-scrub min="0" max="93.06" step="0.05" value="0" aria-label="Scrub the narration timeline"><span class="scrub-time">0:00 / 1:33</span></div>
    <div class="beats" aria-hidden="true"></div>
    <canvas role="img" aria-label="Sunlit Earth, Moon and an orbiting fleet watched by three hackers at mission control. Select a chapter to see how a debris cascade changed the team's strategy."></canvas>
    <figure class="crew">
      <svg viewBox="0 0 240 132" role="img" aria-label="Three teammates and Astra the bird at their laptops">
        <rect width="240" height="132" fill="#f8f4e9"/>
        <path d="M0 104h240v28H0z" fill="#e6ddc9"/>
        <g>
          <rect x="70" y="40" width="54" height="36" rx="4" fill="#192521"/>
          <path d="M78 50h20M78 60h30M78 70h14" stroke="#72f1cf" stroke-width="3" stroke-linecap="round"/>
          <path d="M93 76v10M83 86h20" stroke="#192521" stroke-width="5" stroke-linecap="round"/>
          <rect x="132" y="46" width="44" height="30" rx="4" fill="#192521"/>
          <path d="M139 55h20M139 64h24" stroke="#72f1cf" stroke-width="3" stroke-linecap="round"/>
          <path d="M150 76v8M141 84h18" stroke="#192521" stroke-width="5" stroke-linecap="round"/>
        </g>
        <g>
          <path d="M12 104c2-17 13-25 25-25s23 8 25 25z" fill="#b6583e"/>
          <circle cx="37" cy="66" r="11" fill="#e4ae7f"/>
          <path d="M26 64c2-11 21-13 24-2 1 4-2 8-5 7-3-4-12-5-19-2z" fill="#242b25"/>
          <path d="M61 92l14-9" stroke="#e4ae7f" stroke-width="7" stroke-linecap="round"/>
        </g>
        <g>
          <path d="M96 104c2-18 13-26 26-26s24 8 26 26z" fill="#4c827e"/>
          <circle cx="122" cy="64" r="11" fill="#9f614c"/>
          <path d="M111 62c2-11 21-13 24-2 1 4-2 8-5 7-3-4-12-5-19-2z" fill="#211f28"/>
          <path d="M146 90l14-8" stroke="#9f614c" stroke-width="7" stroke-linecap="round"/>
        </g>
        <g>
          <path d="M180 104c2-17 13-25 25-25s23 8 25 25z" fill="#d1af78"/>
          <circle cx="205" cy="66" r="11" fill="#c78265"/>
          <path d="M194 64c2-11 21-13 24-2 1 4-2 8-5 7-3-4-12-5-19-2z" fill="#493435"/>
          <path d="M182 92l-12-8" stroke="#c78265" stroke-width="7" stroke-linecap="round"/>
        </g>
        <g fill="#72f1cf">
          <path d="M104 30q-9 1-12-7 8-1 12 3 1-6 7-5l2 3 4 1-4 2q-3 7-10 6l-5 2 2-5z"/>
        </g>
        <path d="M96 28l3-2m2 6h1" stroke="#25836e" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      </svg>
      <figcaption>Three hackers at mission control</figcaption>
    </figure>
    <div class="readout"><div aria-live="polite"></div><small>Illustrated simulation · Distances and time compressed · No live telemetry</small></div>`;
  const canvas = stage.querySelector("canvas"), c = canvas.getContext("2d");
  const dock = document.createElement("figure");
  dock.className = "orbit-dock";
  dock.setAttribute("aria-hidden", "true");
  const dockCanvas = document.createElement("canvas");
  const dockCaption = document.createElement("figcaption");
  const dockContext = dockCanvas.getContext("2d");
  dockCanvas.width = 640;
  dock.append(dockCanvas, dockCaption);
  document.body.append(dock);
  const player = document.getElementById("player");
  if (player && "ResizeObserver" in window) {
    new ResizeObserver(() => dock.style.setProperty("--player-height", player.offsetHeight + "px")).observe(player);
  }
  let narrating = false;
  let dockVisible = false;
  const buttons = [...stage.querySelectorAll("[data-chapter]")];
  const motionButton = stage.querySelector(".motion");
  const scrub = stage.querySelector("[data-scrub]");
  const scrubTime = stage.querySelector(".scrub-time");
  const beatRail = stage.querySelector(".beats");
  const notes = [
    "One busy orbit; every station shared the risk.",
    "2:33 PM · Debris swept the fleet. 205 stations lost.",
    "2:48 PM · Rebuild across four orbits, including EML-1 and EML-4.",
    "The Sun's planets — where the fleet sits among them."
  ];
  // The narration sections on this page carry their own starts; the scene
  // chapters follow them, so audio and picture land together. Read them
  // lazily: the script can run before the story cards are parsed.
  function readBeats() {
    return Array.from(document.querySelectorAll("[data-start]"))
      .map((section) => Number(section.dataset.start))
      .filter((start) => Number.isFinite(start));
  }
  let beats = readBeats();
  const CHAPTER_FOR_BEAT = [0, 0, 1, 2, 3];
  const TOLERANCE_MS = 500;
  let chapter = 0, time = 0, width, height, visible = false, last = 0, frame;
  let running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let dragging = false, resumeAfterDrag = false;
  const tau = Math.PI * 2;
  let seed = 4976;
  function rand() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const stars = Array.from({length:560}, () => [rand(),rand(),rand()]);
  function disk(x,y,r,fill) {
    c.fillStyle = fill;
    c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
  }
  function halo(x,y,r,color) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,"transparent");
    disk(x,y,r,g);
  }
  // Precompute shaded spheres with procedural terrain, cloud bands and night lights.
  function globe(moon) {
    const surface = document.createElement("canvas");
    surface.width = surface.height = 480;
    const ctx = surface.getContext("2d"), pixels = ctx.createImageData(480,480);
    for (let j=0;j<480;j++) for (let i=0;i<480;i++) {
      const x=(i-240)/240,y=(j-240)/240,z=Math.sqrt(1-x*x-y*y);
      if (!z) continue;
      const u=Math.atan2(x,z),v=Math.asin(y);
      const noise = (s) => Math.sin(s*u+2*Math.sin(v*s*.7))+Math.sin(s*v-u*s*.43)+Math.cos(s*(u+v));
      const terrain=noise(5)+.52*noise(12)+.22*noise(29)+.12*noise(87)+rand()*.18;
      const cloud=noise(15)+noise(32)*.5+noise(68)*.32+rand()*.55;
      const light=Math.max(0,-.87*x-.38*y+.31*z),rim=(1-z)**3;
      const land=terrain>.54;
      let color=moon ? [194,188,173].map(n=>n+terrain*14+rand()*18)
        : Math.abs(y)>.9 || cloud>2.1 ? [232,249,250]
        : land ? [75+terrain*21,167,128] : [15,102+terrain*11,186+terrain*14];
      if (!moon && land && !light && rand()>.98) color=[1800,1150,450];
      const k=4*(j*480+i);
      color.forEach((value,index)=>pixels.data[k+index]=value*(.09+light)+[4,11,24][index]+rim*(moon?20:[30,166,245][index]));
      pixels.data[k+3]=255;
    }
    ctx.putImageData(pixels,0,0);
    return surface;
  }
  const earth=globe(false), moon=globe(true);
  function station(x,y,angle,s) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(s,s);
    c.fillStyle="#e0f3ff"; c.fillRect(-15,-1,30,2);
    for (const dir of [-1,1]) {
      c.fillStyle="#f1b661"; c.fillRect(dir*11-6,-5,12,10);
      c.fillStyle="#2859a5";
      for (let i=0;i<3;i++) c.fillRect(dir*11-5+i*3.5,-4,3,8);
    }
    c.fillStyle="#bcd7e2"; c.fillRect(-3,-8,6,16);
    c.fillStyle="#fff"; c.fillRect(-3,-6,2,9);
    disk(0,-8,1.7,"#83ffe4"); c.restore();
  }
  // Periods in Earth years. Orbit spacing and planet sizes are illustrative.
  const planets = [
    ["Mercury",.241,3,"#b8a695"],["Venus",.615,6,"#ebb777"],
    ["Earth",1,7,"#408bea"],["Mars",1.881,5,"#ea7850"],
    ["Jupiter",11.86,16,"#e8b989"],["Saturn",29.46,12,"#edda98"],
    ["Uranus",84,8,"#7fdbe5"],["Neptune",164.8,8,"#4f8cec"]
  ];
  function solar(w,h) {
    const x=w/2,y=h/2;
    halo(x,y,Math.min(w,h)*.36,"#ef883a");
    disk(x,y,Math.min(w,h)*.044,"#fff2b0");
    planets.forEach(([name,period,size,color],i)=>{
      const a=w*(.075+.052*i), b=h*(.09+.046*i);
      const phase=i*2.4+time*.24/period;
      c.beginPath();c.ellipse(x,y,a,b,0,0,tau);
      c.strokeStyle="#9fc2de52";c.stroke();
      const px=x+a*Math.cos(phase),py=y+b*Math.sin(phase);
      const radius=size*Math.min(1,w/520);
      if(i===2) c.drawImage(earth,px-radius,py-radius,2*radius,2*radius);
      else {
        const shade=c.createLinearGradient(px,py,px+radius*Math.cos(phase),py+radius*Math.sin(phase));
        shade.addColorStop(0,color);shade.addColorStop(1,"#101c35");
        disk(px,py,radius,shade);
      }
      if(i===5){
        c.beginPath();c.ellipse(px,py,radius*1.7,radius*.42,-.35,0,tau);
        c.strokeStyle="#efdbab";c.stroke();
      }
      if(i===2 || (w>640 && i>=4)){
        c.fillStyle="#e3f5ff";c.font="12px system-ui";c.textAlign="center";
        c.fillText(name,px,py+radius+15);
      }
    });
  }
  function drawScene() {
    const w=width,h=height, r=Math.min(w*.145,h*.27),x=w*.44,y=h*.53;
    c.fillStyle="#061327"; c.fillRect(0,0,w,h);
    halo(w*.72,h*.28,w*.57,"#153d62"); halo(w*.2,h*.9,w*.42,"#173953");
    for (const [a,b,m] of stars) {
      c.globalAlpha=.22+.72*m; disk(a*w,b*h,.24+m**5*1.1,"#e0f7ff");
    }
    c.globalAlpha=1;
    if(chapter===3) return solar(w,h);
    const sx=w*.065,sy=h*.19;
    halo(sx,sy,r*2,"#e27937"); halo(sx,sy,r*.85,"#ffbc64"); disk(sx,sy,r*.23,"#ffefc1");
    for(let i=0;i<3;i++){
      c.beginPath(); c.ellipse(sx,sy,w*(.32+i*.27),h*(.35+i*.26),.2,0,tau);
      c.strokeStyle="#829cb52e"; c.stroke();
    }
    const mx=w*.835+Math.cos(time*.035)*r*.13,my=h*.29+Math.sin(time*.035)*r*.5;
    c.drawImage(moon,mx-r*.31,my-r*.31,r*.62,r*.62);
    const front=[];
    const count=chapter===2?4:1;
    for(let i=0;i<count;i++){
      const ox=i>1?mx:x,oy=i>1?my:y;
      const a=r*[2.24,1.65,.81,1.09][i],b=a*.38,tilt=[-.32,.53,-.56,.76][i];
      c.beginPath();c.ellipse(ox,oy,a,b,tilt,0,tau);
      c.strokeStyle=chapter===1?"#fa8759":"#73daca95"; c.lineWidth=1; c.stroke();
      const n=chapter===1?205:chapter===2?4:12;
      for(let k=0;k<n;k++){
        const phase=tau*k/n+time*.19*(r*2/a)**1.5;
        const spread=chapter===1?Math.sin(k*34)*.28:0;
        const dx=a*Math.cos(phase)*(1+spread),dy=b*Math.sin(phase)*(1+spread)+spread*r;
        const px=ox+dx*Math.cos(tilt)-dy*Math.sin(tilt),py=oy+dx*Math.sin(tilt)+dy*Math.cos(tilt);
        const paint=()=> {
          if(chapter===1) {
            disk(px,py,1+k%3*.42,k%4?"#ff9464":"#fff4c0");
            if(k%21===0) halo(px,py,12,"#ff622c");
          } else station(px,py,tilt+.24*Math.sin(phase),Math.min(1,r/95)*(i>1?.54:1)*(dy>0?1:.68));
        };
        if(dy>0) front.push(paint); else paint();
      }
    }
    halo(x,y,r*1.33,"#2cbbff"); c.drawImage(earth,x-r,y-r,r*2,r*2);
    front.forEach(paint=>paint());
    c.font="600 11px ui-monospace,monospace"; c.textAlign="center"; c.fillStyle="#cbecff";
    c.fillText("EARTH",x,y+r+21); c.fillText("MOON",mx,my-r*.31-11);
  }
  function draw() {
    if (!width || !height) return;
    drawScene();
    if (!dockVisible || !dockContext) return;
    const dockHeight = Math.max(1, Math.round(dockCanvas.width * height / width));
    if (dockCanvas.height !== dockHeight) dockCanvas.height = dockHeight;
    dockContext.drawImage(canvas, 0, 0, dockCanvas.width, dockCanvas.height);
  }
  function updateDock() {
    dockVisible = narrating && !visible;
    dock.toggleAttribute("data-visible", dockVisible);
    refresh();
  }
  function tick(now) {
    if (last && now-last<32) { frame=requestAnimationFrame(tick); return; }
    if (last) time+=Math.min(.08,(now-last)/1000);
    last=now; draw(); frame=requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame); last=0;
    motionButton.textContent=running?"Pause":"Play";
    motionButton.setAttribute("aria-label",motionButton.textContent+" orbital motion");
    if ((visible || dockVisible) && width && running && !document.hidden) frame=requestAnimationFrame(tick);
    else if(width) draw();
  }
  function select(i) {
    chapter=i;
    dockCaption.textContent = buttons[i].querySelector("b").textContent + " · Illustrated simulation";
    buttons.forEach((button,k)=>button.setAttribute("aria-pressed",String(i===k)));
    stage.querySelector("[aria-live]").textContent=notes[i];
    if(width) draw();
  }
  buttons.forEach((button,i)=>{
    button.onclick=()=>{
      select(i);
      seekTo(beatForChapter(i), true);
    };
  });
  motionButton.onclick=()=>{running=!running;refresh()};

  // --- narration sync: the timeline drives the scene, the scene follows the audio ---
  // The audio element is the single source of truth. The shared player may run
  // before or after this script, so follow the element's own events and use
  // the player's API only when it is already up (seek, play, pause).
  const audio = document.querySelector("#audio");
  const format = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  function chapterForTime(seconds) {
    if (!beats.length) beats = readBeats();
    let index = 0;
    for (let i = 0; i < beats.length; i++) {
      if (seconds >= beats[i] - TOLERANCE_MS / 1000) index = i;
    }
    return CHAPTER_FOR_BEAT[index] ?? 0;
  }
  function beatForChapter(index) {
    if (!beats.length) beats = readBeats();
    const beat = CHAPTER_FOR_BEAT.indexOf(index);
    return beat >= 0 && beats[beat] !== undefined ? beats[beat] : 0;
  }
  function paintBeats(duration) {
    if (!beats.length || !duration || beatRail.children.length) return;
    beats.forEach((start) => {
      const mark = document.createElement("i");
      mark.style.left = Math.min(100, (start / duration) * 100) + "%";
      beatRail.appendChild(mark);
    });
  }
  function paintBeatState(seconds) {
    if (!beats.length) beats = readBeats();
    let index = 0;
    for (let i = 0; i < beats.length; i++) if (seconds >= beats[i] - TOLERANCE_MS / 1000) index = i;
    Array.from(beatRail.children).forEach((mark, i) => mark.classList.toggle("on", i <= index));
  }
  function showTime(seconds, duration) {
    scrubTime.textContent = format(seconds) + " / " + format(duration || 0);
  }
  function syncTo(seconds, duration) {
    const span = duration || (audio && Number.isFinite(audio.duration) ? audio.duration : Number(scrub.max));
    if (!dragging) scrub.value = String(seconds);
    if (span) {
      scrub.max = String(span);
      paintBeats(span);
    }
    showTime(seconds, span);
    paintBeatState(seconds);
    const next = chapterForTime(seconds);
    if (next !== chapter) select(next);
  }
  function playerApi() {
    return typeof window.hackwingPlayer === "object" ? window.hackwingPlayer : null;
  }
  function seekTo(seconds, play) {
    const api = playerApi();
    if (api) {
      api.seek(seconds);
      if (play) api.play(seconds);
    } else if (audio) {
      audio.currentTime = seconds;
      if (play) audio.play();
    }
  }
  function pauseAudio() {
    const api = playerApi();
    if (api) api.pause();
    else if (audio) audio.pause();
  }
  function audioPlaying() {
    const api = playerApi();
    if (api) return api.playing;
    return audio ? !audio.paused : false;
  }
  if (audio) {
    audio.addEventListener("playing", () => { narrating = true; updateDock(); });
    for (const event of ["pause", "ended", "error"]) {
      audio.addEventListener(event, () => { narrating = false; updateDock(); });
    }
    audio.addEventListener("timeupdate", () => syncTo(audio.currentTime, Number.isFinite(audio.duration) ? audio.duration : 0));
    audio.addEventListener("loadedmetadata", () => syncTo(audio.currentTime, audio.duration));
    audio.addEventListener("ended", () => syncTo(audio.currentTime, audio.duration));
  }
  // The story cards that carry the narration starts may not be parsed yet
  // when this script runs; pick them up as soon as the document is ready.
  const begin = () => {
    beats = readBeats();
    syncTo(0, Number(scrub.max));
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin);
  else begin();

  scrub.addEventListener("pointerdown", () => {
    dragging = true;
    resumeAfterDrag = audioPlaying();
    pauseAudio();
  });
  scrub.addEventListener("input", () => {
    const seconds = Number(scrub.value);
    select(chapterForTime(seconds));
    showTime(seconds, Number(scrub.max));
    paintBeatState(seconds);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    const seconds = Number(scrub.value);
    seekTo(seconds, resumeAfterDrag);
    resumeAfterDrag = false;
  };
  scrub.addEventListener("pointerup", endDrag);
  scrub.addEventListener("pointercancel", endDrag);
  scrub.addEventListener("change", endDrag);

  new ResizeObserver(()=>{
    width=canvas.clientWidth; height=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=width*ratio;canvas.height=height*ratio;c.setTransform(ratio,0,0,ratio,0,0); draw();
  }).observe(canvas);
  if ("IntersectionObserver" in window) {
    // Measure the native illustration, so the legend or its footer cannot keep it parked.
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;updateDock()}).observe(canvas);
  } else {
    visible = true;
  }
  document.addEventListener("visibilitychange",refresh);
  select(0);refresh();
})();
