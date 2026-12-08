(function(){
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var music   = document.getElementById("music");
  var intro   = document.getElementById("intro");
  var enter   = document.getElementById("enter");
  var sound   = document.getElementById("sound");
  var site    = document.getElementById("site");

  /* ---------------- music ---------------- */
  var TARGET_VOL = 0.7;
  var fadeTimer = null;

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
    if(p && p.then){ return p.then(ok); }
    ok();
    return Promise.resolve();
  }

  // يحاول يشغّل الموسيقى أول ما تنفتح الصفحة. أغلب المتصفحات تمنع الصوت
  // قبل أي لمسة، فإذا انمنع يشتغل مع أول ضغطة على "افتحي".
  playMusic().catch(function(){ setSoundUI(false); });

  sound.addEventListener("click", function(){
    if(music.paused){
      playMusic().catch(function(){});
    }else{
      setSoundUI(false);
      fadeTo(0, 600, function(){ music.pause(); });
    }
  });

  /* ---------------- opening ---------------- */
  enter.addEventListener("click", function(){
    if(music.paused){ playMusic().catch(function(){}); }
    intro.classList.add("gone");
    document.body.classList.remove("is-locked");
    site.removeAttribute("aria-hidden");
    setTimeout(function(){ intro.remove(); }, 1800);
    snow.boost();
  });

  /* ---------------- reveal on scroll ---------------- */
  var revealEls = document.querySelectorAll(".letter-body p, blockquote, .block-title, .list li, .envelope, .ending > *, .num");
  revealEls.forEach(function(el){ el.classList.add("reveal"); });
  if("IntersectionObserver" in window && !reduced){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold:0.2, rootMargin:"0px 0px -6% 0px" });
    revealEls.forEach(function(el){ io.observe(el); });
  }else{
    revealEls.forEach(function(el){ el.classList.add("in"); });
  }

  /* ---------------- gift ---------------- */
  var envelope = document.getElementById("envelope");
  var openGift = document.getElementById("open-gift");
  var giftInner = document.getElementById("gift-inner");
  openGift.addEventListener("click", function(){
    envelope.classList.add("open");
    openGift.setAttribute("aria-expanded", "true");
    giftInner.hidden = false;
    snow.boost();
  });

  /* ---------------- snow ---------------- */
  var snow = (function(){
    var canvas = document.getElementById("snow");
    var ctx = canvas.getContext("2d");
    var flakes = [], w = 0, h = 0, dpr = 1, running = true, extra = 0;

    function resize(){
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(90, (w * h) / 14000));
      while(flakes.length < count){ flakes.push(make(true)); }
      flakes.length = count;
    }

    function make(anywhere){
      var depth = Math.random();               // 0 = far, 1 = near
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r: 0.6 + depth * 1.8,
        vy: 0.18 + depth * 0.55,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.004 + Math.random() * 0.008,
        a: 0.18 + depth * 0.45
      };
    }

    var wind = 0, windT = 0;
    function frame(){
      if(!running) return;
      ctx.clearRect(0, 0, w, h);
      windT += 0.002;
      wind = Math.sin(windT) * 0.25;
      var speed = 1 + extra;
      extra *= 0.985;
      for(var i = 0; i < flakes.length; i++){
        var f = flakes[i];
        f.sway += f.swaySpeed;
        f.y += f.vy * speed;
        f.x += Math.sin(f.sway) * 0.3 + wind * (f.r / 2);
        if(f.y > h + 6){ flakes[i] = make(false); continue; }
        if(f.x > w + 6) f.x = -6; else if(f.x < -6) f.x = w + 6;
        ctx.beginPath();
        ctx.fillStyle = "rgba(236,234,228," + f.a + ")";
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);

    if(reduced){
      // ثلج ثابت خفيف بدون حركة
      flakes.forEach(function(f){
        ctx.beginPath(); ctx.fillStyle = "rgba(236,234,228," + (f.a * 0.6) + ")";
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      });
      return { boost:function(){} };
    }

    document.addEventListener("visibilitychange", function(){
      var was = running;
      running = !document.hidden;
      if(running && !was) requestAnimationFrame(frame);
    });
    requestAnimationFrame(frame);

    return { boost:function(){ extra = 1.2; } };
  })();

})();
