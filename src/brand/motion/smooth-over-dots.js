// One disc turns while the page loads. The view pulls back: it is one of many, and they turn over
// in a wave with the dawn behind them. The top of the D melts into one smooth face, the discs
// below it show their other side, and the rest of the wall goes dark.
import { spring, span, out, inOut, smooth, mix, clamp } from './time.js';
import { Spring } from '../../spring.js';
import { dotName, make } from './names.js';

export const T = { one: 0.8, name: 1.9, end: 3.3 };
const PI = Math.PI, FIRST = [5, 9]; // the disc it starts on
const dice = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
const inside = (x, y) => (x > 4 ? Math.hypot(x - 4, y - 8) < 8 : x > 0 && y > 0 && y < 16);
const ROWS = [6, 6, 5, 4];
// 0 the wall, 1 the smooth top, 2 the working half
const kind = (i, j) => (j >= 4 && j < 8 && i >= 0 && i < ROWS[j - 4] ? 2 : j >= 0 && j < 4 && i >= 0 && inside(i * 2 + 1, j * 2 + 1) ? 1 : 0);

function layout(f, live) {
  let { grid } = live;
  const i0 = Math.floor((-f.x / f.px + 5.7) / 2) - 2, j0 = Math.floor((-f.y / f.px + 8) / 2) - 2;
  const nx = Math.ceil(f.w / f.px / 2) + 5, ny = Math.ceil(f.h / f.px / 2) + 5;
  if (grid && grid.i0 === i0 && grid.j0 === j0 && grid.nx === nx && grid.ny === ny) return grid;
  grid = live.grid = { i0, j0, nx, ny, turn: new Float32Array(nx * ny), cells: [], fresh: true };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = i + i0, b = j + j0, x = a * 2 + 1, y = b * 2 + 1, k = kind(a, b), far = Math.hypot(x - FIRST[0], y - FIRST[1]);
    grid.cells.push({ x, y, k, far, late: far * 0.031 + dice(a, b) * 0.13, spin: k === 2 ? 2.5 : 1.5 + (dice(b, a) > 0.6 ? 1 : 0), first: far < 0.1, live: null, back: 0 });
  }
  return grid;
}

