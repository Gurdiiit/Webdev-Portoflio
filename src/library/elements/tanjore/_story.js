// Tanjore's four stories: what stands in each scene, and how it moves. Every timeline runs on a
// scale from 0 to 100, so a story is one number and whatever turns that number tells it.
// vw and vh are hundredths of the scene, and q finds things inside it.
import { css, pic } from '../../kit.js';
import { kolam } from './_store.js';

const photo = (name, cls = '') => `<img class="${cls}" src="${pic(name)}" alt="" decoding="async">`;
const tree = (cls) => `<span class="tree ${cls}">${photo('tanjore-tree')}</span>`; // the box moves, and the drawing in it is mirrored on the right
const say = (...lines) => `<div class="say serif">${lines.join('<br>')}</div>`;

const FAMILIES = [
  ['Murugan', 'tanjore-murugan', 'Murugan dosa, rawa dosa and mini idli'],
  ['Mysore', 'tanjore-mysore', 'Mysore dosa, rawa Mysore, onion rawa Mysore'],
  ['Chettinad', 'tanjore-chettinad', 'Chettinad dosa, mini idli and rice'],
  ['Palli Podi', 'tanjore-idli', 'Palli podi dosa, ghee thatte idli, uttapam'],
];

export const STORIES = {
  leaf: {
    name: 'The living leaf', start: 15, last: 82,
    marks: [[0, 'Welcome', 'Every meal begins with a welcome.'], [24, 'Unfold', 'The leaf opens. The camera follows.'], [43, 'Serve', 'One leaf becomes a generous table.'], [84, 'Gather', 'From a first visit to the next gathering.']],
    end: ['A little ritual.<br><em>A generous table.</em>', 'Bring your people together. Make a little room for Tanjore.', 'Plan a gathering'],
    html: () => `<div class="scene"><div class="open">${say('Every meal', 'begins with', '<em>a welcome.</em>')}<p>The leaf is laid.<br>The table is already yours.</p></div>
<div class="lf"><div class="half l"></div><div class="half r"></div><i class="mid"></i><span class="seal">${kolam()}</span></div>
<figure class="feast">${photo('tanjore-story-thali')}<i class="wash"></i></figure><div class="served">${say('Made for', '<em>more than one.</em>')}<p>Dosa, idli, a generous thali.<br>And the pleasure of sharing.</p></div>
<figure class="bit dosa">${photo('tanjore-murugan')}</figure><figure class="bit coffee">${photo('tanjore-coffee')}</figure></div>`,
    move(t, q, { vw, vh, m, set }) {
      set('.lf', { rotation: 23, scale: m ? 0.78 : 0.86, x: m ? 0 : 20, y: 25 }); set('.half.l', { rotationY: -76 }); set('.half.r', { rotationY: 76 });
      set('.feast', { autoAlpha: 0, clipPath: 'inset(44% 42% 44% 42% round 45%)', scale: 1.2 }); set('.served, .bit', { autoAlpha: 0 });
      t.to(q('.half.l'), { rotationY: 0, duration: 19, ease: 'power3.out' }, 0).to(q('.half.r'), { rotationY: 0, duration: 20, ease: 'power3.out' }, 3)
        .to(q('.lf'), { rotation: -15, x: 0, y: 0, scale: 1, duration: 22, ease: 'power2.inOut' }, 0)
        .to(q('.open'), { yPercent: -25, autoAlpha: 0, duration: 10, ease: 'power2.in' }, 20)
        .to(q('.seal'), { scale: 0.4, autoAlpha: 0, duration: 8 }, 20)
        .to(q('.lf'), { scale: m ? 5.4 : 5.7, x: vw(m ? -25 : -20), y: vh(-14), rotation: 20, duration: 21, ease: 'power2.inOut' }, 22)
        .to(q('.feast'), { autoAlpha: 1, duration: 4 }, 31)
        .to(q('.feast'), { clipPath: 'inset(0% 0% 0% 0% round 0%)', scale: 1, duration: 18, ease: 'power3.inOut' }, 31)
        .to(q('.lf'), { autoAlpha: 0, duration: 5 }, 44)
        .fromTo(q('.served'), { y: 55 }, { y: 0, autoAlpha: 1, duration: 9, ease: 'power3.out' }, 44)
        .to(q('.served'), { y: -45, autoAlpha: 0, duration: 7 }, 59)
        .to(q('.feast .wash'), { autoAlpha: 0, duration: 10 }, 62)
        .to(q('.feast'), { scale: m ? 0.4 : 0.48, x: vw(m ? -9 : -25), y: vh(m ? -22 : -4), rotation: -7, duration: 17, ease: 'power3.inOut' }, 62)
        .fromTo(q('.bit.dosa'), { x: vw(-45), y: -100, rotation: -25, scale: 0.8 }, { autoAlpha: 1, x: 0, y: 0, rotation: 8, scale: 1, duration: 16, ease: 'power3.out' }, 66)
        .fromTo(q('.bit.coffee'), { x: vw(45), y: 100, rotation: 25 }, { autoAlpha: 1, x: 0, y: 0, rotation: 10, duration: 16, ease: 'power3.out' }, 69);
    },
  },
  flavours: {
    name: 'Four signatures', start: 7, last: 92,
    marks: [[21, 'Murugan', 'Murugan: six ways through the menu.'], [41, 'Mysore', 'Mysore: a different path through dosa.'], [61, 'Chettinad', 'Chettinad: from dosa to rice and idli.'], [81, 'Palli Podi', 'Palli Podi: a family worth discovering.']],
    end: ['Follow a flavour.<br><em>Find your table.</em>', 'Four menu families. Many reasons to come back.', 'Explore the menu'],
    html: () => `<div class="scene atlas"><div class="intro terra">${say('Different paths.', '<em>One Tanjore.</em>')}<div class="fan">${FAMILIES.map(([, p]) => photo(p)).join('')}</div></div>
${FAMILIES.map(([n, p, dishes]) => `<div class="shot">${photo(p)}<i class="wash"></i><div class="sign serif"><em>A Tanjore menu family</em>${n}</div><p>${dishes}</p></div>`).join('')}
<div class="resolve">${FAMILIES.map(([n, p]) => `<div class="tile">${photo(p)}<span class="serif">${n}</span></div>`).join('')}</div></div>`,
    move(t, q, { set }) {
      set('.shot', { autoAlpha: 0, xPercent: 105, rotationY: -15, scale: 0.82 }); set('.resolve', { autoAlpha: 0 });
      q('.fan img').forEach((el, i) => { set(el, { rotation: (i - 1.5) * 13, x: (i - 1.5) * 21, y: i * 7 }); t.from(el, { y: 100 + i * 20, rotation: 0, duration: 9, ease: 'power3.out' }, i * 1.2); });
      t.to(q('.intro'), { autoAlpha: 0, yPercent: -10, duration: 7 }, 9);
      q('.shot').forEach((el, i) => {
        const at = 9 + i * 20;
        t.to(el, { autoAlpha: 1, xPercent: 0, rotationY: 0, scale: 1, duration: 9, ease: 'power3.inOut' }, at)
          .fromTo(el.children[0], { scale: 1.2, xPercent: 4 }, { scale: 1, xPercent: -2, duration: 21, ease: 'none' }, at)
          .fromTo(el.querySelector('.sign'), { y: 100, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 8, ease: 'power3.out' }, at + 4);
        if (i < 3) t.to(el, { xPercent: -35, scale: 0.9, rotationY: 12, autoAlpha: 0, duration: 10, ease: 'power2.in' }, at + 20);
        else t.to(el, { scale: 0.7, yPercent: -40, autoAlpha: 0, duration: 10, ease: 'power2.inOut' }, 86);
      });
      t.fromTo(q('.resolve'), { y: 100 }, { y: 0, autoAlpha: 1, duration: 10, ease: 'power3.out' }, 88);
      q('.tile').forEach((el, i) => t.fromTo(el, { rotationY: 55, rotation: (i - 1.5) * -10, y: i * 25 }, { rotationY: 0, rotation: (i - 1.5) * 3, y: 0, duration: 9, ease: 'power3.out' }, 89 + i));
    },
  },
  room: {
    name: 'A sense of place', start: 15, last: 82,
    marks: [[0, 'Threshold', 'A threshold, warmed by terracotta.'], [24, 'Craft', 'Come closer to the craft.'], [43, 'The room', 'Inside the café.'], [84, 'Your place', 'Imagine the next place for Tanjore.']],
    end: ['A familiar warmth.<br><em>A new address.</em>', 'Start with the character of the café. Explore what a new Tanjore could become.', 'Open a Tanjore'],
    html: () => `<div class="scene place"><div class="wide">${photo('tanjore-tables')}<i class="wash"></i>${say('Craft, in', '<em>every corner.</em>')}</div>
<div class="door"><div class="open">${say('A place', '<em>with a soul.</em>')}<p>Earth. Wood. A little green.<br>And a very warm welcome.</p></div><div class="portal terra">${photo('tanjore-window')}</div><span class="seal">${kolam()}</span></div>
<i class="beam"></i><i class="dusk"></i><figure class="laid">${photo('tanjore-story-thali')}</figure></div>`,
    move(t, q, { vw, vh, m, set }) {
      set('.wide', { autoAlpha: 0, scale: 0.8 }); set('.portal', { rotationY: -28, rotation: 3, scale: 0.85 }); set('.dusk, .laid', { autoAlpha: 0 }); set('.beam', { xPercent: -70, autoAlpha: 0 });
      t.to(q('.portal'), { rotationY: 0, rotation: 0, scale: 1, duration: 16, ease: 'power3.out' }, 0)
        .to(q('.open'), { xPercent: -25, autoAlpha: 0, duration: 10, ease: 'power2.in' }, 15)
        .to(q('.seal'), { scale: 0.6, autoAlpha: 0, duration: 9 }, 19)
        .to(q('.portal'), { scale: m ? 3.9 : 3.8, x: vw(m ? -12 : -21), y: vh(m ? -23 : 0), duration: 20, ease: 'power3.inOut' }, 18)
        .to(q('.wide'), { autoAlpha: 1, scale: 1, duration: 13, ease: 'power2.out' }, 28)
        .to(q('.portal'), { autoAlpha: 0, duration: 8 }, 32)
        .fromTo(q('.wide .say'), { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 9, ease: 'power3.out' }, 37)
        .to(q('.wide > img'), { scale: 1.12, xPercent: -3, duration: 30, ease: 'none' }, 30)
        .to(q('.beam'), { autoAlpha: 1, xPercent: 30, duration: 24, ease: 'power1.inOut' }, 35)
        .to(q('.wide .say'), { autoAlpha: 0, y: -50, duration: 7 }, 59)
        .to(q('.dusk'), { autoAlpha: 1, duration: 15 }, 61)
        .to(q('.wide'), { yPercent: -30, rotationX: 9, duration: 15, ease: 'power2.inOut' }, 61)
        .fromTo(q('.laid'), { y: vh(74), rotation: 16, scale: 1.3 }, { y: 0, autoAlpha: 1, rotation: -5, scale: 1, duration: 17, ease: 'power3.out' }, 67);
    },
  },
  grove: {
    name: 'The royal grove', start: 20, last: 82,
    marks: [[0, 'The grove', 'An imagined garden for Tanjore.'], [27, 'Trees part', 'The trees bow. The way opens.'], [56, 'Step inside', 'From the grove into a place of warmth.'], [85, 'The table', 'The journey leads back to the food.']],
    end: ['Nature outside.<br><em>Generosity within.</em>', 'A world of leaf, earth and craft. A table to make your own.', 'Plan a gathering'],
    html: () => `<div class="scene grove"><div class="goal">${say('A world', 'of leaf, earth', '<em>and craft.</em>')}<figure>${photo('tanjore-tables')}</figure></div>
<div class="forest"><i class="depth"></i><i class="haze"></i><i class="ray"></i>${tree('rear l')}${tree('rear r')}<span class="seal">${kolam()}</span>
<div class="gate">${photo('tanjore-wordmark')}${say('Enter a world', 'rooted in nature.')}<p>Leaf, earth and hospitality.</p></div>${photo('tanjore-elephant', 'beast elephant')}${photo('tanjore-peacock', 'beast peacock')}${tree('front l')}${tree('front r')}<i class="near"></i><i class="rim"></i></div>
<figure class="meal">${photo('tanjore-story-thali')}</figure></div>`,
    move(t, q, { vw, vh, m, set }) {
      set('.tree.front.l', { rotation: 8, xPercent: 3 }); set('.tree.front.r', { rotation: -8, xPercent: -3 });
      set('.goal', { autoAlpha: 0, scale: 0.62 }); set('.meal', { autoAlpha: 0 }); set('.beast', { autoAlpha: 0, y: 25 }); set('.gate', { scale: 0.88, y: 20 }); set('.seal', { autoAlpha: 0.4, scale: 0.7 });
      t.to(q('.gate'), { scale: 1, y: 0, duration: 16, ease: 'power2.out' }, 0)
        .to(q('.gate'), { y: m ? -36 : -18, duration: 13, ease: 'power2.inOut' }, 16)
        .to(q('.gate p'), { autoAlpha: 0, duration: 8 }, 19)
        .to(q('.seal'), { autoAlpha: 1, scale: 1, duration: 14 }, 0)
        .to(q('.tree.front.l'), { rotation: -24, xPercent: m ? -42 : -41, skewX: -8, duration: 41, ease: 'power2.inOut' }, 5)
        .to(q('.tree.front.r'), { rotation: 24, xPercent: m ? 42 : 41, skewX: 8, duration: 41, ease: 'power2.inOut' }, 8)
        .to(q('.tree.rear.l'), { rotation: -11, xPercent: -22, scale: 1.12, duration: 43, ease: 'power2.inOut' }, 12)
        .to(q('.tree.rear.r'), { rotation: 11, xPercent: 22, scale: 1.12, duration: 43, ease: 'power2.inOut' }, 15)
        .to(q('.ray'), { xPercent: 20, autoAlpha: 0.3, duration: 38, ease: 'none' }, 5)
        .to(q('.beast'), { autoAlpha: 1, y: 0, stagger: 3, duration: 10, ease: 'power2.out' }, 18)
        .to(q('.elephant'), { x: m ? 20 : 65, duration: 23, ease: 'power1.inOut' }, 21)
        .to(q('.peacock'), { x: m ? -10 : -35, duration: 23, ease: 'power1.inOut' }, 24)
        .to(q('.gate'), { scale: 1.8, y: -75, autoAlpha: 0, duration: 15, ease: 'power2.in' }, 34)
        .to(q('.seal'), { scale: 1.8, y: -120, autoAlpha: 0, duration: 15, ease: 'power2.in' }, 34)
        .to(q('.beast'), { autoAlpha: 0, duration: 10 }, 42)
        .to(q('.goal'), { autoAlpha: 1, scale: 1, duration: 21, ease: 'power3.inOut' }, 43)
        .to(q('.forest'), { scale: 1.6, autoAlpha: 0, duration: 16, ease: 'power3.in' }, 46)
        .fromTo(q('.goal .say'), { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 10, ease: 'power3.out' }, 55)
        .to(q('.goal .say'), { y: -50, autoAlpha: 0, duration: 9 }, 71)
        .to(q('.goal figure'), { x: vw(m ? -8 : -44), y: vh(m ? -27 : 0), scale: m ? 0.72 : 1, rotation: -5, duration: 16, ease: 'power3.inOut' }, 69)
        .to(q('.goal figure'), { autoAlpha: 0, duration: 7 }, 80)
        .fromTo(q('.meal'), { x: vw(-30), rotation: -13, scale: 0.8 }, { x: 0, autoAlpha: 1, rotation: -4, scale: 1, duration: 15, ease: 'power3.out' }, 77);
    },
  },
};

