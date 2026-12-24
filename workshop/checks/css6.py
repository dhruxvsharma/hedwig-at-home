import re
p='src/eve/eve.css'; s=open(p,encoding='utf8').read()
def cut(a,b):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+s[j:]
s=re.sub(r'^\.(eve-string|eve-drift|eve-award|eve-prowler[^{]*|nox \.eve-string|eve-tally[^{]*|eve-ruled[^{]*|eve-diary[^{]*|is-ink)( [^{]*)?\{[^}]*\}\n','',s,flags=re.M)
s=re.sub(r'^\.eve-stage::before, \.eve-string \{[^}]*\}','.eve-stage::before { transition: opacity 900ms; }',s,flags=re.M)
s=re.sub(r'^@keyframes (eve-award|eve-steam|eve-soak|eve-ink|eve-sway) \{.*\}\n','',s,flags=re.M)
s=re.sub(r'^@media \(max-width: 639px\) \{ \.eve-ruled.*\n','',s,flags=re.M)
s=re.sub(r'^@media \(max-width: 1330px\) \{ \.eve-prowler.*\n','',s,flags=re.M)
s=re.sub(r'^  \.eve-diary[^\n]*\n','',s,flags=re.M)
s=re.sub(r'^  \.eve-string\[data-away\][^\n]*\n','',s,flags=re.M)
s=re.sub(r'^@media \(prefers-reduced-motion: reduce\) \{ \.eve-award.*\n','',s,flags=re.M)
s=s.replace('.aloft .eve-diary','.aloft .eve-diary .is-book')
s=s.replace('.eve-news-shade { position: relative; rotate: -0.5deg;','.eve-news-shade { position: relative; rotate: -0.5deg; transform-origin: 30% 100%;')
s=s.replace('@font-face { font-family: "Fell"; font-style','@font-face { font-family: "Tom"; src: url("./tom.woff2") format("woff2"); }\n@font-face { font-family: "Fell"; font-style',1)
s+='''
/* ------------------------------------------------------------------ round four */

.eve-string { position: absolute; top: -64px; height: 330px; max-width: none; pointer-events: none; z-index: -1; }
.eve-mend { position: absolute; z-index: 6; top: -64px; left: 50%; width: 32px; height: 48px; border-radius: 99px; cursor: pointer; outline: none; }
.eve-mend:disabled { pointer-events: none; }
.eve-mend:focus-visible { box-shadow: 0 0 0 2px var(--gold); }

.eve-drift { position: absolute; left: -3.5px; top: -13px; width: 267px; height: 230px; pointer-events: none; z-index: 3; }
.eve-drift.is-wide { left: 14px; width: 632px; height: 300px; }
.eve-drift canvas { width: 100%; height: 100%; display: block; }
.eve-drift i { position: absolute; inset: 0 0 auto; height: 22px; pointer-events: auto; cursor: pointer; }
@media (max-width: 639px) { .eve-drift.is-wide { display: none; } }

/* Notes on the owl, from the owl's own page in the book. */
.eve-notes { position: absolute; left: 22px; top: 138px; width: 300px; height: 170px; pointer-events: none; }
.eve-notes p { position: absolute; margin: 0; }
.eve-notes .is-plate { left: 8px; top: -26px; font: 400 13px/1 "Fell SC", serif; letter-spacing: 0.05em; color: var(--faint); animation: rise 700ms 500ms both; }
.eve-notes .is-plate i { font: italic 15px/1 var(--serif); letter-spacing: 0; }
.eve-notes .is-one, .eve-notes .is-two { font: 500 23px/0.98 var(--hand); color: #d8c39c; }
.eve-notes .is-one { left: 6px; top: 34px; width: 150px; rotate: -5deg; animation: eve-write 1100ms 700ms linear both; }
.eve-notes .is-two { left: 22px; top: 96px; rotate: -3deg; animation: eve-write 1000ms 2300ms linear both; }
.eve-notes u { text-decoration-thickness: 1.5px; text-underline-offset: 1px; }
.eve-notes svg { position: absolute; inset: 0; overflow: visible; }
.eve-notes path { stroke: #b59a6d; stroke-width: 1.35; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; animation: eve-line 620ms 1750ms cubic-bezier(0.4, 0, 0.3, 1) both; }
.eve-notes path:nth-child(2) { animation-delay: 2280ms; animation-duration: 200ms; }
.eve-notes path:nth-child(3) { animation-delay: 3250ms; animation-duration: 800ms; }
.eve-notes path:nth-child(4) { animation-delay: 3980ms; animation-duration: 200ms; }
@keyframes eve-write { from { clip-path: inset(-20% 100% -20% -5%); } to { clip-path: inset(-20% -5% -20% -5%); } }
@keyframes eve-line { from { stroke-dashoffset: 1; opacity: 0; } 1% { opacity: 1; } to { stroke-dashoffset: 0; opacity: 1; } }
@media (max-width: 767px) { .eve-notes, .eve-tag { display: none; } }

/* The evidence. */
.eve-tag { position: absolute; z-index: 5; left: calc(100% - 79px); top: 146px; width: 132px; height: 230px; transform-origin: 66px 0; pointer-events: none; }
.eve-tag svg { position: absolute; left: 46px; top: -2px; width: 40px; height: 78px; fill: none; stroke: #c9ad7d; stroke-width: 1.25; stroke-linecap: round; filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.8)); z-index: 1; }
.eve-tag button { position: absolute; left: 6px; top: 60px; width: 120px; height: 158px; pointer-events: auto; cursor: pointer; perspective: 700px; outline: none; }
.eve-tag button > span { position: absolute; inset: 0; display: block; padding: 34px 11px 8px; text-align: left; color: #33241a; backface-visibility: hidden; transition: transform 620ms cubic-bezier(0.4, 0.05, 0.25, 1); clip-path: polygon(22% 0, 78% 0, 100% 15%, 100% 100%, 0 100%, 0 15%);
  background: radial-gradient(circle at 50% 17px, #17110e 4.6px, #a8572f 5.2px, #c67a45 9.6px, rgb(90 40 14 / 0.6) 10.2px, transparent 11px), linear-gradient(100deg, rgb(255 236 196 / 0.32), transparent 45%, rgb(92 54 20 / 0.34)), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.03 .06' numOctaves='5'/%3E%3CfeColorMatrix values='0 0 0 0 .36 0 0 0 0 .2 0 0 0 0 .06 0 0 0 .7 -.2'/%3E%3C/filter%3E%3Crect width='160' height='200' filter='url(%23n)'/%3E%3C/svg%3E"), #d2ad74; }
.eve-tag { filter: drop-shadow(0 1px 0 #7d5a2f) drop-shadow(0 12px 12px rgb(0 0 0 / 0.55)); }
.eve-tag .is-back { transform: rotateY(-180deg); }
.eve-tag [data-over] .is-front { transform: rotateY(180deg); }
.eve-tag [data-over] .is-back { transform: rotateY(0); }
.eve-tag button:focus-visible > span { box-shadow: inset 0 0 0 2px #7b2320; }
.eve-tag b { display: block; padding-bottom: 5px; border-bottom: 1px solid rgb(51 36 26 / 0.6); font: 400 11px/1.02 "Fell SC", serif; text-align: center; letter-spacing: 0.01em; text-wrap: balance; }
.eve-tag .is-row { display: flex; align-items: baseline; gap: 5px; height: 19.5px; border-bottom: 1px dotted rgb(51 36 26 / 0.42); font: 600 15.5px/19px var(--hand); white-space: nowrap; color: #2b2450; }
.eve-tag small { font: italic 11px/1 var(--serif); color: #6c4c2c; }
.eve-tag em { position: absolute; right: 7px; bottom: 25px; padding: 2px 5px 1px; border: 1.6px solid #a3251f; border-radius: 3px; rotate: -13deg; font: 400 13px/1 "Fell SC", serif; letter-spacing: 0.08em; color: #a3251f; opacity: 0.74; mix-blend-mode: multiply; }
.eve-tag .is-back > span { display: block; margin-top: 4px; font: 500 17.5px/1 var(--hand); color: #2b2450; }
.eve-tag .is-back small { position: absolute; right: 12px; bottom: 11px; font: 600 16px/1 var(--hand); rotate: -4deg; color: #2b2450; }

/* Feet. */
.eve-prowler { position: absolute; left: calc(50% + 452px); top: 120px; width: 336px; height: 600px; pointer-events: none; }
.eve-prowler canvas { width: 100%; height: 100%; max-width: none; }
.eve-prowler button { position: absolute; left: 0; top: 0; width: 140px; height: 44px; pointer-events: auto; cursor: pointer; border-radius: 8px; outline: none; }
.eve-prowler button:disabled { pointer-events: none; }
.eve-prowler button:focus-visible { box-shadow: 0 0 0 2px var(--gold); }
.eve-prowler p { position: absolute; left: 70px; top: 270px; rotate: -4deg; font: 500 23px/1 var(--hand); color: #d8c39c; max-width: 15ch; opacity: 0; transition: opacity 500ms; }
.eve-prowler[data-off] p { opacity: 1; transition-delay: 1100ms; }
@media (max-width: 1329px) { .eve-prowler { display: none; } }

/* The ruler, and the sign. */
.eve-ruled { position: absolute; inset: 0 auto auto 0; z-index: 4; }
.eve-ruled span { position: absolute; left: 13px; translate: 0 -54%; font: 400 14px/1 var(--serif); color: var(--faint); }
.eve-sign { position: absolute; z-index: 7; left: -92px; top: 572px; width: 96px; height: 104px; cursor: pointer; outline: none; }
.eve-sign::before { content: ""; position: absolute; left: 0; top: 0; width: 97px; height: 4px; border-radius: 2px 0 0 2px; background: linear-gradient(180deg, #a18a6c, #4b3c2e 45%, #1a130f); box-shadow: 0 4px 5px rgb(0 0 0 / 0.5); }
.eve-sign::after { content: ""; position: absolute; left: 90px; top: -11px; width: 6px; height: 26px; border-radius: 2px; background: linear-gradient(90deg, #8c765a, #3a2d22 60%, #1a130f); }
.eve-sign canvas { position: absolute; inset: 3px 0 auto; width: 92px; height: 100px; transform-origin: 46px 0; }
.eve-sign:focus-visible canvas { outline: 2px solid var(--gold); outline-offset: 2px; border-radius: 8px; }
@media (max-width: 980px) { .eve-sign { left: 0; scale: -0.72 0.72; transform-origin: 0 0; translate: 69px 40px; } .eve-sign canvas { scale: -1 1; } }
@media (max-width: 767px) { .eve-ruled span { display: none; } }
.eve-express { position: absolute; z-index: 6; left: 50%; margin-left: -50vw; top: 468px; width: 100vw; height: 260px; max-width: none; pointer-events: none; }

/* Points. */
.eve-award-at { position: fixed; z-index: 60; right: 0; bottom: 0; pointer-events: none; }
.eve-award { display: flex; align-items: flex-end; gap: 14px; padding: 90px 30px 22px 130px; background: radial-gradient(76% 88% at 92% 100%, rgb(12 8 7 / 0.97) 34%, rgb(12 8 7 / 0.78) 60%, transparent 98%); animation: eve-in 760ms cubic-bezier(0.18, 1.25, 0.36, 1) both; }
.eve-award[data-going] { animation: eve-out 560ms cubic-bezier(0.6, 0, 0.85, 0.4) both; }
.eve-award p { padding-bottom: 26px; text-align: right; }
.eve-award b { display: block; font: 400 31px/0.95 "Bona", serif; letter-spacing: -0.015em; color: #f6e9ca; }
.eve-award b::first-letter { font-size: 1.24em; }
.eve-award span { display: block; margin-top: 3px; font: 400 20px/1 "Fell SC", serif; color: var(--house); }
.eve-award i { display: block; margin-top: 10px; font: italic 16.5px/1.15 var(--serif); color: #b9a686; animation: eve-write 700ms 700ms linear both; }
@keyframes eve-in { from { transform: translateY(112%); } to { transform: none; } }
@keyframes eve-out { to { transform: translateY(112%); } }
.eve-hourglass { flex: none; width: 92px; height: 176px; filter: drop-shadow(0 14px 14px rgb(0 0 0 / 0.6)); }
@media (max-width: 639px) { .eve-award { padding: 60px 14px 12px 40px; gap: 8px; } .eve-award b { font-size: 24px; } .eve-award span { font-size: 17px; } .eve-award .eve-hourglass { width: 69px; height: 132px; } .eve-award p { padding-bottom: 14px; } }

/* The diary. */
.eve-diary { --w: 286px; --h: 372px; position: relative; height: var(--h); margin: 72px auto 10px; perspective: 1900px; perspective-origin: 50% 30%; }
.eve-diary .is-book { position: absolute; left: 50%; top: 0; width: var(--w); height: var(--h); margin-left: calc(var(--w) / -2); transform-style: preserve-3d; transform: rotateX(9deg) rotate(-3.5deg); transition: transform 1100ms cubic-bezier(0.45, 0.05, 0.2, 1); }
.eve-diary[data-open] .is-book { transform: translateX(calc(var(--w) / 2)) rotateX(4deg) rotate(0.6deg); }
.eve-diary .is-block { position: absolute; inset: 5px 6px 5px 0; border-radius: 0 3px 3px 0; box-shadow: 1px 1px 0 #b79c6c, 2px 2px 0 #8d7449, 3px 2px 0 #cdb383, 4px 3px 0 #94794c, 5px 4px 0 #c2a777, 9px 8px 0 #17110f, 10px 24px 34px rgb(0 0 0 / 0.75); }
.eve-diary canvas { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; }
.eve-diary .is-block > canvas:first-child { border-radius: 0 3px 3px 0; }
.eve-diary .is-page { position: absolute; inset: 40px 22px 34px 26px; cursor: text; }
.eve-diary .is-hand { display: block; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; outline: none; resize: none; overflow: hidden; background: none; font: 500 25px/34px var(--hand); color: #241d49; caret-color: #241d49; }
.eve-diary .is-hand::placeholder { color: #a08a62; opacity: 1; }
.eve-diary .is-tom { font: 400 24.5px/34px "Tom", cursive; color: #1d1530; overflow: visible; }
.eve-diary .is-word { display: inline-block; white-space: pre; }
.eve-diary .is-ink { display: inline-block; animation: eve-ink 900ms var(--at) both; }
.eve-diary .is-dry { display: inline-block; white-space: pre; }
.eve-diary .is-dry:not(:has(*)) { display: inline; }
.eve-diary [data-sink] .is-ink, .eve-diary [data-sink] .is-dry { display: inline-block; animation: eve-sink 1150ms calc(var(--n) * 13ms) cubic-bezier(0.5, 0, 0.8, 0.6) both; }
@keyframes eve-ink { 0% { opacity: 0; clip-path: inset(-20% 100% -30% -10%); color: #4b3aa0; text-shadow: 0 0 5px rgb(60 40 140 / 0.7); } 1% { opacity: 1; } 22% { clip-path: inset(-20% -30% -30% -10%); } 45% { color: #2b1f5e; text-shadow: 0 0 2px rgb(50 34 110 / 0.5); } 100% { opacity: 1; clip-path: inset(-20% -30% -30% -10%); color: inherit; text-shadow: none; } }
@keyframes eve-sink { 0% { opacity: 1; filter: none; text-shadow: none; } 30% { opacity: 0.95; filter: blur(0.5px); text-shadow: 0 0 4px rgb(40 28 90 / 0.75); } 100% { opacity: 0; filter: blur(3px); text-shadow: 0 0 12px rgb(40 28 90 / 0.5); transform: translateY(var(--j)) scale(0.94); } }
.eve-diary .is-blood { z-index: 2; pointer-events: none; }
.eve-diary .is-shut { position: absolute; right: 20px; bottom: 9px; font: italic 14.5px/1 var(--serif); color: #8a6f45; cursor: pointer; outline: none; opacity: 0; transition: opacity 300ms, color 150ms; }
.eve-diary[data-open] .is-shut { opacity: 1; transition-delay: 1000ms; }
.eve-diary .is-shut:hover, .eve-diary .is-shut:focus-visible { color: #3c2a18; text-decoration: underline; }
.eve-diary .is-cover { position: absolute; inset: 0; display: block; padding: 0; cursor: pointer; outline: none; transform-origin: 0 50%; transform-style: preserve-3d; transition: transform 1100ms cubic-bezier(0.45, 0.05, 0.2, 1); }
.eve-diary:not([data-open]) .is-cover:hover, .eve-diary:not([data-open]) .is-cover:focus-visible { transform: rotateY(-19deg); transition-duration: 500ms; }
.eve-diary[data-open] .is-cover { transform: rotateY(-179.6deg); }
.eve-diary .is-out, .eve-diary .is-in { position: absolute; inset: 0; overflow: hidden; backface-visibility: hidden; }
.eve-diary .is-out { border-radius: 3px 8px 8px 3px; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.6); }
.eve-diary .is-in { transform: rotateY(180deg); border-radius: 8px 3px 3px 8px; background: #17110f; }
.eve-diary .is-in canvas { inset: 6px 0 6px 7px; width: calc(100% - 7px); height: calc(100% - 12px); }
.eve-diary .is-plate { position: absolute; left: 42px; right: 34px; top: 92px; padding: 18px 8px 16px; border: 1px solid rgb(70 48 26 / 0.55); outline: 1px solid rgb(70 48 26 / 0.28); outline-offset: 3px; text-align: center; font: italic 16px/1.1 var(--serif); color: #5b4322; background: rgb(255 246 220 / 0.2); }
.eve-diary .is-plate b { display: block; margin: 9px 0 13px; font: 400 27px/1 "Tom", cursive; color: #221936; }
.eve-diary .is-plate small { font-size: 13.5px; color: #7a5f38; }
.eve-diary[data-hurt] .is-book { animation: eve-shudder 130ms 14 linear; }
@keyframes eve-shudder { 0%, 100% { transform: translateX(calc(var(--w) / 2)) rotateX(4deg) rotate(0.6deg); } 30% { transform: translateX(calc(var(--w) / 2 + 3px)) rotateX(4deg) rotate(1.7deg); } 70% { transform: translateX(calc(var(--w) / 2 - 3px)) rotateX(4deg) rotate(-0.7deg); } }
@media (max-width: 639px) { .eve-diary { --w: min(286px, 78vw); } .eve-diary[data-open] .is-book { transform: rotateX(3deg); } @keyframes eve-shudder { 0%, 100% { transform: none; } 30% { transform: translateX(3px) rotate(1deg); } 70% { transform: translateX(-3px) rotate(-1deg); } } }

/* There were two of it a second ago. */
.eve-geminio { position: relative; }
.eve-geminio .card { display: flex; align-items: center; gap: 12px; height: 46px; padding: 0 6px 0 16px; border-radius: 13px; }
.eve-geminio .is-one { position: relative; }
.eve-geminio code { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 400 12.5px/1 "Fragment Mono", monospace; color: var(--muted); }
.eve-geminio code span { color: var(--faint); user-select: none; }
.eve-geminio .chip { height: 34px; min-width: 92px; padding: 0 14px; border-radius: 9px; font: italic 18px/1 var(--serif); color: #ecd9b0; cursor: pointer; outline: none; transition: color 150ms, scale 150ms; }
.eve-geminio .chip:hover { color: #fff3d4; }
.eve-geminio .chip:active { scale: 0.96; }
.eve-geminio .chip:focus-visible { box-shadow: 0 0 0 2px var(--gold); }
.eve-geminio .is-twin { position: absolute; inset: 0; z-index: 1; pointer-events: none; animation: eve-twin 2s cubic-bezier(0.3, 0.9, 0.35, 1) both; }
@keyframes eve-twin { 0% { transform: none; } 7% { transform: translate(-3px, 1px); } 13% { transform: translate(4px, -1px); } 34% { transform: translate(14px, 56px) rotate(1.4deg); opacity: 1; } 62% { transform: translate(14px, 57px) rotate(1.4deg); opacity: 1; animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.5); } 100% { transform: translate(40px, 190px) rotate(9deg); opacity: 0; } }

/* Rules. */
.eve-decrees { position: absolute; right: calc(100% + 62px); top: 96px; width: 186px; height: 262px; }
.eve-decrees p { position: absolute; inset: 96px 0 auto; text-align: center; rotate: -4deg; font: 500 23px/1 var(--hand); color: #d8c39c; opacity: 0; }
.eve-decrees[data-down] p { opacity: 1; transition: opacity 500ms 1100ms; }
.eve-decree { position: absolute; inset: 0; cursor: pointer; outline: none; transform: translateX(var(--x)) rotate(var(--lean)); filter: drop-shadow(0 10px 12px rgb(0 0 0 / 0.6)); }
.eve-decree:not(:first-of-type) { animation: eve-nail 420ms cubic-bezier(0.3, 0, 0.2, 1) both; }
@keyframes eve-nail { 0% { opacity: 0; transform: translate(calc(var(--x) + 26px), -34px) rotate(calc(var(--lean) + 13deg)) scale(1.18); } 42% { opacity: 1; transform: translateX(var(--x)) rotate(var(--lean)) scale(0.985); } 58% { transform: translateX(var(--x)) rotate(calc(var(--lean) + 1.4deg)); } 78% { transform: translateX(var(--x)) rotate(calc(var(--lean) - 0.7deg)); } 100% { transform: translateX(var(--x)) rotate(var(--lean)); } }
.eve-decree > span { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 30px 19px 14px; border: 7px solid #2a1710; border-image: linear-gradient(120deg, #6d442a, #2b170e 35%, #4c2c1a 60%, #1c0f09) 1; text-align: center; color: #2a1d13; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.5), inset 0 3px 9px rgb(40 20 6 / 0.55);
  background: radial-gradient(80% 70% at 50% 45%, transparent 50%, rgb(110 66 24 / 0.36)), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='270'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.025 .04' numOctaves='5' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .24 0 0 0 0 .08 0 0 0 .55 -.18'/%3E%3C/filter%3E%3Crect width='200' height='270' filter='url(%23n)'/%3E%3C/svg%3E"), #dcc89c; }
.eve-decree > span::before { content: ""; position: absolute; left: 50%; top: 8px; width: 10px; height: 10px; margin-left: -5px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff0c8, #a97a3a 45%, #3b240d); box-shadow: 1px 2px 2px rgb(0 0 0 / 0.55); }
.eve-decree small { font: 400 11.5px/1.05 "Fell SC", serif; letter-spacing: 0.03em; }
.eve-decree b { margin: 9px 0 10px; padding: 7px 0 5px; align-self: stretch; border-block: 1px solid #2a1d13; box-shadow: 0 2.5px 0 -1.5px #2a1d13; font: 400 25px/0.94 "Bona", serif; letter-spacing: -0.01em; }
.eve-decree > span > span { font: 400 16.5px/1.14 var(--serif); text-wrap: balance; }
.eve-decree i { margin-top: auto; font: 400 17px/1 "Tom", cursive; color: #96206a; }
.eve-decree:hover > span { background-color: #e6d3a8; }
.eve-decree:focus-visible > span { outline: 2px solid var(--gold); outline-offset: 3px; }
.eve-decrees[data-down] .eve-decree { pointer-events: none; animation: eve-fall 900ms calc((4 - var(--i)) * 90ms) cubic-bezier(0.5, 0, 0.9, 0.5) both; }
@keyframes eve-fall { 0% { transform: translateX(var(--x)) rotate(var(--lean)); opacity: 1; } 22% { transform: translate(var(--x), 6px) rotate(calc(var(--lean) * -3)); } 80% { opacity: 1; } 100% { transform: translate(var(--x), 620px) rotate(calc(var(--lean) * 14)); opacity: 0; } }
@media (max-width: 1329px) { .eve-decrees { display: none; } }

/* It arrives flat, a bit hard. */
.eve-news-shade[data-due] { opacity: 0; }
.eve-news-shade[data-landed] { animation: eve-thud 760ms cubic-bezier(0.3, 0, 0.2, 1) both; }
@keyframes eve-thud { 0% { opacity: 0; transform: perspective(1400px) translate(70px, -150px) rotateX(38deg) rotate(9deg) scale(1.12); animation-timing-function: cubic-bezier(0.5, 0, 0.85, 0.5); } 14% { opacity: 1; } 48% { transform: perspective(1400px) rotateX(0) rotate(-1.2deg); } 62% { transform: perspective(1400px) translateY(-7px) rotateX(3deg) rotate(0.6deg); } 80% { transform: perspective(1400px) translateY(1px) rotate(-0.2deg); } 100% { transform: none; } }

/* The end of the page. */
.eve-end { display: grid; justify-items: center; gap: 34px; padding-bottom: 44px; }
.eve-tally { display: flex; align-items: center; gap: 30px; width: 100%; padding: 34px 0 12px; border-top: 1px solid var(--line); }
.eve-tally .eve-hourglass { width: 115px; height: 220px; }
.eve-tally h3 { font-size: 27px; line-height: 1; color: var(--foreground); }
.eve-tally .is-score { display: inline-block; font: 400 52px/0.8 "Bona", serif; color: #f3cf7c; animation: eve-shout 520ms cubic-bezier(0.2, 1.5, 0.4, 1) both; }
.eve-tally em { font-style: normal; font-family: "Fell SC", serif; }
.eve-tally p { margin-top: 8px; font: italic 17px/1.2 var(--serif); color: var(--subtle); }
.eve-tally ol { margin-top: 14px; columns: 2; column-gap: 26px; }
.eve-tally li { break-inside: avoid; position: relative; padding: 3.5px 0 3.5px 19px; font: 400 15.5px/1.15 var(--serif); color: var(--faint); }
.eve-tally li::before { content: ""; position: absolute; left: 0; top: 8px; width: 7px; height: 7px; rotate: 45deg; border: 1px solid var(--faint); }
.eve-tally li[data-found] { color: var(--muted); }
.eve-tally li[data-found]::before { border-color: transparent; background: linear-gradient(135deg, #ffe7ad, #c98b35 55%, #6d420f); }
@media (max-width: 639px) { .eve-tally { align-items: flex-start; gap: 14px; } .eve-tally .eve-hourglass { width: 80px; height: 153px; } .eve-tally ol { columns: 1; } .eve-tally h3 { font-size: 22px; } }
.eve-turner { display: grid; justify-items: center; cursor: pointer; outline: none; margin-top: 6px; }
.eve-turner canvas { width: 150px; height: 210px; transition: scale 260ms cubic-bezier(0.2, 1.4, 0.4, 1); }
.eve-turner:active canvas { scale: 0.96; }
.eve-turner:focus-visible { box-shadow: 0 0 0 2px var(--gold); border-radius: 14px; }
.eve-turner span { font: 500 21px/1 var(--hand); color: #c8b48e; rotate: -1.5deg; }
.eve-erised { padding: 10px 14px; cursor: pointer; outline: none; font: 400 19px/1 "Fell SC", serif; letter-spacing: 0.09em; color: var(--subtle); transform: scaleX(-1); transition: color 500ms; }
.eve-erised span { display: inline-block; transition: transform 520ms calc(var(--i) * 17ms) cubic-bezier(0.4, 0, 0.2, 1); }
.eve-erised { transition: transform 900ms cubic-bezier(0.6, 0, 0.25, 1), color 500ms; }
.eve-erised[data-seen] { transform: none; color: #f0d9a4; }
.eve-erised:hover { color: #d9c398; }
.eve-erised:focus-visible { box-shadow: 0 0 0 2px var(--gold); border-radius: 8px; }
@media (max-width: 639px) { .eve-erised { font-size: 13px; letter-spacing: 0.05em; padding-inline: 0; } }

@media (prefers-reduced-motion: reduce) {
  .eve-award, .eve-award i, .eve-notes *, .eve-diary *, .eve-decree, .eve-geminio .is-twin, .eve-news-shade, .eve-hat, .eve-erised { animation-duration: 1ms !important; animation-delay: 0ms !important; transition-duration: 1ms !important; }
}
'''
open(p,'w',encoding='utf8').write(s)
