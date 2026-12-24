def ed(p,prs):
    s=open(p,encoding='utf8').read()
    for a,b in prs:
        assert a in s,(p,a[:70]); s=s.replace(a,b,1)
    open(p,'w',encoding='utf8',newline='\n').write(s)
s=open('src/App.tsx',encoding='utf8').read()
i=s.index('        <footer className="flex flex-wrap'); j=s.index('        </footer>\n',i)+len('        </footer>\n')
s=s[:i]+'        {owls ? <Colophon /> : (\n'+s[i:j]+'        )}\n'+s[j:]
s=s.replace('import { Ruled, Tag } from "./eve/cues";','import { Ruled, Tag } from "./eve/cues";\nimport { Colophon } from "./eve/foot";')
open('src/App.tsx','w',encoding='utf8',newline='\n').write(s)
ed('src/eve/eggs.tsx',[('''          <aside>
            <h5>Wanted</h5>''','''          <section>
            <h4>Dhruv Sharma makes another button</h4>
            <p>There’s one you pop, one you peel, one you strike, and now one with an owl in it. Asked when there would be a normal one, Dhruv Sharma went a bit quiet.</p>
          </section>
          <aside>
            <h5>Correction</h5>
            <p>We said this page was finished. Dhruv has asked us to say that it isn’t, and could we look at the snow again.</p>
          </aside>
          <aside>
            <h5>Wanted</h5>'''),
('<p>One toad. Again. Please check your pockets.</p>\n          </aside>','''<p>One toad. Again. Please check your pockets.</p>
          </aside>
          <aside>
            <h5>A joke</h5>
            <p>What do you call a pigeon in a nice jumper? An owl, if you’re quick about it.</p>
          </aside>''')])
s=open('src/eve/eve.css',encoding='utf8').read()
s=s.replace('.aloft .owls-lift, .aloft .card, .aloft .eve-news-shade {','.aloft .owls-lift, .aloft .card, .aloft .eve-news-shade, .aloft .eve-prince {',1)
s+='''
/* paper's lighter than a box: it goes a moment later, and further */
@media (prefers-reduced-motion: no-preference) { .aloft .eve-prince { animation: eve-aloft-letter 5.2s 90ms cubic-bezier(0.4, 0, 0.3, 1) both; } }
@keyframes eve-aloft-letter { 0%, 100% { transform: none; } 16% { transform: translate(5px, -36px) rotate(3.4deg); } 34% { transform: translate(-6px, -52px) rotate(-3deg); } 54% { transform: translate(6px, -41px) rotate(3.6deg); } 74% { transform: translate(-4px, -50px) rotate(-2.4deg); } 93% { transform: translate(3px, 2px) rotate(0.6deg); } }

/* who did it */
.eve-colophon { display: flex; align-items: center; justify-content: space-between; gap: 28px; padding: 56px 48px 72px; }
.eve-colophon p { display: grid; justify-items: start; font-family: var(--serif); }
.eve-colophon p > span { font-size: 18px; color: var(--muted); }
.eve-colophon p > a { position: relative; margin: 7px 0 15px -3px; font: 400 44px/1 "Tom", cursive; color: #f3e6c8; white-space: nowrap; outline: none; }
.eve-colophon p svg { position: absolute; left: 0; bottom: -15px; width: 100%; height: 20px; overflow: visible; fill: none; stroke: #c98d3a; stroke-width: 2; stroke-linecap: round; }
.eve-colophon p path { stroke-dasharray: 1; }
.eve-colophon p > em { margin-top: 8px; font-size: 17px; color: var(--subtle); }
@media (prefers-reduced-motion: no-preference) { .eve-colophon p > a:is(:hover, :focus-visible) path { animation: eve-nib 640ms cubic-bezier(0.4, 0, 0.3, 1) both; } }
.eve-colophon p > a:focus-visible { border-radius: 4px; box-shadow: 0 0 0 2px var(--gold); }
.eve-colophon nav { display: flex; gap: 12px; }
.eve-stamp-link { display: grid; justify-items: center; gap: 7px; outline: none; }
.eve-stamp-link .is-stamp { position: relative; display: block; width: 124px; height: 152px; rotate: var(--lean); filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.6)) drop-shadow(0 9px 10px rgb(0 0 0 / 0.5)); transition: rotate 320ms cubic-bezier(0.3, 1.5, 0.5, 1), translate 320ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.eve-stamp-link:is(:hover, :focus-visible) .is-stamp { rotate: 0deg; translate: 0 -4px; }
.eve-stamp-link:focus-visible .is-stamp { outline: 2px solid var(--gold); }
.eve-stamp-link canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.eve-stamp-link i { font: italic 16px/1 var(--serif); color: var(--subtle); transition: color 200ms; }
.eve-stamp-link:is(:hover, :focus-visible) i { color: #e6d2a4; }
@media (max-width: 767px) { .eve-colophon { flex-direction: column; padding: 44px 12px 56px; } .eve-colophon p { justify-items: center; text-align: center; } .eve-colophon nav { gap: 4px; } }
@media (max-width: 420px) { .eve-stamp-link .is-stamp { width: 110px; height: 135px; } }
'''
open('src/eve/eve.css','w',encoding='utf8',newline='\n').write(s)
