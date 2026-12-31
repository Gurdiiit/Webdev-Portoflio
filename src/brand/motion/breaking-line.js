// A line of light draws level across the dark. At the end it breaks upward, the two halves of the
// D rise on either side of it, and the light crosses their faces.
import { spring, wobble, span, out, inOut, smooth, mix, clamp } from './time.js';
import { Spring } from '../../spring.js';
import { lineName, make } from './names.js';

export const T = { line: 0.95, name: 1.55, end: 3.1 };

export const scene = {
  end: T.end,
  place: (w, h) => { const px = Math.min(w * 0.56, h * 0.38, 400) / 16, wide = Math.min(w * 0.8, px * 26); return { px, x: w / 2, y: h * 0.42, wide };  },
  look(t, live, f) {
    const b = t - T.line, go = b > 0;
    const swing = go ? spring(b, [0.5, 0.44]) : 0, hand = live.turn || 0;
    const open = go ? spring(b - 0.05, [0.6, 0.34]) : 0;
    const flash = go ? Math.exp(-b * 4.2) : 0;
    const kick = wobble(b, 0.34, 0.72) * 0.22;
    return {
      y: f.y - kick * f.px,
      uniforms: {
        uReach: mix(-40, 40, inOut(span(t, 0.05, T.line))),
        uSlope: [0.75 * swing + hand - (live.wide || 0) * 0.12, 0.92 * swing + hand + (live.wide || 0) * 0.16],
        uGap: open * (1 + (live.wide || 0) * 0.5),
        uFlash: flash + (live.wide || 0) * 0.16,
        uLit: out(span(b, 0.03, 1.15), 2) * 19,
        uBeam: smooth(span(b, 0, 0.5)),
        uRim: smooth(span(t, 0.1, 0.8)),
      },
    };
  },
  // the light follows the finger, and swings back when it leaves
  feel(dt, live, f) {
    const s = (live.spring ??= new Spring('land')), x = (live.x - f.x) / f.px + 5.7 - 4, y = 10.5 - ((live.y - f.y) / f.px + 8);
    const on = live.on && x > 1.5 && live.now > T.line + 0.5; s.kind(on ? 'travel' : 'land'); if (!on) s.c *= 0.55;
    live.turn = s.step(dt, on ? clamp(y / x, 0.12, 1.75) - 0.835 : 0);
    const w = (live.press ??= new Spring('land')); live.wide = w.step(dt, live.down && on ? 1 : 0);
  },
  tap: (stage) => stage.rewind(T.line, 0.5),
  frag: `
uniform float uReach,uGap,uFlash,uLit,uBeam,uRim; uniform vec2 uSlope;
const vec3 GROUND=vec3(.0431,.0510,.0706),HAZE=vec3(.490,.525,.788),DEEP=vec3(1.,.443,.302),DAWN=vec3(1.,.694,.478),PALE=vec3(1.,.914,.820),FACE=vec3(.933,.941,.965),COOL=vec3(.804,.839,1.);
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y),p=(px-uMid)/uPx+vec2(5.7,8.);
  float aa=.6/uPx,x=p.x-4.;
  float yt=10.5-.5*uGap,yb=10.5+.5*uGap,lo=uSlope.x,hi=uSlope.y;
  float a=p.y-yt,b=(p.y-yt+hi*x)/sqrt(1.+hi*hi),c=yb-p.y,d=(yb-lo*x-p.y)/sqrt(1.+lo*lo);
  float up=max(a,b),dn=min(c,d);              // below 0 inside the upper and the lower block
  float wall=min(up,dn),D=letterD(p);         // above 0 inside the street
  float inD=1.-smoothstep(-aa,aa,D),face=1.-smoothstep(-aa,aa,max(D,wall));
  // along the street and across it
  float mid=.5*(lo+hi);vec2 dir=normalize(vec2(1.,-mid));vec2 q=p-vec2(4.,10.5);
  float bend=step(0.,x);float s=mix(q.x,dot(q,dir),bend),l=mix(q.y,q.x*dir.y*-1.+q.y*dir.x,bend);
  float reach=smoothstep(uReach+.5,uReach-1.5,s);
  // ground: a little moonlight from above, a little mist
  float m=mist(p*.16+vec2(uTime*.035,0.));
  vec3 col=GROUND*(1.+.5*m)+HAZE*.030*smoothstep(26.,-14.,p.y)*(.5+m);
  // the light outside the D: a thin horizon on the left, and on the right the dawn that got out
  float far=max(D,0.);
  float w=.07+.17*far;
  float beamR=smoothstep(-w,w,b)*smoothstep(-w,w,d)*step(0.,x);
  float beamL=smoothstep(-w*.7,w*.7,a)*smoothstep(-w*.7,w*.7,c)*step(x,0.);
  float thin=exp(-abs(l)/.045)+.30*exp(-abs(l)/.35)+.07*exp(-abs(l)/1.6);
  vec3 lineCol=mix(DEEP,PALE,exp(-abs(l)/.10));
  float early=1.-uBeam;
  col+=lineCol*thin*reach*(early+uBeam*step(x,0.)*exp(q.x*.05)*.8);
  vec2 door=vec2(4.,10.5)+dir*8.6,r=p-door;float rl=length(r)+.001,ang=atan(dot(r,vec2(-dir.y,dir.x)),dot(r,dir));
  float air=.72+.62*mist(p*.42-dir*uTime*.42)*smoothstep(0.,5.,far);
  float fan=exp(-ang*ang/.10)*smoothstep(-.2,.8,far),wide=exp(-ang*ang/.62)*smoothstep(-.4,1.6,far);
  vec3 sky=mix(mix(vec3(1.,.86,.70),DAWN,smoothstep(0.,5.,rl)),mix(DEEP,HAZE,smoothstep(11.,26.,rl)),smoothstep(4.,17.,rl));
  float strong=uBeam*(1.+2.2*uFlash);
  vec3 dawn=sky*beamR*strong*air*(.50*exp(-far*.055)+.80*exp(-far*.40));
  dawn+=sky*fan*strong*air*.17*exp(-rl*.050);
  dawn+=mix(DAWN,HAZE,smoothstep(2.,20.,rl))*wide*strong*.085*exp(-rl*.040);
  // bright light keeps its colour instead of burning out to white
  float top=max(dawn.r,max(dawn.g,dawn.b));dawn*=top>.55?(.55+.42*(1.-exp((.55-top)/.42)))/top:1.;
  col+=dawn;
  col+=DEEP*beamL*uBeam*.35*exp(-far*.5)*(1.-bend);
  // the blocks: dark with a moonlit edge, then the light crosses them
  float ds=-wall,front=1.-smoothstep(uLit-3.2,uLit,ds);
  float edge=exp(-abs(D)/.10)*uRim*(1.-uBeam);
  vec2 n=normalize(p-vec2(4.,8.));
  vec3 dark=GROUND*1.5+HAZE*.06;
  vec3 white=mix(FACE,COOL,.22*smoothstep(4.,-2.,p.y)+.10*smoothstep(9.,0.,p.x)*0.)+DAWN*.10*exp(-ds*1.4);
  float band=front*(1.-smoothstep(uLit-7.,uLit-1.5,ds)*0.-smoothstep(3.5,8.,uLit-ds));
  vec3 fc=mix(dark,white,front)+DAWN*max(band,0.)*.0;
  fc=mix(fc,DAWN,clamp(front*(1.-smoothstep(0.,4.5,uLit-ds)),0.,1.)*.85);
  fc+=DAWN*uFlash*.5*exp(-ds*.7);
  col=mix(col,fc,face*smoothstep(0.,.12,uBeam+uGap));
  col+=HAZE*edge*.55*(.35+.65*clamp(dot(n,normalize(vec2(-.6,-.8))),0.,1.));
  // the street
  float street=inD*smoothstep(-aa,aa,wall);
  float half_=.5*uGap*(1.+max(0.,x)*(hi-lo)*.9);
  float core=clamp(wall/max(half_,.02),0.,1.);
  vec3 st=mix(mix(DEEP,DAWN,smoothstep(-3.,9.,s)),PALE,.25*core+.55*smoothstep(4.,11.,s));
  st=mix(st,vec3(1.,.965,.92),clamp(uFlash*1.1,0.,.92));
  col=mix(col,st,street*smoothstep(0.,.1,uGap));
  // traffic: small lights running along it and out into the dawn
  float cars=0.;
  for(int i=0;i<6;i++){float k=float(i),z=fract(uTime*(.10+.028*hash(vec2(k,3.)))+hash(vec2(k,9.)));float e=mix(-22.,30.,z)-s;cars+=exp(-l*l/.012)*(smoothstep(-.12,0.,e)*exp(-max(e,0.)*1.5))*(.6+.4*hash(vec2(k,5.)));}
  col+=mix(vec3(1.),PALE,.5)*cars*uBeam*mix(1.,.0,smoothstep(0.,12.,far*bend))*mix(.9,.6,inD);
  frag=vec4(finish(col,px),1.);
}`,
};

// the name under the mark, in step with the light
export function name(svg, stage) {
  const g = make(svg, 'g', { fill: '#eef0f6' }), tell = lineName(g);
  return (t) => {
    const f = stage.frame(), k = f.wide / tell.width;
    g.setAttribute('transform', `translate(${(f.x - f.wide / 2).toFixed(2)} ${(f.y + 8 * f.px + 3.1 * f.px + 100 * k).toFixed(2)}) scale(${k.toFixed(5)})`);
    tell(t - T.name);
  };
}