export const scene = {
  end: T.end,
  place: (w, h) => { const px = Math.min(w * 0.56, h * 0.38, 400) / 16; return { px, x: w / 2, y: h * 0.42, wide: Math.min(w * 0.88, px * 30), w, h }; },
  look(t, live, f) {
    const grid = layout(f, live);
    const e = inOut(span(t, T.one - 0.12, T.one + 0.95)), near = f.px * 9.5, px = near * (f.px / near) ** e;
    const sx = mix(f.w / 2, f.x + (FIRST[0] - 5.7) * f.px, e), sy = mix(f.h * 0.42, f.y + (FIRST[1] - 8) * f.px, e);
    const melt = spring(t - 1.62, [0.62, 0.12]);
    return {
      px, x: sx - (FIRST[0] - 5.7) * px, y: sy - (FIRST[1] - 8) * px,
      uniforms: {
        uGrid: [grid.i0, grid.j0, grid.nx, grid.ny],
        uAlone: 1 - smooth(span(t, T.one - 0.1, T.one + 0.2)),
        uSky: span(t, T.one, T.one + 0.34), uGlow: mix(1, 0.3, smooth(span(t, 1.4, 2.15))),
        uMelt: melt, uIn: smooth(span(t, 0, 0.25)), uRest: smooth(span(t, 1.5, 2.3)),
      },
    };
  },
  setup(gl, p) {
    const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(gl.getUniformLocation(p, 'uTurn'), 0);
  },
  upload(gl, t, live, f) {
    const g = layout(f, live);
    g.cells.forEach((c, n) => {
      const rest = c.k === 2 ? PI : 0; let a;
      if (c.first) a = t < T.one ? -3.5 * PI + smooth(span(t, 0, T.one)) * 3 * PI : mix(-0.5 * PI, PI, spring(t - T.one, [0.6, 0.4]));
      else a = rest - c.spin * PI * (1 - spring(t - T.one - 0.12 - c.late, [0.62, 0.42]));
      g.turn[n] = a + (c.live ? c.live.x : 0);
    });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, g.nx, g.ny, 0, gl.RED, gl.FLOAT, g.turn);
  },
  // the finger turns over the discs it passes; a moment later they turn on, back to where they were
  feel(dt, live, f) {
    const { grid } = live; if (!grid) return;
    if (live.ring) { live.ring.was = live.ring.r; live.ring.r += dt * 42; if (live.ring.r > 90) live.ring = null; }
    const hx = (live.x - f.x) / f.px + 5.7, hy = (live.y - f.y) / f.px + 8;
    for (const c of grid.cells) {
      const d = live.on ? Math.hypot(c.x - hx, c.y - hy) : 99;
      if (live.ring) { const r = Math.hypot(c.x - live.ring.x, c.y - live.ring.y); if (r > live.ring.was && r <= live.ring.r) { c.live ??= new Spring('turn'); c.live.kind('turn'); c.live.goal = 2 * PI * (Math.floor(c.live.goal / (2 * PI) + 0.01) + 1); c.back = 0; } }
      if (d < 3.1 && !c.back && c.live?.goal !== 2 * PI) { c.live ??= new Spring('turn'); c.live.kind('turn'); c.live.goal = PI; c.back = 0.75 + d * 0.12 + dice(c.x, c.y) * 0.3; }
      if (c.back) { c.back -= dt; if (c.back <= 0) { c.back = 0; c.live.goal = 2 * PI; } }
      if (c.live && !c.live.still) { c.live.step(dt); if (c.live.still && c.live.x > 6) { c.live.set(0); c.back = 0; } }
    }
  },
  // a tap sends a ring of turning discs across the wall
  tap(stage, x, y) { const f = stage.frame(); stage.live.ring = { x: (x - f.x) / f.px + 5.7, y: (y - f.y) / f.px + 8, r: 0, was: -1 }; },
  frag: `
uniform sampler2D uTurn; uniform vec4 uGrid; uniform float uAlone,uSky,uGlow,uMelt,uIn,uRest;
const vec3 GROUND=vec3(.0510,.0549,.0706),METAL=vec3(.094,.102,.129),FACE=vec3(.933,.941,.965),COOL=vec3(.804,.839,1.);
vec3 ramp(float t){t=clamp(t,0.,.9999)*5.;const vec3 c[6]=vec3[6](vec3(1.,.788,.627),vec3(1.,.671,.596),vec3(.969,.608,.722),vec3(.812,.608,.902),vec3(.639,.651,.984),vec3(.561,.722,1.));int i=int(t);return mix(c[i],c[min(i+1,5)],fract(t));}
int kind(vec2 id){if(id.x<0.)return 0;if(id.y>=4.&&id.y<8.){float r=id.y<6.?6.:id.y<7.?5.:4.;return id.x<r?2:0;}if(id.y>=0.&&id.y<4.){vec2 c=id*2.+1.;return (c.x>4.?length(c-vec2(4.,8.))<8.:true)?1:0;}return 0;}
float oval(vec2 p,vec2 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y),p=(px-uMid)/uPx+vec2(5.7,8.),v=px/uRes;
  float aa=.7/uPx;
  vec2 id=floor(p*.5),q=p-(id*2.+1.);
  int k=kind(id);bool one=id.x==2.&&id.y==4.;
  // the dawn behind the wall
  float rise=mist(v*vec2(1.6,2.2)*uRes.x/uRes.y+vec2(uTime*.05,-uTime*.03));
  float up=clamp(1.-v.y,0.,1.);
  vec3 sky=ramp(up*1.05-.02+(rise-.5)*.35);
  float sun=exp(-pow(length((v-vec2(.5,.78))*vec2(uRes.x/uRes.y,1.)),2.)*3.2);
  sky=mix(sky*.86,vec3(1.,.93,.86),sun*.55);
  vec2 dc=p-vec2(5.7,8.);
  float near=mix(1.,exp(-dot(dc,dc)*.0055),uRest);
  float flood=smoothstep(0.,1.,uSky*2.4-length(px-uMid-vec2(-.7,1.)*uPx)/uRes.y*.9*step(uRest,0.));
  float bright=uGlow*near;
  sky*=mix(vec3(.60,.55,1.05),vec3(1.),smoothstep(.15,.95,bright));
  vec3 col=mix(GROUND,max(GROUND,sky*bright),flood);
  // the disc in this cell
  float phi=texelFetch(uTurn,ivec2(clamp(id-uGrid.xy,vec2(0.),uGrid.zw-1.)),0).r;
  float c=cos(phi),s=sin(phi),R=.88,th=.05;
  vec2 fq=q+vec2(0.,th*s*sign(c));
  float body=oval(q,vec2(R,R*abs(c)+th*abs(s)+.004)),face=oval(fq,vec2(R,max(R*abs(c),.004)));
  bool front=c>0.;
  vec3 dawn=ramp((id.x*2.+1.)/12.*.62+((id.y*2.+1.)-8.)/8.*.5);
  vec3 far=ramp(clamp(1.-(uMid.y+(id.y*2.+1.-8.)*uPx)/uRes.y,0.,1.));
  vec3 n=vec3(0.,-s*sign(c),abs(c)),L=normalize(vec3(-.25,-.62,.74));
  float lit=clamp(dot(n,L),0.,1.),shine=pow(clamp(dot(n,normalize(vec3(-.1,-.34,.93))),0.,1.),46.);
  float brushed=.5+.5*cos(2.*(atan(fq.y/max(abs(c),.05),fq.x)-.95));
  float rim=smoothstep(-.10,-.02,face)*(.4+.6*smoothstep(.6,-.8,fq.x+fq.y));
  vec3 dark=METAL*(.62+.55*lit)+COOL*(.050*brushed*brushed*brushed+.075*rim+.26*shine*(1.-uRest*.75));
  vec3 paper=FACE*(.60+.54*lit)+.16*shine;
  vec3 warm=(k==2||one?dawn:far)*(.66+.44*lit)+.20*shine;
  vec3 fc=front?(k>0?paper:dark):warm;
  vec3 ec=mix(sky,vec3(1.),.35)*mix(.25,1.,max(flood*bright,uAlone));
  vec3 disc=mix(ec,fc,1.-smoothstep(-aa,aa,face));
  if(k==2){float set=uRest*(1.-smoothstep(.9,1.,abs(s)))*step(c,-.98);disc=mix(disc,dawn,set);}
  float show=one?uIn:1.-uAlone;
  float cov=(1.-smoothstep(-aa,aa,body))*show*(k==1?1.-smoothstep(.02,.45,uMelt):1.);
  // at rest the wall steps back: calm behind the menu, the name and the edges
  float calm=mix(1.,mix(.30,1.,exp(-dot(dc,dc)*.0060))*mix(.45,1.,smoothstep(.02,.16,v.y)*smoothstep(.02,.20,1.-v.y)),uRest*(k==0?1.:0.)*step(.92,c));
  disc=mix(GROUND,disc,calm);
  col=mix(col,disc,cov);
  // the smooth half: its discs swell into each other and stop at the curve of the D
  float D=letterD(p),top=max(D,p.y-7.88);
  if(uMelt>0.&&p.y<9.5){
    float m=1e3;
    for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=id+vec2(i,j);if(kind(o)==1){float w=clamp(uMelt*1.5-.035*length(o*2.+1.-vec2(5.,7.)),0.,1.3);float d=length(p-(o*2.+1.))-(.88+w*1.9);float h=clamp(.5+.5*(m-d)/.5,0.,1.);m=mix(m,d,h)-.5*h*(1.-h);}}
    float a=(1.-smoothstep(-aa,aa,max(m,top)))*smoothstep(0.,.08,uMelt);
    vec3 sm=mix(FACE,COOL,.22*smoothstep(4.,-2.,p.y));
    col=mix(col,sm,a);
  }
  frag=vec4(finish(col,px),1.);
}`,
};

export function name(svg, stage) {
  const g = make(svg, 'g', { fill: '#eef0f6' }), tell = dotName(g);
  return (t) => {
    const f = stage.frame(), k = f.wide / tell.width;
    g.setAttribute('transform', `translate(${(f.x - f.wide / 2).toFixed(2)} ${(f.y + 8 * f.px + 3.4 * f.px + 100 * k).toFixed(2)}) scale(${k.toFixed(5)})`);
    tell(t - T.name);
  };
}
