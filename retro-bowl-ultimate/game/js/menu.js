/* RL 27 main menu: the logo over the live stadium (rl27-title.js) and a grid of folders. Each one presses the game's own hidden button. */
(function () {
  const UI = window.RBC27UI;
  /* name, game button, caption, full layout [x, y, w, h] */
  const rows = [
    ["CONTINUE", "#rbh-backups", "YOUR SAVES", [186, 131, 90, 34]],
    ["COACH MODE", "#rbh-play-dynasty", "HIGH SCHOOL, COLLEGE OR NFL", [330, 20, 138, 104]],
    ["MY CAREER", "#rbh-play-career", "HIGH SCHOOL TO THE PROS", [186, 20, 138, 104]],
    ["EXHIBITION", "#rbh-play-exhibition", "ANY TWO TEAMS", [282, 131, 90, 34]],
    ["HOW TO PLAY", '#rbh-howto', "", [186, 210, 90, 28]],
    ["SETTINGS", '[data-act="options"]', "", [282, 210, 90, 28]],
    ["CREDITS", "#rbh-credits-tile", "", [378, 210, 90, 28]],
    ["OT7", "#rbh-play-ot7", "7 ON 7", [378, 131, 90, 34]],
    ["1-ON-1", () => window.RL27OneOne?.open(), "CPU OR ONLINE", [186, 170, 90, 34]],
    ["LEGENDS", () => window.RL27Specials?.open("legends"), "THE GREATS", [282, 170, 90, 34]],
    ["MASCOTS", () => window.RL27Specials?.open("mascots"), "BIG HEADS", [378, 170, 90, 34]]
  ];
  const place = (box) => UI.at(box[0], box[1], box[2], box[3]);
  function mount() {
    const home = document.getElementById("rbc-home");
    if (!home) return requestAnimationFrame(mount);
    const menu = document.createElement("div");
    menu.id = "rbm";
    menu.innerHTML = '<h1 class="rl27-head" style="' + UI.at(0, 6, 480) + '"><img src="icons/rl27-logo.svg" alt="RL 27"></h1>' +
      '<img class="rl27-logo" src="icons/rl27-logo.svg" alt="RL 27" style="' + UI.at(8, 20, 168, 57) + '">' +
      '<p class="rl27-tag" style="' + UI.at(12, 80, 160) + '">BUILD YOUR LEGACY</p>' +
      '<img id="rbm-logo" src="icons/menu-logo.png" alt="" style="' + UI.at(30, 104, 124, 124) + '">' +
      '<p class="rbm-note" style="' + UI.at(0, 249, 480) + '">BUILT ON RETRO BOWL ULTIMATE BY JAXSON BUNCH / ORIGINAL MOD BY TFM</p>' +
      rows.map(([name, , caption, box], i) => UI.button("<b>" + name + "</b>" + (caption ? "<small>" + caption + "</small>" : ""),
        { cls: box[3] > 60 ? "rbm-big" : box[3] < 32 ? "rbm-small" : "", attrs: { "data-row": String(i), style: place(box) + ";--i:" + i } })).join("");
    home.querySelector(".rbc-ui-stage").appendChild(menu);
    if (window.RL27Title) window.RL27Title.mount(home);
    menu.addEventListener("click", (e) => {
      const b = e.target.closest("[data-row]");
      if (!b) return;
      e.stopPropagation();
      press(b.dataset.row);
    });
    /* These need the engine. The game's own buttons stay disabled until it is up
       and would swallow the click, so remember it and run it when ready. */
    const needsEngine = [0, 1, 2, 3, 5, 7, 8, 9, 10];
    const ready = () => !!window.RBC27Home?.state?.ready;
    let waiting = null;
    function press(row) {
      if (needsEngine.includes(Number(row)) && !ready()) {
        waiting = row;
        menu.querySelector('[data-row="' + row + '"]').classList.add("rbm-wait");
        return;
      }
      const go = rows[row][1];
      typeof go === "function" ? go() : home.querySelector(go)?.click();
    }
    const gold = "var(--rbu-gold,#b59b5f)";
    const css = document.createElement("style");
    css.textContent = "#rbc-home #rbh-toast{z-index:9;top:" + UI.gp(50) + "!important;bottom:auto!important}#rbm{position:absolute;inset:0}" +
      "#rbm h1,#rbm p,#rbm .rbc-ui-btn,#rbm .rbc-ui-frame,#rbm-logo{position:absolute;box-sizing:border-box}" +
      "#rbc-home:not(.rbh-show-slots) .rbc-ui-stage>:not(#rbm):not(#rbh-toast){display:none!important}" +
      "#rbc-home.rbh-show-slots #rbm{pointer-events:none}#rbc-home.rbh-show-slots #rbm>:not(h1),#rbc-home:not(.rbh-show-slots) #rbm>h1{display:none}" +
      /* the save screen wears the same header as this menu */
      "#rbc-home.rbh-show-slots :is(.rbh-band,.rbh-title){display:none}" +
      /* save cards start level with the menu panels, clear of the subtitle */
      "#rbc-home.rbh-show-slots #rbh-slots{transform:translateY(" + UI.gp(6) + ")}" +
      "#rbc-home #rbh-heading{left:0!important;top:" + UI.gp(31) + "!important;width:100%;text-align:center;color:" + gold + ";font-size:" + UI.gp(7) + "}" +
      "#rbm-logo{object-fit:contain;image-rendering:pixelated}" +
      "#rbm h1,#rbm p{margin:0;text-align:center;font-weight:400}#rbm h1{font-size:" + UI.gp(17) + "}#rbm p{color:" + gold + ";font-size:" + UI.gp(7) + "}" +
      "#rbm p.rbm-note{line-height:1.6}" +
      "#rbm .rbc-ui-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:" + UI.gp(4) + ";padding:0;font-size:" + UI.gp(9) + "}" +
      "#rbm .rbm-wait{opacity:.6;cursor:progress}#rbm .rbm-wait b::after{content:' ...'}" +
      "#rbm .rbc-ui-btn b{font-weight:400}#rbm .rbc-ui-btn small{color:" + gold + ";font-size:" + UI.gp(5.5) + "}" +
      "#rbm .rbm-big{gap:" + UI.gp(9) + ";font-size:" + UI.gp(13) + "}#rbm .rbm-small{white-space:nowrap;font-size:" + UI.gp(7.5) + "}";
    css.textContent += [
      /* the live stadium sits behind everything; saves dim it */
      "#rbc-home{background:#04060f!important}",
      "#rl27-stadium{position:absolute;left:50%;top:50%;width:max(100%,177.78vh);height:max(100%,56.25vw);transform:translate(-50%,-50%);image-rendering:pixelated;object-fit:cover;transition:filter .4s}",
      "#rbc-home.rbh-show-slots #rl27-stadium{filter:brightness(.38)}",
      "#rbc-home .rbc-ui-stage{background:transparent!important}",
      "#rbc-home{--rbc-ui-fill:#14204a}#rbc-home #rbh-slots .rbc-ui-frame{background-color:rgba(6,10,26,.84)}#rbc-home.rbh-show-slots #rbh-slots:empty::before{content:'LOADING SAVES...';position:absolute;left:0;top:" + UI.gp(118) + ";width:" + UI.gp(480) + ";text-align:center;font-size:" + UI.gp(9) + "}",
      "#rbm h1{font-size:0;top:" + UI.gp(3) + "!important}#rbm h1 img{height:" + UI.gp(27) + ";display:inline-block}#rbc-home #rbh-heading{color:#ffbf6b}",
      "#rbm .rl27-logo{position:absolute;object-fit:contain;filter:drop-shadow(0 " + UI.gp(3) + " " + UI.gp(5) + " rgba(0,0,0,.6))}",
      "#rbm .rl27-tag{color:#fff;padding:" + UI.gp(3) + " 0;letter-spacing:" + UI.gp(1) + ";background:linear-gradient(90deg,transparent,rgba(4,6,15,.85) 25% 75%,transparent)}",
      "#rbm .rbm-big{font-size:" + UI.gp(11) + "!important}#rbm .rbm-big small{max-width:" + UI.gp(112) + ";line-height:1.5}#rbm .rbm-small{font-size:" + UI.gp(6.5) + "!important}",
      "#rbm p.rbm-note{color:rgba(255,255,255,.72);font-size:" + UI.gp(5.5) + ";text-shadow:0 " + UI.gp(1) + " 0 #000}",
      "#rbm-logo{filter:drop-shadow(0 " + UI.gp(4) + " " + UI.gp(3) + " rgba(0,0,0,.55));animation:rl27-run 1.1s ease-in-out infinite alternate}",
      "@keyframes rl27-run{from{translate:0 0}to{translate:" + UI.gp(5) + " " + UI.gp(-2) + "}}",
      /* slanted broadcast tiles with an orange edge that fills on focus */
      "#rbm .rbc-ui-btn{overflow:hidden;color:#fff;background:linear-gradient(180deg,rgba(23,34,74,.93),rgba(7,11,28,.95));border:0;border-radius:0;box-shadow:inset 0 " + UI.gp(-3) + " 0 #ff7a1f,inset 0 " + UI.gp(1) + " 0 rgba(255,255,255,.22),0 " + UI.gp(3) + " " + UI.gp(7) + " rgba(0,0,0,.5);clip-path:polygon(" + UI.gp(9) + " 0,100% 0,calc(100% - " + UI.gp(9) + ") 100%,0 100%);text-shadow:0 " + UI.gp(1) + " 0 #000}",
      "#rbm .rbc-ui-btn::before{content:'';position:absolute;inset:0;background:linear-gradient(100deg,#ff9d2e,#e0440e);transform:translateX(-102%);transition:transform .26s cubic-bezier(.2,.8,.2,1)}",
      "#rbm .rbc-ui-btn b,#rbm .rbc-ui-btn small{position:relative}",
      "#rbm .rbc-ui-btn small{color:#ffbf6b;transition:color .2s}",
      "#rbm .rbc-ui-btn:is(:hover,:focus-visible,:active)::before{transform:none}#rbm .rbc-ui-btn:is(:hover,:focus-visible,:active) small{color:#fff}",
      "#rbm .rbm-big::after{content:'';position:absolute;top:0;bottom:0;width:" + UI.gp(26) + ";left:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.17),transparent);transform:translateX(-200%) skewX(-14deg);animation:rl27-shine 5s ease-in-out infinite;animation-delay:calc(var(--i)*.5s)}",
      "@keyframes rl27-shine{0%,55%{transform:translateX(-200%) skewX(-14deg)}100%{transform:translateX(900%) skewX(-14deg)}}",
      /* title first, then the logo and tiles slide in one after another */
      "#rbc-home:not(.rl27-go) #rbm{visibility:hidden}",
      "#rbc-home.rl27-go #rbm .rbc-ui-btn{animation:rl27-tile .5s cubic-bezier(.16,.9,.3,1) both;animation-delay:calc(var(--i)*55ms + .12s)}",
      "@keyframes rl27-tile{from{opacity:0;translate:" + UI.gp(70) + " 0}to{opacity:1;translate:0 0}}",
      "#rbc-home.rl27-go #rbm .rl27-logo{animation:rl27-drop .55s cubic-bezier(.16,.9,.3,1) both}",
      "@keyframes rl27-drop{from{opacity:0;translate:0 " + UI.gp(-26) + "}to{opacity:1;translate:0 0}}",
      "#rl27-title{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:" + UI.gp(9) + ";background:radial-gradient(ellipse at 50% 42%,rgba(4,6,15,.1),rgba(4,6,15,.62));border:0;padding:0;margin:0;color:#fff;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}",
      "#rl27-title img{width:" + UI.gp(330) + ";max-width:88%;filter:drop-shadow(0 " + UI.gp(5) + " " + UI.gp(9) + " rgba(0,0,0,.7));animation:rl27-slam .7s cubic-bezier(.17,1.3,.4,1) both}",
      "@keyframes rl27-slam{from{opacity:0;transform:scale(1.7)}to{opacity:1;transform:none}}",
      "#rl27-title .rl27-line{font-size:" + UI.gp(9) + ";letter-spacing:" + UI.gp(1.6) + ";color:#ffbf6b;text-shadow:0 " + UI.gp(1) + " 0 #000;animation:rl27-up .5s .45s ease both}",
      "#rl27-title .rl27-start{margin-top:" + UI.gp(16) + ";font-size:" + UI.gp(12) + ";letter-spacing:" + UI.gp(2) + ";text-shadow:0 " + UI.gp(1) + " 0 #000;animation:rl27-up .5s .8s ease both,rl27-pulse 1.5s 1.4s ease-in-out infinite}",
      "@keyframes rl27-up{from{opacity:0;transform:translateY(" + UI.gp(10) + ")}to{opacity:1;transform:none}}@keyframes rl27-pulse{50%{opacity:.35}}",
      "#rl27-title.rl27-out{pointer-events:none;opacity:0;transform:scale(1.12);transition:opacity .4s ease,transform .5s ease}",
      "@media (prefers-reduced-motion:reduce){#rbm *,#rl27-title *{animation:none!important}}"
    ].join("");
    document.head.appendChild(css);
    const btns = menu.querySelectorAll("[data-row]");
    let shown;
    (function sync() {
      if (waiting !== null && ready()) {
        const row = waiting;
        waiting = null;
        menu.querySelector(".rbm-wait")?.classList.remove("rbm-wait");
        press(row);
      }
      let saved = false;
      try { const S = window.RBC27Saves; saved = ["dynasty", "career"].some((m) => S.list(m).some((r) => !r.empty)); } catch (_) {}
      if (saved !== shown) {
        shown = saved;
        btns[0].style.display = saved ? "" : "none";
        /* Exhibition takes the room while there is nothing to continue */
        btns[3].style.left = UI.gp(saved ? 282 : 186);
        btns[3].style.width = UI.gp(saved ? 90 : 186);
      }
      setTimeout(sync, waiting === null ? 500 : 100);
    })();
  }
  mount();
})();