export const storyCss = css`
.scene { position: absolute; inset: 0; overflow: hidden; perspective: 1400px; } .scene img { max-width: none; } .scene figure { overflow: hidden; } .scene :is(figure, .portal, .shot, .tile) > img, .wide > img { width: 100%; height: 100%; object-fit: cover; }
.say { font-size: min(7.5cqw, 17.5cqh); letter-spacing: -.035em; line-height: .92; } .scene p { max-width: 30ch; font-size: 14px; line-height: 1.5; }
.wash { position: absolute; inset: 0; background: linear-gradient(90deg, #162118b8, transparent 77%); } .seal { position: absolute; z-index: 2; width: 70px; height: 70px; padding: 15px; border-radius: 50%; background: var(--red); } .seal img { width: 100%; height: 100%; object-fit: contain; }
.open { position: absolute; z-index: 4; left: 7cqw; top: 20%; } .open p { margin-top: 24px; } .open em, .goal em { color: #8f2c20; }
.lf { position: absolute; left: 43%; top: 2%; width: 54cqw; height: 91%; perspective: 1400px; transform-style: preserve-3d; filter: drop-shadow(15px 26px 18px #0f1e202b); will-change: transform; }
.half { position: absolute; top: 0; width: 50%; height: 100%; background-image: linear-gradient(90deg, #193c2490, transparent 48%, #cbd09528), url(${pic('tanjore-leaf-large')}); background-size: 200% 100%; box-shadow: inset 0 0 22px #162b1a66; } .half.l { left: 0; border-radius: 100% 0 0 4%; transform-origin: 100% 50%; } .half.r { right: 0; border-radius: 0 10% 100% 0; transform-origin: 0 50%; background-position: 100% 50%; }
.mid { position: absolute; left: calc(50% - 2px); width: 4px; height: 100%; border-radius: 50%; background: linear-gradient(#b9c875, #7e9652); opacity: .7; } .lf .seal { left: calc(50% - 35px); top: calc(50% - 35px); }
.feast { position: absolute; z-index: 5; inset: -2%; } .served { position: absolute; z-index: 7; left: 7%; top: 22%; color: #fff9ea; } .served .say { font-size: min(9cqw, 21cqh); } .served em, .wide em, .shot em, .intro em { color: inherit; } .served p { margin-top: 22px; }
.bit { position: absolute; z-index: 7; box-shadow: 0 12px 26px #26351c2c; } .bit.dosa { left: 6%; top: 8%; width: 26cqw; height: 36cqh; } .bit.coffee { left: 29%; top: 60%; width: 17cqw; height: 31cqh; }
.intro { position: absolute; inset: 0; overflow: hidden; } .intro .say { position: absolute; z-index: 3; left: 6%; top: 15%; font-size: min(10cqw, 23cqh); } .intro em { color: #e3bf8b; } .fan { position: absolute; left: 59%; top: 22%; width: 28%; height: 57%; perspective: 1000px; } .fan img { position: absolute; width: 100%; height: 100%; object-fit: cover; border: 8px solid #f2eadb; box-shadow: 0 18px 34px #2f140f59; }
.shot { position: absolute; inset: 0; overflow: hidden; color: #fff9e9; transform-origin: 50% 80%; backface-visibility: hidden; } .shot .wash { background: linear-gradient(0deg, #122a1be6, transparent 78%), linear-gradient(90deg, #151f1b70, transparent); } .sign { position: absolute; left: 7%; bottom: 25%; font-size: min(12cqw, 27cqh); letter-spacing: -.035em; line-height: .9; white-space: nowrap; } .sign em { display: block; margin-bottom: 16px; font-size: 19px; letter-spacing: 0; line-height: 1.4; } .shot p { position: absolute; left: 7%; bottom: 14%; max-width: 70ch; }
.resolve { position: absolute; left: 3%; top: 12%; width: 48%; height: 70%; display: flex; gap: 8px; perspective: 1200px; } .tile { position: relative; flex: 1; overflow: hidden; box-shadow: 0 16px 24px #172d2220; } .tile span { position: absolute; inset: auto 0 0; padding: 26px 8px 14px; color: #fff; font-size: 21px; writing-mode: vertical-rl; background: linear-gradient(transparent, #13291beb); }
.door { position: absolute; inset: 0; perspective: 1400px; } .portal { position: absolute; z-index: 4; left: 54%; top: 6%; width: 39%; height: 86%; padding: 18px; border-radius: 48% 48% 6px 6px / 42% 42% 6px 6px; overflow: hidden; box-shadow: 12px 24px 38px #281b132f; will-change: transform; } .portal::after { content: ''; position: absolute; inset: 8px; border: 1px solid #d6a57b; border-radius: inherit; } .portal img { border-radius: inherit; } .door .seal { z-index: 5; left: 46%; bottom: 12%; width: 92px; height: 92px; padding: 20px; }
.wide { position: absolute; inset: 0; overflow: hidden; } .wide .wash { background: linear-gradient(0deg, #1e2216c4, transparent 74%); } .wide .say { position: absolute; left: 7%; bottom: 20%; color: #fff6e5; font-size: min(8cqw, 19cqh); } .beam { position: absolute; z-index: 6; inset: 0; background: linear-gradient(110deg, transparent 30%, #ffdc915e 43%, #ffdd8c0d 65%, transparent 72%); mix-blend-mode: screen; } .dusk { position: absolute; z-index: 7; inset: 0; background: #28251f; } .laid { position: absolute; z-index: 9; left: 5%; top: 12%; width: 45%; height: 70%; border: 10px solid #766c52; box-shadow: 0 25px 35px #0004; }
.grove { background: #142b23; color: #f5e9c9; } .depth { position: absolute; inset: 0; background: radial-gradient(ellipse at 52% 57%, #a6ab796b 0, #43614480 26%, #122a23 72%); } .haze { position: absolute; left: 28%; top: 19%; width: 45%; height: 75%; border-radius: 50%; background: radial-gradient(ellipse, #d3cea97a, #758d6355 45%, transparent 72%); } .ray { position: absolute; left: 10%; top: -45%; width: 80%; height: 130%; background: linear-gradient(110deg, transparent 32%, #d1d29e21 38%, #b8c48b09 48%, transparent 52%); transform: rotate(-9deg); }
.forest { position: absolute; inset: 0; } .tree { position: absolute; left: -29%; top: -13%; width: 80%; height: 128%; transform-origin: 28% 100%; will-change: transform; } .tree img { width: 100%; height: 100%; object-fit: fill; } .tree.r { left: auto; right: -29%; transform-origin: 72% 100%; } .tree.r img { transform: scaleX(-1); } .tree.rear { left: -13%; top: -2%; width: 65%; height: 110%; opacity: .46; } .tree.rear.r { left: auto; right: -13%; } .tree.front { z-index: 6; }
.gate { position: absolute; z-index: 3; left: 24%; right: 24%; top: 21%; text-align: center; } .gate img { width: min(250px, 70%); margin: 0 auto 22px; } .gate .say { font-size: min(5cqw, 13cqh); font-weight: 400; line-height: 1.02; } .gate p { margin: 16px auto 0; color: #e9e2c6; } .grove .seal { z-index: 3; left: calc(50% - 38px); top: 4%; width: 76px; height: 76px; border: 1px solid #c8bb8590; background: none; }
.beast { position: absolute; z-index: 4; left: 15%; bottom: 9%; width: min(24cqw, 48cqh); } .beast.peacock { left: auto; right: 13%; width: min(20cqw, 42cqh); } .near { position: absolute; z-index: 8; inset: 0; background: linear-gradient(0deg, #0b211be6, transparent 18%, transparent 75%, #10241b80); } .rim { position: absolute; z-index: 9; inset: 16px; border: 1px solid #d0c99a60; }
.goal { position: absolute; z-index: 1; inset: 0; color: var(--ink); background: #f5f5f4; } .goal .say { position: absolute; left: 6%; top: 20%; font-size: min(7cqw, 17cqh); } .goal figure { position: absolute; left: 53%; top: 9%; width: 41%; height: 80%; border-radius: 46% 46% 8px 8px / 40% 40% 8px 8px; } .meal { position: absolute; z-index: 10; left: 5%; top: 13%; width: 45%; height: 71%; box-shadow: 0 20px 40px #1e291b2a; }
@container scene (max-width: 749px) {
  .say { font-size: min(12.5cqw, 13.5cqh); } .scene p { font-size: 13px; } .open { left: 7%; top: 7%; } .open p { margin-top: 14px; } .seal { width: 52px; height: 52px; padding: 11px; }
  .lf { left: 30%; top: 40%; width: 78cqw; height: 68%; filter: none; } .lf .seal { left: calc(50% - 26px); top: calc(50% - 26px); } .feast img { object-position: 55% 50%; } .feast .wash { background: linear-gradient(180deg, #162118c7, #16211866 45%, transparent 75%); } .served { top: 14%; } .served .say { font-size: min(15.5cqw, 17cqh); }
  .bit.dosa { left: 3%; top: 3%; width: 47cqw; height: 27cqh; } .bit.coffee { left: 62%; top: 20%; width: 32cqw; height: 23cqh; }
  .intro .say { left: 7%; top: 9%; font-size: min(13.5cqw, 15cqh); } .fan { left: 29%; top: 46%; width: 48%; height: 38%; } .fan img { border-width: 6px; } .sign { left: 6%; bottom: 32%; font-size: min(18cqw, 20cqh); } .sign em { margin-bottom: 10px; font-size: 16px; } .shot p { left: 7%; right: 8%; bottom: 20%; } .resolve { left: 5%; top: 5%; width: 90%; height: 42%; gap: 6px; } .tile span { padding: 20px 6px 10px; font-size: 17px; }
  .door .open { top: 6%; left: 6%; z-index: 5; } .portal { left: 27%; top: 38%; width: 64%; height: 54%; padding: 11px; } .door .seal { left: 14%; bottom: 11%; width: 62px; height: 62px; padding: 14px; } .wide .say { left: 7%; bottom: 24%; font-size: min(14.5cqw, 16cqh); } .laid { left: 5%; top: 5%; width: 85%; height: 42%; border-width: 6px; }
  .tree { left: -68%; top: -9%; width: 128%; height: 122%; } .tree.r { left: auto; right: -68%; } .tree.rear { left: -55%; width: 111%; } .tree.rear.r { left: auto; right: -55%; } .gate { left: 12%; right: 12%; top: 22%; } .gate img { width: 170px; margin-bottom: 16px; } .gate .say { font-size: min(10.5cqw, 11.5cqh); line-height: 1.05; } .grove .seal { top: 6%; left: calc(50% - 27px); width: 54px; height: 54px; }
  .gate { z-index: 7; } .beast { left: 1%; bottom: 11%; width: 42cqw; } .beast.peacock { right: 0; width: 36cqw; } .rim { inset: 9px; } .goal .say { left: 7%; top: 6%; font-size: min(13cqw, 14cqh); } .goal figure { left: 19%; top: 39%; width: 72%; height: 52%; } .meal { left: 7%; top: 5%; width: 85%; height: 42%; }
}`;
