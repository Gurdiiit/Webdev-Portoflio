// A drop of dawn light falls on the horizon, which gives like a string and throws it back up.
// When it lands again it splits down the middle: the left half becomes the pill, the right half
// already has the curve of the bowl. A last small drop falls through and becomes the name.
import { spring, wobble, span, out, inOut, smooth, mix, clamp } from './time.js';
import { Spring } from '../../spring.js';
import { softName, make } from './names.js';

const A = 0.44, HOLD = 0.13, B = 1.06; // first landing, how long it stays down, second landing
export const T = { land: B, name: B + 0.42, end: B + 0.42 + 1.4 };

export const scene = {
  end: T.end,
  place: (w, h) => { const px = Math.min(w * 0.56, h * 0.38, 400) / 16; return { px, x: w / 2, y: h * 0.42, wide: Math.min(w * 0.84, px * 27), w, h }; },
  look(t, live, f) {
    const high = (f.y + 14 * f.px) / f.px + 8; // from above the top edge
    let lift = 0, s = 0, dip = 0, ring = 0;
    if (t < A) { const u = t / A; lift = high * (1 - u * u); s = 0.24 * u; } else if (t < A + HOLD) { const u = (t - A) / HOLD, k = Math.sin(Math.PI * u); s = mix(0.24, 0.17, u) * (1 - k) - 0.31 * k; dip = 2.1 * k; } else if (t < B) { const u = (t - A - HOLD) / (B - A - HOLD); lift = 4 * 5.4 * u * (1 - u); s = 0.17 * (1 - 2 * u) * (1 - 2 * u); }
    const b = t - B, split = smooth(span(b, 0.0, 0.2)), neck = 8 * (1 - span(b, 0.13, 0.36)) ** 1.25, hit = b > 0 ? wobble(b, 0.46, 0.62) : 0;
    if (b >= 0) { s = 0.17 * Math.exp(-b * 26) - 0.30 * hit; dip = 1.7 * hit; }
    ring = (t > A + HOLD ? 0.75 * wobble(t - A - HOLD, 0.15, 0.93) * Math.exp(-(t - A - HOLD) * 2) : 0) + (b > 0.1 ? 0.45 * wobble(b - 0.1, 0.16, 0.93) : 0);
    const sy = 1 + s, sx = 1 / sy, x = mix(5.7, 4, split);
    const tall = wobble(b - 0.2, 0.44, 0.66), wide = wobble(b - 0.24, 0.52, 0.66), part = wobble(b - 0.25, 0.4, 0.62);
    const p = live.pull || [0, 0, 0, 0];
    return {
      uniforms: {
        uDrop: [x, 16 + dip - lift - 8 * sy, sx, sy],
        uPill: [-1.5 * part + p[0], dip, (1 / (1 + s + 0.3 * tall)) * (1 + p[2]), (1 + s + 0.3 * tall) / (1 + p[2])],
        uBowl: [1.0 * part + p[1], dip, (1 / (1 + s + 0.2 * wide)) * (1 + p[3]), (1 + s + 0.2 * wide) / (1 + p[3])],
        uSplit: split, uNeck: neck, uLift: lift, uString: [x, dip + split * neck * 0.2, ring, inOut(span(t, 0, 0.4))],
      },
    };
  },
  // a finger pushes the two shapes about; let go and they swing back
  feel(dt, live, f) {
    const s = (live.springs ??= [0, 1, 2, 3].map(() => new Spring('land')));
    const x = (live.x - f.x) / f.px + 5.7, y = (live.y - f.y) / f.px + 8, on = live.on && y > -4 && y < 20 && x > -8 && x < 20;
    const near = (d, r) => Math.exp(-((d / r) ** 2)), a = on ? near(x - 1.5, 4.5) : 0, b = on ? near(x - 8.6, 6) : 0, hold = live.down ? 1.6 : 1;
    s[0].goal = a * hold * clamp((1.5 - x) * 0.7, -1.5, 1.5) - b * 0.25 * hold; s[1].goal = b * hold * clamp((8.6 - x) * 0.3, -1.2, 1.2) + a * 0.2 * hold;
    s[2].goal = -0.09 * a * hold; s[3].goal = -0.07 * b * hold;
    live.pull = s.map((k) => { k.kind(on ? 'travel' : 'land'); if (!on) k.c *= 0.62; return k.step(dt); });
  },
  // a tap runs it backwards until it is one drop again, and lets go
  tap: (stage) => stage.rewind(T.land - 0.27, 0.42),
  frag: `
uniform vec4 uDrop,uPill,uBowl,uString; uniform float uSplit,uNeck,uLift;
const vec3 GROUND=vec3(.0784,.0863,.1137);
vec3 ramp(float t){t=clamp(t,0.,.9999)*4.;const vec3 c[5]=vec3[5](vec3(.62,.735,1.),vec3(.80,.755,1.),vec3(1.,.765,.835),vec3(1.,.80,.755),vec3(1.,.88,.73));int i=int(t);float f=fract(t);return mix(c[i],c[min(i+1,4)],f);}
float ball(vec2 p){vec2 q=(p-uDrop.xy)/uDrop.zw;return (length(q)-8.)*min(uDrop.z,uDrop.w);}
vec2 bend(vec2 p,vec4 k,float x){return vec2((p.x-x-k.x)/k.z+x,(p.y-16.-k.y)/k.w+16.);}
float pill(vec2 p){p=bend(p,uPill,1.5);return (length(p-vec2(1.5,clamp(p.y,1.5,14.5)))-1.5)*min(uPill.z,uPill.w);}
float bowl(vec2 p){p=bend(p,uBowl,8.);p=vec2(4.-p.x,abs(p.y-8.));const float d=14.5,ra=6.8,rb=17.2;const float a=(ra*ra-rb*rb+d*d)/(2.*d);float b=sqrt(ra*ra-a*a);
  float k=(d*(p.x*b-p.y*a)>d*d*max(b-p.y,0.))?length(p-vec2(a,b)):max(length(p)-ra,rb-length(p-vec2(d,0.)));return (k-1.2)*min(uBowl.z,uBowl.w);}
float smax(float a,float b,float k){float h=clamp(.5+.5*(a-b)/k,0.,1.);return mix(b,a,h)+k*h*(1.-h);}
float smin(float a,float b,float k){return -smax(-a,-b,k);}
float bowlSoft(vec2 p){p=bend(p,uBowl,8.);return smax(length(p-vec2(4.,8.))-8.,16.-length(p-vec2(-10.5,8.)),2.4)*min(uBowl.z,uBowl.w);}
float shape(vec2 p){float a=ball(p);if(uSplit<=0.)return a;return mix(a,smin(pill(p),bowl(p),max(uNeck,.001)),uSplit);}
float inner(vec2 p){float a=ball(p);if(uSplit<=0.)return a;return mix(a,smin(pill(p),bowlSoft(p)-.3,max(uNeck,.001)),uSplit);}
float thick(vec2 p){float g=.5*(uPill.x+uBowl.x),w=.5+.25*uNeck;return mix(6.4,mix(1.62,3.1,smoothstep(3.7-w,3.7+w,p.x-g)),uSplit);}
float height(vec2 p){float R=thick(p),u=1.-clamp(-inner(p)/R,0.,1.);return R*sqrt(max(1.-u*u,0.));}
float stringY(float x){float d=x-uString.x;return 16.+uString.y*exp(-d*d/46.)+uString.z*cos(d*.62)*exp(-abs(d)*.085);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y),p=(px-uMid)/uPx+vec2(5.7,8.),v=px/uRes;
  float aa=.7/uPx,t=uTime;
  vec2 c=vec2(mix(uDrop.x,5.7,uSplit),mix(uDrop.y,8.,uSplit));
  // ground, with the light of the drop in the air around it
  float air=mist(p*.09+vec2(t*.04,-t*.02));
  vec3 col=GROUND*(1.04-.30*v.y+.10*air);
  float r=length((p-c)*vec2(1.,.92));
  col+=ramp(.5+(p.x-c.x)*.018+(p.y-c.y)*.022)*(.115*exp(-r*r*.0052)+.05*exp(-r*.10))*(.75+.5*air);
  // the horizon it lands on
  float sy=stringY(p.x),slope=(stringY(p.x+.05)-sy)/.05,ld=abs(p.y-sy)/sqrt(1.+slope*slope);
  float half_=uRes.x/uPx*.5,run=smoothstep(uString.w*half_*1.25,uString.w*half_*1.25-5.,abs(p.x-5.7));
  float close=exp(-pow((p.x-c.x)/9.,2.))*exp(-uLift*.09);
  vec3 lc=mix(vec3(.80,.84,1.),ramp(.5+(p.x-c.x)*.045),.35+.65*close);
  col+=lc*run*(1.-smoothstep(.028,.028+2.2*aa,ld))*(.34+.66*close);
  col+=lc*run*(.13*exp(-ld*2.2)+.055*exp(-ld*.5))*(.25+1.6*close);
  // what the drop throws on the ground below the line
  float under=max(p.y-sy,0.);
  col+=ramp(.62+(p.x-c.x)*.04)*step(sy,p.y)*exp(-under*.42)*exp(-pow((p.x-c.x)/(7.+under*.6),2.))*.20*exp(-uLift*.12);
  // the drop itself
  float d=shape(p),cov=1.-smoothstep(-aa,aa,d);
  if(cov>0.){
    const float e=.06;float h=height(p);
    vec2 g=vec2(height(p+vec2(e,0.))-height(p-vec2(e,0.)),height(p+vec2(0.,e))-height(p-vec2(0.,e)))/(2.*e);
    vec3 n=normalize(vec3(-g*.92,1.));
    float axis=dot(p-c,vec2(.50,.62))/16.+.5;
    float flow=.05*sin(t*.7+p.y*.25)+.06*(mist(p*.16+t*.10)-.5);
    vec3 base=ramp(axis+n.x*.07+n.y*.10+flow);
    float lit=dot(n,normalize(vec3(-.42,-.70,.58)));
    vec3 deep=base*mix(vec3(1.),base,.7)*vec3(.80,.78,.90);
    vec3 cc=mix(deep,base,smoothstep(-.45,.75,lit));
    cc+=base*.07*smoothstep(.2,1.,lit);
    // light that has come through it, gathered on the far side
    float thru=clamp(dot(n,normalize(vec3(.40,.66,.50))),0.,1.);
    cc+=ramp(axis+.22)*pow(thru,3.)*.24;
    // the edge turned to the sky, and the window it reflects
    float edge=pow(1.-n.z,2.6);
    cc+=vec3(.93,.95,1.)*edge*smoothstep(-.25,.7,lit)*mix(.55,.36,uSplit);
    float win=dot(n,normalize(vec3(-.36,-.60,.715)));
    cc+=vec3(1.)*(.62*smoothstep(.962,.988,win)+.16*smoothstep(.80,.99,win));
    float win2=dot(n,normalize(vec3(.46,.62,.63)));cc+=vec3(1.,.95,.9)*.16*smoothstep(.965,.99,win2);
    cc=mix(cc,1.-exp(-cc*1.55),smoothstep(.75,1.25,max(cc.r,max(cc.g,cc.b)))*.6);
    col=mix(col,min(cc,vec3(1.)),cov);
  }
  frag=vec4(finish(col,px),1.);
}`,
};

export function name(svg, stage) {
  const g = make(svg, 'g', { fill: '#eef0f6' }), tell = softName(g);
  return (t) => {
    const f = stage.frame(), k = f.wide / tell.width, y = f.y + 8 * f.px + 3.6 * f.px + 100 * k;
    g.setAttribute('transform', `translate(${(f.x - f.wide / 2).toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(5)})`);
    tell(t - T.name, [(f.wide / 2 - 4.2 * f.px) / k, -100 - (3.6 * f.px) / k]);
  };
}
