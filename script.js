(function(){
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SPARKLE = '<svg viewBox="-10 -10 20 20"><path d="M0-10Q1.2-1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2-10 0Q-1.2-1.2 0-10Z" fill="currentColor"/></svg>';

  /* ================= music ================= */
  var music = document.getElementById("music");
  var sound = document.getElementById("sound");
  var TARGET_VOL = 0.75, fadeTimer = null;

  function fadeTo(vol, ms, done){
    clearInterval(fadeTimer);
    var start = music.volume, steps = Math.max(1, Math.round(ms / 50)), i = 0;
    fadeTimer = setInterval(function(){
      i++;
      music.volume = Math.min(1, Math.max(0, start + (vol - start) * (i / steps)));
      if(i >= steps){ clearInterval(fadeTimer); if(done) done(); }
    }, 50);
  }
  function setSoundUI(on){
    sound.classList.toggle("on", on);
    sound.setAttribute("aria-pressed", on ? "true" : "false");
    sound.setAttribute("aria-label", on ? "إيقاف الموسيقى" : "تشغيل الموسيقى");
  }
  function playMusic(){
    music.volume = 0;
    var p = music.play();
    var ok = function(){ setSoundUI(true); fadeTo(TARGET_VOL, 2500); };
    if(p && p.then) return p.then(ok);
    ok(); return Promise.resolve();
  }

  // يحاول يشغل الموسيقى أول ما تنفتح الصفحة
  // واذا المتصفح منع الصوت تشتغل مع أول ضغطة على افتحي
  playMusic().catch(function(){ setSoundUI(false); });

  sound.addEventListener("click", function(){
    if(music.paused){ playMusic().catch(function(){}); }
    else{ setSoundUI(false); fadeTo(0, 600, function(){ music.pause(); }); }
  });

  /* ================= stars ================= */
  (function(){
    var box = document.getElementById("stars");
    var n = window.innerWidth < 600 ? 45 : 80;
    for(var i = 0; i < n; i++){
      var s = document.createElement("span");
      var big = Math.random() < 0.18;
      s.className = "star" + (big ? "" : " dot") + (big && Math.random() < 0.5 ? " gold" : "");
      if(big){
        var size = 8 + Math.random() * 10;
        s.style.width = s.style.height = size + "px";
        s.innerHTML = SPARKLE;
      }
      s.style.left = (Math.random() * 100) + "%";
      s.style.top = (Math.random() * 100) + "%";
      s.style.setProperty("--d", (3 + Math.random() * 4) + "s");
      s.style.setProperty("--delay", (-Math.random() * 6) + "s");
      box.appendChild(s);
    }
  })();

  /* ================= opening ================= */
  var enter = document.getElementById("enter");
  enter.addEventListener("click", function(){
    if(music.paused) playMusic().catch(function(){});
    document.body.classList.remove("is-locked");
    document.body.classList.add("opened");
    burst(enter.parentNode, 18, "50%", "62%");
    snow.boost();
    meteorShower();
  });

  /* ================= reveal ================= */
  var revealEls = document.querySelectorAll(".reveal");
  if("IntersectionObserver" in window && !reduced){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold:0.18, rootMargin:"0px 0px -6% 0px" });
    revealEls.forEach(function(el, i){
      if(el.classList.contains("card")) el.style.transitionDelay = ((i % 2) * 0.12) + "s";
      io.observe(el);
    });
  }else{
    revealEls.forEach(function(el){ el.classList.add("in"); });
  }

  /* ================= sparkle burst ================= */
  function burst(host, count, left, top){
    if(reduced) return;
    var b = document.createElement("div");
    b.className = "burst";
    if(left){ b.style.left = left; b.style.top = top; }
    for(var i = 0; i < count; i++){
      var s = document.createElement("span");
      if(Math.random() < 0.4) s.className = "w";
      var a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 110;
      var size = 8 + Math.random() * 14;
      s.style.width = s.style.height = size + "px";
      s.style.setProperty("--x", (Math.cos(a) * d).toFixed(1) + "px");
      s.style.setProperty("--y", (Math.sin(a) * d - 30).toFixed(1) + "px");
      s.style.animationDelay = (Math.random() * 0.15) + "s";
      s.innerHTML = SPARKLE;
      b.appendChild(s);
    }
    host.style.position = host.style.position || "relative";
    host.appendChild(b);
    setTimeout(function(){ b.remove(); }, 1800);
  }

  /* ================= gift ================= */
  var giftBox = document.getElementById("gift-box");
  var giftStage = document.getElementById("gift-stage");
  var giftCard = document.getElementById("gift-card");
  giftBox.addEventListener("click", function(){
    if(giftBox.classList.contains("open")) return;
    giftBox.classList.add("open");
    giftStage.classList.add("open");
    giftBox.setAttribute("aria-expanded", "true");
    burst(giftStage, 36, "50%", "42%");
    setTimeout(function(){ burst(giftStage, 20, "50%", "38%"); }, 350);
    snow.boost();
    meteorShower();
    setTimeout(function(){
      giftCard.hidden = false;
      giftCard.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block:"start" });
    }, reduced ? 0 : 900);
  });

  /* ================= shooting stars ================= */
  var meteorBox = document.getElementById("meteors");
  function meteor(){
    if(reduced || document.hidden) return;
    var m = document.createElement("span");
    m.className = "meteor";
    var vw = window.innerWidth, vh = window.innerHeight;
    m.style.left = (vw * (0.25 + Math.random() * 0.85)) + "px";
    m.style.top = (vh * (Math.random() * 0.4)) + "px";
    m.style.setProperty("--ang", (-(24 + Math.random() * 18)) + "deg");
    m.style.setProperty("--len", (110 + Math.random() * 120) + "px");
    m.style.setProperty("--dist", (Math.max(vw, 500) * (0.5 + Math.random() * 0.4)) + "px");
    m.style.setProperty("--dur", (0.8 + Math.random() * 0.6) + "s");
    meteorBox.appendChild(m);
    setTimeout(function(){ m.remove(); }, 1600);
  }
  function meteorLoop(){
    meteor();
    if(Math.random() < 0.3) setTimeout(meteor, 260);
    setTimeout(meteorLoop, 2200 + Math.random() * 3200);
  }
  function meteorShower(){
    for(var i = 0; i < 6; i++) setTimeout(meteor, i * 180);
  }
  setTimeout(meteorLoop, 1200);

  /* ================= snow ================= */
  var snow = (function(){
    var canvas = document.getElementById("snow");
    var ctx = canvas.getContext("2d");
    var flakes = [], w = 0, h = 0, running = true, extra = 0;

    function make(anywhere){
      var depth = Math.random();
      var crystal = depth > 0.82;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -20,
        r: crystal ? 5 + Math.random() * 6 : 0.8 + depth * 2.4,
        vy: 0.25 + depth * 0.9,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.006 + Math.random() * 0.01,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.01,
        a: crystal ? 0.85 : 0.35 + depth * 0.55,
        crystal: crystal
      };
    }

    function resize(){
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(140, (w * h) / 7000));
      while(flakes.length < count) flakes.push(make(true));
      flakes.length = count;
    }

    function drawCrystal(f){
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.strokeStyle = "rgba(255,255,255," + f.a + ")";
      ctx.lineWidth = Math.max(1, f.r / 6);
      ctx.lineCap = "round";
      ctx.beginPath();
      for(var k = 0; k < 6; k++){
        ctx.moveTo(0, 0); ctx.lineTo(0, -f.r);
        ctx.moveTo(0, -f.r * 0.5); ctx.lineTo(-f.r * 0.28, -f.r * 0.75);
        ctx.moveTo(0, -f.r * 0.5); ctx.lineTo(f.r * 0.28, -f.r * 0.75);
        ctx.rotate(Math.PI / 3);
      }
      ctx.stroke();
      ctx.restore();
    }

    var windT = 0;
    function frame(){
      if(!running) return;
      ctx.clearRect(0, 0, w, h);
      windT += 0.0025;
      var wind = Math.sin(windT) * 0.35;
      var speed = 1 + extra;
      extra *= 0.98;
      for(var i = 0; i < flakes.length; i++){
        var f = flakes[i];
        f.sway += f.swaySpeed;
        f.rot += f.rotSpeed;
        f.y += f.vy * speed;
        f.x += Math.sin(f.sway) * 0.4 + wind * (0.4 + f.vy);
        if(f.y > h + 20){ flakes[i] = make(false); continue; }
        if(f.x > w + 20) f.x = -20; else if(f.x < -20) f.x = w + 20;
        if(f.crystal){ drawCrystal(f); }
        else{
          ctx.beginPath();
          ctx.fillStyle = "rgba(255,255,255," + f.a + ")";
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);

    if(reduced){
      flakes.forEach(function(f){
        if(f.crystal) drawCrystal(f);
        else{ ctx.beginPath(); ctx.fillStyle = "rgba(255,255,255," + f.a + ")"; ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); }
      });
      return { boost:function(){} };
    }

    document.addEventListener("visibilitychange", function(){
      var was = running;
      running = !document.hidden;
      if(running && !was) requestAnimationFrame(frame);
    });
    requestAnimationFrame(frame);
    return { boost:function(){ extra = 1.6; } };
  })();

})();
