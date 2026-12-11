/* Royal Reloj — "Gira y gana" discount wheel
   Edit PRIZES below to change prizes or odds (weights are relative; every prize must stay > 0). */
(function () {
  var PRIZES = [   // same prizes, codes and odds as the previous royalreloj.com wheel
    { label: '5%',    sub: 'descuento', code: 'ROYAL5',    w: 25 },
    { label: '5%',    sub: 'descuento', code: 'ROYAL5',    w: 25 },
    { label: '5%',    sub: 'descuento', code: 'ROYAL5',    w: 20 },
    { label: '10%',   sub: 'descuento', code: 'ROYAL10',   w: 12 },
    { label: '5%',    sub: 'descuento', code: 'ROYAL5',    w: 10 },
    { label: 'Envío', sub: 'gratis',    code: 'ROYALSHIP', w: 5  },
    { label: '5%',    sub: 'descuento', code: 'ROYAL5',    w: 2  },
    { label: '15%',   sub: 'descuento', code: 'ROYAL15',   w: 1  }
  ];
  // Leads go to the same Web3Forms inbox as the old site
  var LEAD_ACCESS_KEY = '3cef24c8-6562-4fe7-a168-8f8dbdfe2aaa';
  function normalizePhone(raw) {
    var s = String(raw || '').replace(/[\s.\-()]/g, '');
    if (s.indexOf('00') === 0) s = '+' + s.slice(2);
    if (/^[67]\d{8}$/.test(s)) return '+34' + s;
    if (/^34[67]\d{8}$/.test(s)) return '+' + s;
    if (/^\+\d{8,15}$/.test(s)) return s;
    return '';
  }
  function sendLead(phone, p) {
    var lead = { phone: phone, code: p.code, prize: p.label + ' ' + p.sub, consent: true, ts: new Date().toISOString() };
    try { localStorage.setItem('rr_lead', JSON.stringify(lead)); } catch (e) {}
    try {
      fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, keepalive: true,
        body: JSON.stringify({ access_key: LEAD_ACCESS_KEY, subject: 'Nuevo lead de la ruleta (' + lead.prize + ')', from_name: 'Royal Reloj Web', botcheck: '', whatsapp: phone, premio: lead.prize, codigo: p.code, consentimiento: 'Sí (casilla marcada)', pagina: location.href, fecha: lead.ts }) }).catch(function () {});
    } catch (e) {}
  }
  var VALID_HOURS = 0, KEY = 'rr_wheel_v1', AUTO_OPEN_MS = 9000;

  var store = {
    get: function () { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    set: function (v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  };
  var ss = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- styles ---------- */
  var css = `
  .rw-fab{position:fixed;left:18px;bottom:18px;z-index:61;display:flex;align-items:center;gap:10px;padding:10px 16px 10px 10px;border:0;border-radius:999px;cursor:pointer;
    background:linear-gradient(135deg,#13241C,#1F3A2E);color:#fff;font:700 14px Outfit,Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3),inset 0 0 0 1px rgba(255,212,0,.35);
    transform:translateY(120px);transition:transform .6s cubic-bezier(.2,1.4,.4,1)}
  .rw-fab.in{transform:none}
  .rw-fab .ic{position:relative;width:38px;height:38px;display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4))}
  .rw-fab .ic svg{width:100%;height:100%;display:block}
  .rw-fab b{color:#FFD400}
  .rw-fab::before{content:"";position:absolute;inset:-4px;border-radius:999px;border:2px solid rgba(255,212,0,.6)}
  .rw-fab.done .ic{animation:none}
  @keyframes rwSpinIc{to{transform:rotate(360deg)}}
  @keyframes rwPulse{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(1.25)}}

  .rw{position:fixed;inset:0;z-index:200;display:none;align-items:center;justify-content:center;padding:16px;
    background:radial-gradient(ellipse at 50% 40%,rgba(31,58,46,.92),rgba(6,12,9,.96));backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
  .rw.on{display:flex;animation:rwFade .35s ease}
  .rw{touch-action:pan-y;overscroll-behavior:contain}
  .rw-box{max-height:calc(100dvh - 32px);overflow-x:hidden!important}
  .rw-box>*{max-width:100%}
  .rw-box{touch-action:pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
  .rw-stage,.rw-stage *{touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  .rw-stage img,.rw-stage svg{pointer-events:none;-webkit-user-drag:none}
  .rw-hub{pointer-events:auto}
  @keyframes rwFade{from{opacity:0}}
  .rw-box{position:relative;width:min(560px,100%);max-height:100%;overflow:auto;text-align:center;color:#fff;padding:26px 18px 22px;border-radius:28px;
    background:linear-gradient(170deg,rgba(255,255,255,.08),rgba(255,255,255,.02));box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,212,0,.25);
    animation:rwRise .6s cubic-bezier(.2,1.3,.4,1)}
  @keyframes rwRise{from{transform:translateY(40px) scale(.92);opacity:0}}
  .rw-x{position:absolute;top:12px;right:12px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:20px;cursor:pointer}
  .rw-kick{display:inline-block;font:700 11px Inter,system-ui,sans-serif;letter-spacing:.22em;color:#13241C;background:#FFD400;padding:6px 12px;border-radius:999px}
  .rw h2{font:800 clamp(28px,6vw,40px)/1.05 Outfit,Inter,system-ui,sans-serif;margin:12px 0 6px;letter-spacing:-.01em}
  .rw h2 em{font-style:normal;background:linear-gradient(90deg,#FFD400,#fff2a8,#FFD400);-webkit-background-clip:text;background-clip:text;color:transparent;background-size:200% 100%;animation:rwShine 3s linear infinite}
  @keyframes rwShine{to{background-position:-200% 0}}
  .rw p.lead{margin:0 auto 14px;max-width:380px;opacity:.8;font:500 15px/1.45 Inter,system-ui,sans-serif}
  .rw-stage{position:relative;width:min(400px,82vw);aspect-ratio:1;margin:8px auto 4px}
  .rw-glow{position:absolute;inset:-8%;border-radius:50%;background:radial-gradient(circle,rgba(255,212,0,.35),transparent 65%);animation:rwBreath 3s ease-in-out infinite}
  @keyframes rwBreath{50%{transform:scale(1.06);opacity:.7}}
  .rw-rim{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,#7a5c00,#FFD400,#fff3b0,#FFD400,#7a5c00,#FFD400,#fff3b0,#FFD400,#7a5c00);
    box-shadow:0 18px 50px rgba(0,0,0,.55),inset 0 0 0 2px rgba(0,0,0,.25)}
  .rw-bulbs{position:absolute;inset:0}
  .rw-bulbs i{position:absolute;left:50%;top:50%;width:3.2%;aspect-ratio:1;margin:-1.6%;border-radius:50%;background:#fff8d0;box-shadow:0 0 8px 2px rgba(255,236,150,.9);animation:rwBulb 1.2s ease-in-out infinite}
  .rw-bulbs i:nth-child(odd){animation-delay:.6s}
  .rw.spinning .rw-bulbs i{animation-duration:.25s}
  @keyframes rwBulb{50%{opacity:.25;box-shadow:none}}
  .rw-wheel{position:absolute;inset:7%;border-radius:50%;overflow:hidden;will-change:transform;box-shadow:inset 0 0 0 3px #0E1B15}
  .rw-wheel svg{width:100%;height:100%;display:block}
  .rw-sheen{position:absolute;inset:7%;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 35% 28%,rgba(255,255,255,.28),transparent 45%)}
  .rw-hub{position:absolute;left:50%;top:50%;width:24%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;
    background:radial-gradient(circle at 35% 30%,#2C4D3E,#0E1B15 70%);box-shadow:0 0 0 4px #FFD400,0 0 0 7px #0E1B15,0 8px 20px rgba(0,0,0,.5);
    display:flex;align-items:center;justify-content:center;border:0;cursor:pointer;padding:0}
  .rw-hub img{width:62%;height:auto;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}
  .rw-hub span{position:absolute;bottom:-34px;left:50%;transform:translateX(-50%);white-space:nowrap}
  .rw-ptr{position:absolute;left:50%;top:-2%;width:12%;transform:translateX(-50%);transform-origin:50% 22%;z-index:3;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}
  .rw-ptr.tick{animation:rwTick .12s ease-out}
  @keyframes rwTick{40%{transform:translateX(-50%) rotate(-16deg)}}
  .rw-go{margin:18px auto 6px;display:inline-flex;align-items:center;gap:10px;border:0;border-radius:999px;padding:16px 38px;cursor:pointer;
    font:800 18px Outfit,Inter,system-ui,sans-serif;letter-spacing:.04em;color:#13241C;background:linear-gradient(180deg,#FFE45C,#FFD400 50%,#E6B800);
    box-shadow:0 10px 28px rgba(255,212,0,.35),inset 0 -3px 0 rgba(0,0,0,.15);position:relative;overflow:hidden}
  .rw-go::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent);transform:skewX(-20deg);animation:rwSweep 2.6s ease-in-out infinite}
  @keyframes rwSweep{60%,100%{left:130%}}
  .rw-go:disabled{opacity:.6;cursor:default}
  .rw-form{max-width:360px;margin:16px auto 0;text-align:left;font:13px/1.4 Inter,system-ui,sans-serif}
  .rw-form>label{display:block;font-weight:700;margin-bottom:6px}
  .rw-form input[type=tel]{width:100%;box-sizing:border-box;padding:13px 14px;border-radius:12px;border:1px solid rgba(255,212,0,.5);background:rgba(255,255,255,.95);color:#13241C;font:600 16px Inter,system-ui,sans-serif;outline:none}
  .rw-form input[type=tel]:focus{border-color:#FFD400;box-shadow:0 0 0 3px rgba(255,212,0,.3)}
  .rw-ok{display:flex;gap:8px;align-items:flex-start;margin:10px 0 4px;font-size:12px;opacity:.85;cursor:pointer}
  .rw-ok input{margin-top:2px;width:16px;height:16px;flex:none;accent-color:#FFD400}
  .rw .rw-priv{font-size:11px;opacity:.6;background:none;border:0;border-radius:0;margin:4px 0 0}.rw .rw-priv summary{cursor:pointer;padding:0;display:inline;font-weight:500;text-decoration:underline}.rw .rw-priv summary::after{content:none}.rw .rw-priv p{margin:4px 0 0;padding:0;color:inherit;line-height:1.45}
  .rw-err{color:#ffb4a8;font-weight:600;font-size:12.5px;min-height:16px;margin-top:4px}
  .rw-fine{font:12px/1.5 Inter,system-ui,sans-serif;opacity:.55;margin-top:8px}
  .rw-win{display:none;perspective:900px}
  .rw-win.on{display:block}
  .rw-ticket{margin:6px auto 0;max-width:380px;border-radius:22px;padding:22px 20px;background:linear-gradient(160deg,#FFE45C,#FFD400 55%,#E9BC00);color:#13241C;
    box-shadow:0 20px 50px rgba(0,0,0,.45);animation:rwFlip .8s cubic-bezier(.2,1.2,.4,1) both;position:relative}
  .rw-ticket::before,.rw-ticket::after{content:"";position:absolute;top:58%;width:22px;height:22px;border-radius:50%;background:#14261d}
  .rw-ticket::before{left:-11px}.rw-ticket::after{right:-11px}
  @keyframes rwFlip{from{transform:rotateX(80deg) scale(.7);opacity:0}}
  .rw-ticket small{font:700 11px Inter,system-ui,sans-serif;letter-spacing:.22em}
  .rw-ticket .big{font:800 clamp(40px,10vw,56px)/1 Outfit,Inter,system-ui,sans-serif;margin:8px 0 2px}
  .rw-ticket .sub{font:600 16px Inter,system-ui,sans-serif;margin-bottom:14px}
  .rw-code{display:flex;align-items:center;justify-content:center;gap:10px;border-top:2px dashed rgba(19,36,28,.35);padding-top:14px}
  .rw-code code{font:800 22px ui-monospace,Menlo,monospace;letter-spacing:.08em;background:#13241C;color:#FFD400;padding:8px 14px;border-radius:10px}
  .rw-code button{border:0;border-radius:10px;padding:10px 12px;background:rgba(19,36,28,.12);color:#13241C;font:700 13px Inter,system-ui,sans-serif;cursor:pointer}
  .rw-timer{font:600 13px Inter,system-ui,sans-serif;margin-top:10px}
  .rw-claim{margin-top:16px;display:inline-flex;align-items:center;gap:10px;border:0;border-radius:999px;padding:15px 26px;background:#25D366;color:#fff;font:800 16px Outfit,Inter,system-ui,sans-serif;text-decoration:none;box-shadow:0 10px 26px rgba(37,211,102,.35)}
  .rw-cf{position:fixed;inset:0;pointer-events:none;z-index:201}
  @media (max-width:520px){.rw-fab .t{display:none}.rw-fab{padding:9px}.rw-box{padding:22px 12px 18px}}
  @media (prefers-reduced-motion:reduce){.rw *{animation:none!important}}
  `;
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- wheel svg ---------- */
  var N = PRIZES.length, SEG = 360 / N;
  var fills = ['#13241C', '#FFD400', '#1F3A2E', '#F4F1EA'];
  function arc(a0, a1, r) {
    var p = function (a) { a = (a - 90) * Math.PI / 180; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; };
    var s = p(a0), e = p(a1);
    return 'M200 200 L' + s[0] + ' ' + s[1] + ' A' + r + ' ' + r + ' 0 0 1 ' + e[0] + ' ' + e[1] + ' Z';
  }
  var svg = '<svg viewBox="0 0 400 400" aria-hidden="true"><defs>' +
    '<radialGradient id="rwShade" cx="50%" cy="50%" r="50%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".28"/></radialGradient></defs>';
  PRIZES.forEach(function (p, i) {
    var f = fills[i % 4], dark = (f === '#13241C' || f === '#1F3A2E');
    svg += '<path d="' + arc(i * SEG, (i + 1) * SEG, 200) + '" fill="' + f + '"/>';
    svg += '<g transform="rotate(' + (i * SEG + SEG / 2) + ' 200 200)">' +
      '<text x="200" y="72" text-anchor="middle" font-family="Outfit,Inter,system-ui,sans-serif" font-weight="800" font-size="' + (p.label.length > 4 ? 26 : 32) + '" fill="' + (dark ? '#FFD400' : '#13241C') + '">' + p.label + '</text>' +
      '<text x="200" y="96" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="700" font-size="10" letter-spacing="1.5" fill="' + (dark ? '#F4F1EA' : '#13241C') + '" opacity=".85">' + p.sub.toUpperCase() + '</text></g>';
    svg += '<line x1="200" y1="200" x2="200" y2="0" stroke="rgba(255,212,0,.55)" stroke-width="2" transform="rotate(' + (i * SEG) + ' 200 200)"/>';
  });
  svg += '<circle cx="200" cy="200" r="200" fill="url(#rwShade)"/></svg>';

  var bulbs = '';
  for (var b = 0; b < 24; b++) { var a = b * 15 * Math.PI / 180; bulbs += '<i style="transform:translate(' + (Math.sin(a) * 1440).toFixed(0) + '%,' + (-Math.cos(a) * 1440).toFixed(0) + '%)"></i>'; }

  var ptr = '<svg class="rw-ptr" viewBox="0 0 60 80"><defs><linearGradient id="rwPg" x1="0" x2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#FFD400"/><stop offset="1" stop-color="#b38f00"/></linearGradient></defs>' +
    '<path d="M30 78 L6 22 A24 24 0 1 1 54 22 Z" fill="url(#rwPg)" stroke="#13241C" stroke-width="3"/><circle cx="30" cy="22" r="8" fill="#13241C"/></svg>';

  /* ---------- markup ---------- */
  var fab = document.createElement('button');
  fab.className = 'rw-fab'; fab.type = 'button'; fab.setAttribute('aria-label', 'Gira la ruleta y gana un descuento');
  fab.innerHTML = '<span class="ic"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#FFD400"/><path d="M20 20L20.00 4.00A16 16 0 0 1 31.31 8.69Z" fill="#1F3A2E" stroke="#FFD400" stroke-width=".8"/><path d="M20 20L31.31 8.69A16 16 0 0 1 36.00 20.00Z" fill="#F4F1EA" stroke="#FFD400" stroke-width=".8"/><path d="M20 20L36.00 20.00A16 16 0 0 1 31.31 31.31Z" fill="#1F3A2E" stroke="#FFD400" stroke-width=".8"/><path d="M20 20L31.31 31.31A16 16 0 0 1 20.00 36.00Z" fill="#F4F1EA" stroke="#FFD400" stroke-width=".8"/><path d="M20 20L20.00 36.00A16 16 0 0 1 8.69 31.31Z" fill="#1F3A2E" stroke="#FFD400" stroke-width=".8"/><path d="M20 20L8.69 31.31A16 16 0 0 1 4.00 20.00Z" fill="#F4F1EA" stroke="#FFD400" stroke-width=".8"/><path d="M20 20L4.00 20.00A16 16 0 0 1 8.69 8.69Z" fill="#1F3A2E" stroke="#FFD400" stroke-width=".8"/><path d="M20 20L8.69 8.69A16 16 0 0 1 20.00 4.00Z" fill="#F4F1EA" stroke="#FFD400" stroke-width=".8"/><circle cx="20" cy="20" r="4.5" fill="#FFD400" stroke="#13241C" stroke-width="1.5"/></svg></span><span class="t">Gira y <b>gana</b></span>';
  document.body.appendChild(fab);

  var m = document.createElement('div');
  m.className = 'rw'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Ruleta de descuentos');
  m.innerHTML =
    '<div class="rw-box"><button class="rw-x" type="button" aria-label="Cerrar">×</button>' +
    '<div class="rw-play"><span class="rw-kick">SOLO 1 TIRADA</span><h2>Gira y <em>gana</em></h2>' +
    '<p class="lead">Prueba suerte: todos los premios son reales y puedes usarlo en tu próximo pedido.</p>' +
    '<div class="rw-stage"><div class="rw-glow"></div><div class="rw-rim"></div><div class="rw-bulbs">' + bulbs + '</div>' +
    '<div class="rw-wheel">' + svg + '</div><div class="rw-sheen"></div>' + ptr +
    '<button class="rw-hub" type="button" aria-label="Girar"><img src="img/logo.png" alt=""></button></div>' +
    '<div class="rw-form"><label for="rwPhone">Tu WhatsApp, para enviarte el código</label>' +
    '<input id="rwPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+34 612 345 678" maxlength="22">' +
    '<label class="rw-ok"><input id="rwConsent" type="checkbox"><span>Acepto que Royal Reloj me escriba por WhatsApp con mi código y ofertas. Puedo darme de baja cuando quiera.</span></label>' +
    '<details class="rw-priv"><summary>Información sobre privacidad</summary><p><b>Responsable:</b> Royal Reloj (Madrid). <b>Finalidad:</b> enviarte tu código de descuento y ofertas por WhatsApp. <b>Legitimación:</b> tu consentimiento. <b>Derechos:</b> acceso, rectificación, supresión y baja escribiéndonos por WhatsApp o a royalreloj.official@gmail.com. <a href="legal.html#privacidad" target="_blank" rel="noopener" style="color:inherit">Política de privacidad completa</a>.</p></details>' +
    '<div class="rw-err" role="alert"></div></div>' +
    '<button class="rw-go" type="button">GIRAR LA RULETA</button>' +
    '<div class="rw-fine">1 tirada por persona · No acumulable con otras ofertas</div></div>' +
    '<div class="rw-win"><span class="rw-kick">¡ENHORABUENA!</span><h2>Has <em>ganado</em></h2>' +
    '<div class="rw-ticket"><small>TU PREMIO</small><div class="big"></div><div class="sub"></div>' +
    '<div class="rw-code"><code></code><button type="button" class="rw-copy">Copiar</button></div><div class="rw-timer"></div></div>' +
    '<a class="rw-claim js-rw-claim" href="#" target="_blank" rel="noopener">Canjear por WhatsApp</a>' +
    '<div class="rw-fine">Envíanos el código por WhatsApp al hacer tu pedido.</div></div>' +
    '</div><canvas class="rw-cf"></canvas>';
  document.body.appendChild(m);

  var wheel = m.querySelector('.rw-wheel'), go = m.querySelector('.rw-go'), hub = m.querySelector('.rw-hub'), pEl = m.querySelector('.rw-ptr');
  var rot = 0, busy = false, timerInt = null;

  var lockY = 0;
  function open() { m.classList.add('on'); lockY = window.scrollY; var b = document.body.style; b.position = 'fixed'; b.top = -lockY + 'px'; b.left = '0'; b.right = '0'; b.width = '100%'; document.documentElement.style.overflow = 'hidden'; var s = store.get(); if (s) showWin(s, false); }
  function close() { m.classList.remove('on'); var b = document.body.style; b.position = b.top = b.left = b.right = b.width = ''; document.documentElement.style.overflow = ''; window.scrollTo({ top: lockY, behavior: 'instant' }); }
  m.querySelector('.rw-x').onclick = close;
  m.addEventListener('click', function (e) { if (e.target === m && !busy) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !busy) close(); });
  fab.onclick = open;

  function pick() {
    var tot = PRIZES.reduce(function (a, p) { return a + p.w; }, 0), u = new Uint32Array(1);
    (window.crypto || window.msCrypto).getRandomValues(u);
    var r = u[0] / 4294967296 * tot;
    for (var i = 0; i < N; i++) { r -= PRIZES[i].w; if (r < 0) return i; }
    return N - 1;
  }
  function makeCode(p) {
    var c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '', u = new Uint32Array(4); crypto.getRandomValues(u);
    for (var i = 0; i < 4; i++) s += c[u[i] % c.length];
    return p.code + '-' + s;
  }

  function spin() {
    if (busy || store.get()) return;
    var ph = normalizePhone(m.querySelector('#rwPhone').value), ok = m.querySelector('#rwConsent').checked, er = m.querySelector('.rw-err');
    if (!ph) { er.textContent = 'Escribe tu número de WhatsApp para girar.'; m.querySelector('#rwPhone').focus(); return; }
    if (!ok) { er.textContent = 'Marca la casilla para que podamos enviarte el código.'; return; }
    er.textContent = ''; spin.phone = ph;
    busy = true; go.disabled = true; m.classList.add('spinning');
    var i = pick(), jitter = (Math.random() * .7 - .35) * SEG;
    var target = 360 * 7 + (360 - (i * SEG + SEG / 2)) + jitter;
    var start = rot % 360, end = start + target - (start % 360), dur = 6200, t0 = performance.now(), lastSeg = -1;
    var ease = function (t) { return 1 - Math.pow(1 - t, 4); };
    (function f(now) {
      var t = Math.min(1, (now - t0) / dur);
      rot = start + (end - start) * ease(t);
      wheel.style.transform = 'rotate(' + rot + 'deg)';
      var seg = Math.floor(((rot % 360) + SEG / 2) / SEG);
      if (seg !== lastSeg) { lastSeg = seg; pEl.classList.remove('tick'); void pEl.offsetWidth; pEl.classList.add('tick'); }
      if (t < 1) requestAnimationFrame(f);
      else {
        busy = false; m.classList.remove('spinning');
        var p = PRIZES[i], res = { i: i, label: p.label, sub: p.sub, code: p.code, at: Date.now() }; sendLead(spin.phone, p);
        store.set(res); fab.classList.add('done');
        setTimeout(function () { showWin(res, true); }, 450);
      }
    })(t0);
  }
  go.onclick = spin; hub.onclick = spin;

  function showWin(res, fresh) {
    m.querySelector('.rw-play').style.display = 'none';
    var w = m.querySelector('.rw-win'); w.classList.add('on');
    w.querySelector('.big').textContent = res.label;
    w.querySelector('.sub').textContent = res.sub === 'descuento' ? 'de descuento' : res.sub;
    w.querySelector('code').textContent = res.code;
    var claim = w.querySelector('.js-rw-claim');
    var msg = 'Hola, he ganado "' + res.label + ' ' + (res.sub === 'descuento' ? 'de descuento' : res.sub) + '" en la ruleta de la web. Mi código es ' + res.code + '. Me gustaría hacer un pedido.';
    claim.href = 'https://wa.me/' + (window.WHATSAPP || '') + '?text=' + encodeURIComponent(msg);
    w.querySelector('.rw-copy').onclick = function () {
      var b = this; (navigator.clipboard ? navigator.clipboard.writeText(res.code) : Promise.reject()).then(function () { b.textContent = '¡Copiado!'; }, function () { b.textContent = res.code; });
    };
    clearInterval(timerInt);
    var tEl = w.querySelector('.rw-timer'), end = res.at + VALID_HOURS * 3600e3; if (!VALID_HOURS) { tEl.style.display = 'none'; } else {
    (function tick() {
      var left = end - Date.now();
      if (left <= 0) { tEl.textContent = 'Este código ha caducado'; claim.style.display = 'none'; clearInterval(timerInt); return; }
      var h = Math.floor(left / 3600e3), mm = Math.floor(left % 3600e3 / 60e3), s = Math.floor(left % 60e3 / 1e3);
      tEl.textContent = 'Caduca en ' + h + ' h ' + String(mm).padStart(2, '0') + ' min ' + String(s).padStart(2, '0') + ' s';
    })();
    timerInt = setInterval(function () { if (!m.classList.contains('on')) return; var left = res.at + VALID_HOURS * 3600e3 - Date.now(); if (left <= 0) { tEl.textContent = 'Este código ha caducado'; claim.style.display = 'none'; clearInterval(timerInt); return; } var h = Math.floor(left / 3600e3), mm = Math.floor(left % 3600e3 / 60e3), s = Math.floor(left % 60e3 / 1e3); tEl.textContent = 'Caduca en ' + h + ' h ' + String(mm).padStart(2, '0') + ' min ' + String(s).padStart(2, '0') + ' s'; }, 1000);
    }
    if (fresh) confetti();
  }

  function confetti() {
    var cv = m.querySelector('.rw-cf'), x = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
    var P = []; for (var k = 0; k < 200; k++) P.push({ x: innerWidth / 2, y: innerHeight * .45, vx: (Math.random() - .5) * 16, vy: -Math.random() * 14 - 4, s: 5 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: ['#FFD400', '#fff', '#25D366', '#e8d48a', '#1F3A2E'][k % 5] });
    var n = 0;
    (function f() {
      x.clearRect(0, 0, cv.width, cv.height);
      P.forEach(function (p) { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
      if (++n < 220) requestAnimationFrame(f); else x.clearRect(0, 0, cv.width, cv.height);
    })();
  }

  /* ---------- show the button, auto-open once per session ---------- */
  setTimeout(function () { fab.classList.add('in'); }, 1500);
  if (store.get()) fab.classList.add('done');
  else if (!ss.get('rw_seen')) setTimeout(function () { if (!document.querySelector('.pd.open, .rw.on')) { ss.set('rw_seen', '1'); open(); } }, AUTO_OPEN_MS);
})();
