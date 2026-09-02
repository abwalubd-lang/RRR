
(function(){
  "use strict";

  /* ============================================================
     المتغيرات المهمة — عدّلي هنا بسهولة
     ============================================================ */
  const HER_NAME    = "رفيف";
  const SECRET_CODE = "The Notebook";     // الرقم السري لدخول الموقع
  const GIFT_CODE   = "3Q6M-GT8D-2H3Q"; // كود الهدية (لا يظهر في الصفحة إلا في النهاية)
  // ملاحظة: الأغنية مدمجة الآن مباشرة داخل عنصر <audio> بالأسفل (Base64)، ما تحتاجين ملف منفصل

  const WRONG_MESSAGES = [
    "همم… مو هذا الرقم 🤍",
    "جربي مرة ثانية، أحس إنك قريبة 👀",
    "قربتي أكيد، حاولي مرة ثانية 🌻"
  ];

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reducedMotion){ document.body.classList.add("reduced-motion"); }

  /* ============================================================
     أدوات مساعدة: بتلات ورد / توهج
     ============================================================ */
  const petalLayer = document.getElementById("petal-layer");
  const glowBurst   = document.getElementById("glow-burst");
  const PETAL_EMOJIS = ["🌸","🌼","🤍"];

  function spawnPetals(count){
    if(reducedMotion) return;
    for(let i=0;i<count;i++){
      const p = document.createElement("span");
      p.className = "petal";
      p.textContent = PETAL_EMOJIS[Math.floor(Math.random()*PETAL_EMOJIS.length)];
      const left = Math.random()*100;
      const duration = 3 + Math.random()*2.2;
      const delay = Math.random()*0.6;
      const drift = (Math.random()*80 - 40) + "px";
      p.style.left = left + "vw";
      p.style.fontSize = (14 + Math.random()*12) + "px";
      p.style.setProperty("--drift", drift);
      p.style.animationDuration = duration + "s";
      p.style.animationDelay = delay + "s";
      petalLayer.appendChild(p);
      setTimeout(()=> p.remove(), (duration+delay)*1000 + 200);
    }
  }

  function playGlow(){
    if(reducedMotion){ return; }
    glowBurst.classList.remove("play");
    void glowBurst.offsetWidth; // restart animation
    glowBurst.classList.add("play");
  }

  /* ============================================================
     شاشة الرقم السري
     ============================================================ */
  const lockScreen  = document.getElementById("lock-screen");
  const lockForm     = document.getElementById("lock-form");
  const secretInput  = document.getElementById("secret-input");
  const lockHint      = document.getElementById("lock-hint");
  const site           = document.getElementById("site");
  const guessHintBtn    = document.getElementById("guess-hint-btn");
  const guessHintText     = document.getElementById("guess-hint-text");
  let wrongAttempts = 0;

  lockForm.addEventListener("submit", function(e){
    e.preventDefault();
    const value = secretInput.value.trim();

    if(value.toLowerCase() === SECRET_CODE.toLowerCase()){
      unlockSite();
    }else{
      showWrongMessage();
      wrongAttempts++;
      if(wrongAttempts >= 3 && guessHintBtn){
        guessHintBtn.classList.remove("hidden");
        guessHintBtn.classList.add("visible");
      }
    }
  });

  if(guessHintBtn){
    guessHintBtn.addEventListener("click", function(){
      if(guessHintText){
        guessHintText.textContent = "شوفي الاستوري حق عبود بالانستا 👀";
        guessHintText.classList.add("show");
      }
    });
  }

  function showWrongMessage(){
    const msg = WRONG_MESSAGES[Math.floor(Math.random()*WRONG_MESSAGES.length)];
    lockHint.textContent = msg;
    lockHint.classList.remove("show");
    void lockHint.offsetWidth;
    lockHint.classList.add("show");

    secretInput.classList.remove("shake");
    void secretInput.offsetWidth;
    secretInput.classList.add("shake");
  }

  function unlockSite(){
    spawnPetals(reducedMotion ? 0 : 26);
    playGlow();
    lockScreen.classList.add("opening");

    setTimeout(function(){
      lockScreen.remove();
      document.body.style.overflow = "";
      site.classList.remove("hidden");
      requestAnimationFrame(function(){
        site.classList.add("visible");
        initScrollReveal();
        initLoopPause();
      });
    }, reducedMotion ? 50 : 900);
  }

  /* ============================================================
     Scroll Reveal
     ============================================================ */
  let revealObserver = null;
  function initScrollReveal(){
    const targets = document.querySelectorAll(".reveal");
    if(reducedMotion || !("IntersectionObserver" in window)){
      targets.forEach(el => el.classList.add("in"));
      return;
    }
    revealObserver = new IntersectionObserver(function(entries){
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold:0.16, rootMargin:"0px 0px -8% 0px" });

    targets.forEach(el => revealObserver.observe(el));
  }

  let loopObserver = null;
  function initLoopPause(){
    const loopEls = document.querySelectorAll(".loop-anim");
    if(!loopEls.length || !("IntersectionObserver" in window)) return;
    loopObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        entry.target.classList.toggle("paused-anim", !entry.isIntersecting);
      });
    }, { threshold: 0 });
    loopEls.forEach(function(el){ loopObserver.observe(el); });
  }

  /* ============================================================
     بطاقات الأشياء المفضلة — تفاعل حقيقي عند الضغط
     ============================================================ */
  const FAV_MESSAGES = {
    sun:    "🌻 دايم مشرقة",
    rose:   "🌸 ناعمة زيك بالضبط",
    cat:    "🐱 موو~",
    parrot: "🦜 راح أعضك انتبهي",
    dog:    "🐶 هزّ ذيله فرح فيك",
    song:   "🎵 خلها تشتغل",
    drama:  "🇰🇷 يلا نشوف المقطع"
  };
  const FAV_PARTICLES = {
    sun:    ["🌻","✨"],
    rose:   ["🌸","🤍"],
    cat:    ["🐾","💗"],
    parrot: ["🦜","💚"],
    dog:    ["🐾","🦴"],
    song:   ["🎵","🎧"],
    drama:  ["🎬","✨"]
  };

  function spawnFavBurst(card, type){
    if(reducedMotion) return;
    const emojis = FAV_PARTICLES[type] || ["✨"];
    for(let i=0;i<5;i++){
      const p = document.createElement("span");
      p.className = "fav-particle";
      p.textContent = emojis[Math.floor(Math.random()*emojis.length)];
      const angle = Math.PI + Math.random()*Math.PI; // spread upward
      const dist  = 30 + Math.random()*26;
      p.style.setProperty("--tx", (Math.cos(angle)*dist).toFixed(1)+"px");
      p.style.setProperty("--ty", (Math.sin(angle)*dist - 10).toFixed(1)+"px");
      p.style.animationDelay = (Math.random()*0.06)+"s";
      card.appendChild(p);
      p.addEventListener("animationend", function(){ p.remove(); });
    }
  }

  function showFavMsg(card, text){
    const el = card.querySelector(".fav-msg");
    if(!el) return;
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(el._favTimer);
    el._favTimer = setTimeout(function(){ el.classList.remove("show"); }, 1400);
  }

  document.querySelectorAll("[data-fav]").forEach(function(card){
    card.addEventListener("click", function(){
      const type = card.getAttribute("data-tap");

      card.classList.remove("poked");
      void card.offsetWidth;
      card.classList.add("poked");

      spawnFavBurst(card, type);
      showFavMsg(card, FAV_MESSAGES[type] || "");

      if(type === "song"){
        const playerSection = document.getElementById("player-section");
        if(playerSection){
          playerSection.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block:"center" });
        }
        if(!isPlaying){ playBtn.click(); }
      }

      if(type === "drama"){
        const dramaSection = document.getElementById("drama-section");
        if(dramaSection){
          dramaSection.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block:"center" });
          dramaSection.classList.add("spotlight");
          setTimeout(function(){ dramaSection.classList.remove("spotlight"); }, 1200);
        }
      }
    });
  });

  /* ============================================================
     مشغل Show Me Love
     ============================================================ */
  const audio      = document.getElementById("song-audio");
  const giftAudio  = document.getElementById("gift-audio");
  const playBtn      = document.getElementById("play-btn");
  const playIcon      = document.getElementById("play-icon");
  const playerFill      = document.getElementById("player-fill");
  const playerNote        = document.getElementById("player-note");
  const playerCard          = document.getElementById("player-card");

  const dramaVideo       = document.getElementById("drama-video");
  const dramaPlayBtn     = document.getElementById("drama-play-btn");
  const dramaHint        = document.getElementById("drama-hint");
  const resumeSongBtn    = document.getElementById("resume-song-btn");
  let songWasPlayingBeforeVideo = false;

  let isPlaying = false;     // Show Me Love (قسم أغنيتها المفضلة)
  let isGiftPlaying = false; // MMMMM (زر استلمي هديتك الآن)

  /* مدير صوت بسيط: يضمن ما يشتغل غير مصدر صوت/فيديو واحد بنفس اللحظة */
  function stopSong(){
    if(isPlaying){
      audio.pause();
      isPlaying = false;
      updatePlayUI();
    }
  }
  function stopGiftAudio(){
    if(isGiftPlaying){
      giftAudio.pause();
      isGiftPlaying = false;
    }
  }
  function stopDrama(){
    if(dramaVideo && !dramaVideo.paused){ dramaVideo.pause(); }
  }

  playBtn.addEventListener("click", function(){
    if(!isPlaying){
      stopGiftAudio();
      stopDrama();
      const playPromise = audio.play();
      if(playPromise && typeof playPromise.then === "function"){
        playPromise.then(function(){
          isPlaying = true;
          updatePlayUI();
        }).catch(function(){
          playerNote.textContent = "تعذر تشغيل الأغنية — تأكدي أن الصوت مضمّن داخل الصفحة 🎧";
        });
      }else{
        isPlaying = true;
        updatePlayUI();
      }
    }else{
      audio.pause();
      isPlaying = false;
      updatePlayUI();
    }
  });

  function updatePlayUI(){
    playIcon.textContent = isPlaying ? "❚❚" : "▶";
    playBtn.setAttribute("aria-label", isPlaying ? "إيقاف الأغنية" : "تشغيل الأغنية");
    playerCard.classList.toggle("playing", isPlaying);
    if(isPlaying){
      playerNote.textContent = "🎵 تشغيل الآن…";
    }
  }

  audio.addEventListener("timeupdate", function(){
    if(audio.duration){
      playerFill.style.width = (audio.currentTime/audio.duration*100) + "%";
    }
  });
  audio.addEventListener("ended", function(){
    isPlaying = false;
    updatePlayUI();
    playerFill.style.width = "0%";
  });

  giftAudio.addEventListener("ended", function(){
    isGiftPlaying = false;
  });

  /* ============================================================
     فيديو المسلسل الكوري + منع تداخل الصوت مع الأغنية
     ============================================================ */
  if(dramaPlayBtn && dramaVideo){
    dramaPlayBtn.addEventListener("click", function(){
      if(isPlaying){
        audio.pause();
        isPlaying = false;
        updatePlayUI();
        songWasPlayingBeforeVideo = true;
      }
      stopGiftAudio();
      dramaVideo.setAttribute("controls", "");
      const playPromise = dramaVideo.play();

      function onOk(){
        dramaPlayBtn.classList.add("hidden-btn");
        if(dramaHint){ dramaHint.classList.add("hidden"); }
      }
      function onFail(){
        if(dramaHint){ dramaHint.textContent = "تعذر تشغيل المقطع — تأكدي أن الفيديو مضمّن داخل الصفحة 🎬"; }
      }

      if(playPromise && typeof playPromise.then === "function"){
        playPromise.then(onOk).catch(onFail);
      }else{
        onOk();
      }
    });

    // أي تشغيل للفيديو (حتى لو صار من الـcontrols الأصلية) يوقف الأغنية تلقائيًا
    dramaVideo.addEventListener("play", function(){
      if(isPlaying){
        audio.pause();
        isPlaying = false;
        updatePlayUI();
        songWasPlayingBeforeVideo = true;
      }
      stopGiftAudio();
    });

    dramaVideo.addEventListener("pause", function(){
      if(songWasPlayingBeforeVideo && resumeSongBtn){
        resumeSongBtn.classList.remove("hidden");
      }
    });
    dramaVideo.addEventListener("ended", function(){
      if(songWasPlayingBeforeVideo && resumeSongBtn){
        resumeSongBtn.classList.remove("hidden");
      }
    });
  }

  if(resumeSongBtn){
    resumeSongBtn.addEventListener("click", function(){
      stopGiftAudio();
      const playPromise = audio.play();
      function ok(){
        isPlaying = true;
        updatePlayUI();
        resumeSongBtn.classList.add("hidden");
        songWasPlayingBeforeVideo = false;
      }
      if(playPromise && typeof playPromise.then === "function"){
        playPromise.then(ok).catch(function(){ /* تجاهل */ });
      }else{
        ok();
      }
    });
  }

  /* ============================================================
     المفاجأة النهائية
     ============================================================ */
  const giftBtn        = document.getElementById("gift-btn");
  const finalTrigger      = document.getElementById("final-trigger");
  const giftReveal          = document.getElementById("gift-reveal");
  const giftTitle             = document.getElementById("gift-title");
  const codeCard                = document.getElementById("code-card");
  const codeValue                 = document.getElementById("code-value");
  const copyBtn                     = document.getElementById("copy-btn");
  const copyNote                      = document.getElementById("copy-note");
  const endingSection                    = document.getElementById("ending");

  giftBtn.addEventListener("click", function(){
    // نشغّل MMMMM فورًا هنا، لأن ضغطة المستخدم نفسها تعتبر User Interaction
    // ويسمح بها المتصفح بتشغيل الصوت بدون الحاجة لضغط منفصل على أي مشغل
    stopSong();
    stopDrama();
    try{ giftAudio.currentTime = 0; }catch(err){ /* تجاهل لو المتصفح ما سمح لحظة الاستدعاء */ }
    const musicPromise = giftAudio.play();
    if(musicPromise && typeof musicPromise.then === "function"){
      musicPromise.then(function(){
        isGiftPlaying = true;
      }).catch(function(){ /* المتصفح رفض التشغيل التلقائي، تجاهل بهدوء */ });
    }else{
      isGiftPlaying = true;
    }

    giftReveal.classList.remove("hidden");
    giftReveal.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });

    spawnPetals(reducedMotion ? 0 : 22);
    playGlow();

    setTimeout(function(){
      giftTitle.textContent = "هذه هديتك يا " + HER_NAME + " 🤍";

      // الكود يوضع في الصفحة فقط الآن، لأول مرة
      codeValue.textContent = GIFT_CODE;
      codeCard.classList.remove("hidden");
      copyBtn.classList.remove("hidden");

      spawnPetals(reducedMotion ? 0 : 16);
      endingSection.classList.remove("hidden");
      initScrollReveal();
    }, reducedMotion ? 100 : 850);
  });

  copyBtn.addEventListener("click", function(){
    copyCode(GIFT_CODE);
  });

  function copyCode(text){
    function success(){
      copyBtn.classList.add("copied");
      copyBtn.textContent = "تم النسخ 🤍";
      copyNote.textContent = "تم نسخ هديتك 🤍";
      setTimeout(function(){
        copyBtn.classList.remove("copied");
        copyBtn.textContent = "نسخ الكود";
      }, 2200);
    }

    function fail(){
      // تحديد النص يدويًا كخطة بديلة
      try{
        const range = document.createRange();
        range.selectNodeContents(codeValue);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }catch(err){ /* تجاهل */ }
      copyNote.textContent = "انسخيه يدويًا من هنا 🤍";
    }

    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(success).catch(function(){
        legacyCopy(text, success, fail);
      });
    }else{
      legacyCopy(text, success, fail);
    }
  }

  function legacyCopy(text, success, fail){
    try{
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      ok ? success() : fail();
    }catch(err){
      fail();
    }
  }

})();
