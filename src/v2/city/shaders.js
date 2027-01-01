// The city, as the graphics card sees it. One unit is 100 px of a project's page, so a page of
// 640 x 400 is a block of 6.4 x 4. x runs east, y up, z south: north is up the avenue, where
// the sun comes from, and seen from straight above each page reads the right way up.

// ---- the sky: one function for the background, the haze, the wet street and every reflection
export const SKY = `
vec3 disc(float up, float gold){ return mix(mix(vec3(3.2,1.0,.36), vec3(3.2,1.15,.34), gold), vec3(4.2,3.1,1.7), smoothstep(-.036, .030, up)); }
uniform vec3 uSun; uniform vec4 uAir; // dawn 0 to 1, day 0 to 1, haze, time
uniform float uGold;                  // the first hour of the day: low sun, long shadows
vec3 air(vec3 d){
  float h = abs(d.y), dawn = uAir.x, day = uAir.y;
  vec2 a = normalize(d.xz + 1e-5), s = normalize(uSun.xz + 1e-5);
  float az = max(0., dot(a, s)), n2 = az*az, near = n2*n2*n2;
  vec3 c = mix(vec3(.0085,.0102,.0170), vec3(.0020,.0028,.0056), smoothstep(0., .42, h));
  c += mix(vec3(.016,.030,.098), vec3(.026,.035,.090), dawn)*exp(-h*mix(4.2, 6.2, dawn))*(.34 + .66*n2); // blue before the light
  c += vec3(.125,.062,.140)*exp(-h*mix(13., 9., dawn))*(.08 + .92*near)*(.34 + 1.01*dawn);    // rose above the roofs
  c += vec3(.95,.300,.165)*exp(-h*mix(17., 9., dawn))*mix(near*near, near, dawn)*(.42 + .95*dawn);  // the band of light
  c += (vec3(.62,.215,.200)*exp(-h*5.4)*(.25 + .75*n2)*.50 + vec3(.030,.036,.105)*exp(-h*.9))*dawn*dawn; // and the whole sky answers it: coral low down, indigo above
  c += vec3(1.5,.74,.36)*exp(-h*46.)*pow(az, 40.)*(.75 + .9*dawn);             // where it will come up
  float r = max(0., dot(normalize(vec3(d.x,h,d.z)), uSun));
  if (uGold > 0.) { // gold at the roofs, then peach, rose and a clear blue
    float w = .5 + .5*dot(a, s), w2 = w*w;
    vec3 g = mix(vec3(.052,.088,.225), mix(vec3(.120,.140,.310), vec3(.300,.205,.330), w2), exp(-h*2.6));
    g = mix(g, mix(vec3(.300,.215,.330), vec3(1.10,.430,.300), w2), exp(-h*7.));
    g = mix(g, mix(vec3(.520,.330,.340), vec3(2.10,1.02,.440), w2*w), exp(-h*19.));
    c = mix(c, g, uGold);
  }
  c += vec3(1.,.62,.36)*(pow(r, 9.)*.16*dawn + pow(r, 60.)*.30 + pow(r, 420.)*.8)*dawn;
  vec3 light = mix(vec3(.60,.63,.74), vec3(.20,.27,.46), smoothstep(0., .8, h));
  return mix(c, light, day);
}
vec3 sky(vec3 d){ float r = max(0., dot(normalize(vec3(d.x, abs(d.y), d.z)), uSun)); return mix(air(d), disc(d.y - uSun.y, uGold), smoothstep(.99890,.99915,r)*uAir.x*(1. - uAir.y)); }
vec3 mist(vec3 d){
  float dawn = uAir.x; vec2 a = normalize(d.xz + 1e-5), s = normalize(uSun.xz + 1e-5);
  float az = max(0., dot(a, s)), n2 = az*az;
  vec3 c = mix(vec3(.0050,.0078,.0170), vec3(.0085,.0102,.0170), dawn) + mix(vec3(.007,.014,.050), vec3(.016,.021,.060), dawn)*(.30 + .70*n2) + vec3(.090,.040,.096)*(.03 + .97*n2*n2*n2)*(.13 + 1.06*dawn);
  c += vec3(.62,.215,.120)*n2*n2*n2*n2*az*mix(pow(az, 14.)*.20, .82, dawn*dawn*.9 + .1);
  float w = .5 + .5*dot(a, s);
  c = mix(c, mix(vec3(.235,.190,.290), vec3(1.30,.610,.340), w*w*w), uGold);
  return mix(c, vec3(.34,.33,.40), uAir.y);
}
vec3 film(vec3 c){ c = 1. - exp(-c*1.5); return pow(c, vec3(1./2.2)); }
float grain(vec2 p){ return (fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))) - .5)/255.; }
`;

// ---- where every block stands. The colour pass and the shadow pass share it.
const PLACE = `
layout(location=0) in vec4 aRing;  // which corner, and which way it points
layout(location=1) in vec3 aProf;  // how far in, whether at the top, how far down from it
layout(location=2) in vec4 i0;     // centre on its page, half width, half depth
layout(location=3) in vec4 i1;     // corner, foot, height, a number of its own
layout(location=4) in vec4 i2;     // its place in the picture
layout(location=5) in vec4 i3;     // page (6 is the plain city), kind (0 page, 1 block), its turn, its sign
uniform mat4 uVP;
uniform vec4 uPage[7];             // x, z, size, how far the page has loaded
uniform vec4 uRise;                // the city coming up, how tall (1 to flat), plain city there, mirror
uniform vec4 uKey[8];              // blocks with a job: place on their page, how far pressed, how lit
uniform highp sampler2D uField;    // push and light, one cell each
uniform vec4 uGrid;                // first cell x, z, cells per unit, cells
uniform float uNorth;              // the far end of the city
uniform float uSettle;             // a block's height once its page has loaded
uniform float uDuck[7];            // how far a page's blocks stand up, 1 as they are
float land(float t){ return t <= 0. ? 0. : 1. - exp(-t*5.2)*(cos(t*8.6) + .6*sin(t*8.6)); }
vec4 field(vec2 c){
  vec2 q = clamp((c - uGrid.xy)*uGrid.z, vec2(0.), vec2(uGrid.w - 2.)); ivec2 k = ivec2(q); vec2 f = q - vec2(k);
  vec4 a = texelFetch(uField, k, 0), b = texelFetch(uField, k + ivec2(1,0), 0), c2 = texelFetch(uField, k + ivec2(0,1), 0), d = texelFetch(uField, k + ivec2(1,1), 0);
  return mix(mix(a, b, f.x), mix(c2, d, f.x), f.y);
}
void place(out vec3 p, out vec3 n, out vec2 spot, out vec2 size, out float top, out float lit){
  int k = int(i3.x + .5); vec4 pg = uPage[k]; bool plain = k == 6, page = i3.y < .5;
  vec2 c = i0.xy*pg.z + pg.xy; size = i0.zw*pg.z;
  float flat_ = uRise.y, near = clamp((c.y - uNorth)/60., 0., 1.);
  float up = land(uRise.x*2.6 - (1. - near)*0. - near*1.05 - i1.w*.22);
  vec4 f = field(c);
  float turn = pg.w*1.35 - i3.z, on = smoothstep(0., .16, turn);
  float hop = turn > 0. && turn < .5 ? sin(min(turn/.5, 1.)*3.14159)*(1. - turn*1.4)*.42 : 0.;
  float down = mix(1., uSettle, land(max(0., turn)*2.4))*uDuck[k], h = i1.z*down*(1. + hop);
  float key = 0., keyLit = 0.;
  if (i3.w > .5) { vec4 q = uKey[int(i3.w - .5)]; key = q.z; keyLit = q.w; }
  h = max(h + key, h*.18) + (page ? 0. : max(f.x, -h*.72));
  h *= up*flat_;
  float foot = i1.y > .061 ? .06 + (i1.y - .06)*down*up*flat_ : i1.y;
  if (page) { h = i1.z; foot = i1.y; }
  if (plain) { h *= uRise.z; foot -= (1. - uRise.z)*.3; }
  float r = min(i1.x*pg.z, min(size.x, size.y)), bev = min(.045, min(r*.7, h*.4)), in_ = aProf.x*bev;
  vec2 q = aRing.xy*(size - r) + aRing.zw*(r - in_);
  p = vec3(c.x + q.x, foot + h*aProf.y + aProf.z*bev, c.y + q.y);
  n = normalize(vec3(aRing.z*(1. - aProf.x), aProf.y < .5 ? 0. : aProf.x > .9 ? 1.6 : aProf.x > .1 ? .75 : 0., aRing.w*(1. - aProf.x)));
  spot = q; top = foot + h; lit = clamp(max(f.y, max(on, keyLit)), 0., 1.4);
}`;

export const BLOCK_VS = `${PLACE}
uniform mat4 uLight;
out vec3 vP; out vec3 vN; out vec2 vSpot; out vec4 vL;
flat out vec4 vI; flat out vec4 vUV; flat out vec4 vS; // page, kind, own number, foot | picture | half size, top, lit
void main(){
  vec3 p, n; vec2 spot, size; float top, lit; place(p, n, spot, size, top, lit);
  vP = p; vN = n; vSpot = spot; vI = vec4(i3.x, i3.y, i1.w, i1.y); vUV = i2; vS = vec4(size, top, lit);
  vL = uLight*vec4(p + n*.02, 1.);
  p.y *= uRise.w; gl_Position = uVP*vec4(p, 1.);
}`;

export const BLOCK_FS = `
uniform sampler2DArray uPics; uniform sampler2DShadow uShade; uniform sampler2D uClean; uniform float uGone; // the store's photo once its bottle stands beside it
uniform vec3 uEye; uniform float uFar; uniform vec4 uBall; uniform vec4 uLook; // light on the pages at night, windows, exact picture, shadows on
uniform vec4 uBeam; // where the sunlight falls from (the sun itself may hang lower in the sky), and how strong
in vec3 vP; in vec3 vN; in vec2 vSpot; in vec4 vL;
flat in vec4 vI; flat in vec4 vUV; flat in vec4 vS;
out vec4 o;
${SKY}
vec3 lin(vec3 c){ return c*c*(c*.3 + .7); }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
void main(){
  vec3 N = normalize(vN), V = uEye - vP; float far = length(V); V /= far;
  float dawn = uAir.x, day = uAir.y, top = smoothstep(.80, .97, N.y), lit = vS.w, id = vI.x;
  bool own = id < 5.5, page = vI.y < .5;
  vec2 uv = vUV.xy + (vSpot/vS.xy*.5 + .5)*vUV.zw;
  // paint: dark satin at night, its own colours by day or when something lights it
  vec3 base = mix(vec3(.030,.034,.047), vec3(.085,.092,.118), day)*(.75 + .6*vI.z), glow = vec3(0.);
  base = mix(base, vec3(.150,.132,.136)*(.70 + .6*vI.z), uGold);
  if (page) base = vec3(.020,.023,.032);
  vec3 pic = vec3(0.), body = vec3(0.);
  if (own) {
    pic = texture(uPics, vec3(uv, id)).rgb;
    if (uGone > 0. && id < .5) { vec2 q = (uv*vec2(640.,400.) - vec2(62.,80.))/vec2(196.,240.); vec3 c = texture(uClean, q).rgb; if (!page && all(greaterThan(q, vec2(.0))) && all(lessThan(q, vec2(1.)))) pic = mix(pic, c, uGone); }
    // what it is painted with: read near its two ends, where a button has no words
    float least = log2(max(4., min(vUV.z*1600., vUV.w*1000.))), soft = clamp(least - 2.4, 0., 6.);
    body = lin(vI.y > 1.5 ? textureLod(uPics, vec3(vUV.xy + vUV.zw*.5, id), 2.).rgb : (textureLod(uPics, vec3(vUV.xy + vUV.zw*vec2(.07,.62), id), soft).rgb + textureLod(uPics, vec3(vUV.xy + vUV.zw*vec2(.93,.62), id), soft).rgb)*.5);
    float show = clamp(lit + day, 0., 1.);
    vec3 c = lin(pic);
    base = mix(base, mix(body*.62 + .015, c, top), max(day, show*.8));
    glow = c*top*(lit*mix(.95, .34, uGold) + (page ? .034 : .035)*uLook.x)*(1. - day);
    // the front of a block wears its own picture near the top, like a sign over a door
    float down = vS.z - vP.y, sh = clamp(vS.y*2., .10, .62);
    if (!page && vI.y < 1.5 && N.z > .7 && down < sh) {
      vec3 s = texture(uPics, vec3(vUV.x + (vSpot.x/vS.x*.5 + .5)*vUV.z, vUV.y + down/(vS.y*2.)*vUV.w, id)).rgb;
      float l = dot(s, vec3(.3,.6,.1)), tint = smoothstep(.10,.34, max(s.r, max(s.g, s.b)) - min(s.r, min(s.g, s.b)));
      float edge = smoothstep(0., .012, down)*smoothstep(sh, sh - .012, down);
      bool cut_ = vI.y > 1.1;                                                                            // a photo, or a shape cut out of a white page: the white round it is not its own
      if (cut_) s *= mix(1., .05, smoothstep(.86, .95, l)*(1. - tint));
      base = mix(base, cut_ ? mix(body*.62, lin(s), smoothstep(.03, .12, l)) : lin(s), edge*uGold*.92);  // by day it is paint
      if (dot(body, vec3(.33)) > .30) s = mix(vec3(1.,.93,.84)*pow(max(0., 1. - l*1.12), 1.4), s, tint); // a light page reads as light letters at night
      glow += lin(s)*edge*(.50*uLook.x + lit)*(1. - day)*(1. - .72*uGold)*smoothstep(.62, .22, V.y)*(1. - .7*lit);
    }
    glow += body*(1. - top)*lit*(.10 + .26*exp(-(vP.y - vI.w)*2.2))*(1. - day);
    if (vI.y > 1.5) { // the bar of the day shines in its own colour, whatever the hour
      vec3 own_ = -log(1. - min(pow(textureLod(uPics, vec3(vUV.xy + vUV.zw*.5, id), 2.).rgb, vec3(2.2)), vec3(.945)))/1.5; float up_ = clamp(1. - (vS.z - vP.y)/max(vS.z - vI.w, .1), 0., 1.);
      glow = mix(glow, own_*(top > .5 ? 1.35 : mix(.42, 1.02, up_*up_*(3. - 2.*up_))*(1. - .48*abs(N.x))), clamp(lit, 0., 1.)*(1. - day)); base *= 1. - clamp(lit, 0., 1.)*.9*(1. - day); }
  }
  // windows
  if (!page && top < .5 && uLook.y > .01) {
    float along = abs(N.x) > abs(N.z) ? vP.z : vP.x; vec2 g = vec2(along/.040, (vS.z - vP.y)/.060); vec2 cell = floor(g), q = fract(g);
    vec2 w = fwidth(g); float fine = clamp(1.4 - max(w.x, w.y)*1.7, 0., 1.);
    float who = floor(vI.z*977.) + (abs(N.x) > .5 ? 41. : 0.), r = hash(cell + who), floor_ = hash(vec2(cell.y*1.7, who*.37)), on = step(floor_ > .86 ? .30 : .84, r);
    vec2 e = smoothstep(vec2(.16,.22) - w, vec2(.16,.22) + w, q)*smoothstep(vec2(.16,.20) - w, vec2(.16,.20) + w, 1. - q);
    float rows = step(1., g.y)*step(.05, vP.y), tone = hash(cell.yx + 7. + vI.z*31.);
    vec3 warm = mix(mix(vec3(1.,.50,.19), vec3(1.,.74,.44), tone), vec3(.50,.64,1.), step(.95, tone));
    glow += warm*mix(.020, e.x*e.y*on*(.16 + .95*fract(r*91.)*fract(r*37.))*(1.15 - .6*q.y), fine)*rows*uLook.y*(1. - day)*(1. - min(1., lit*1.3))*.62;
  }
  // light: the sky from above, the sun with real shadows, and the one light we follow
  float nl = max(0., dot(N, uBeam.xyz)), shade = 1.;
  if (uLook.w > .01 && nl > 0.) {
    vec3 q = vL.xyz*.5 + .5;
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) {
      vec2 t = 1.1/vec2(textureSize(uShade, 0)); float s = 0.; q.z -= .0016;
      s += texture(uShade, q + vec3(-t.x, -t.y*.4, 0.)); s += texture(uShade, q + vec3(t.x*.4, -t.y, 0.));
      s += texture(uShade, q + vec3(t.x, t.y*.4, 0.)); s += texture(uShade, q + vec3(-t.x*.4, t.y, 0.));
      shade = mix(1., s*.25, uLook.w);
    }
  }
  float ao = mix(.35, 1., smoothstep(-.02, .42, vP.y - max(vI.w, 0.)));
  vec3 amb = mix(mix(mix(vec3(.10,.12,.20), vec3(.20,.19,.27), dawn), vec3(.19,.25,.50), uGold), vec3(.40,.45,.60), day)*(.45 + .55*N.y);
  amb += vec3(.26,.12,.05)*uGold*(1. - top)*exp(-max(0., vP.y)*1.3)*(.35 + .65*max(0., N.z));   // the lit street answers from below
  vec3 sun = mix(mix(vec3(2.6,1.30,.70)*dawn, vec3(3.1,1.78,.88), uGold), vec3(1.62,1.40,1.08), day)*uBeam.w;
  vec3 col = base*(amb*ao + sun*nl*shade);
  vec3 R = reflect(-V, N); R.y = abs(R.y) + .015; float fr = .035 + .965*pow(1. - max(0., dot(N, V)), 5.);
  col += sky(normalize(R + N*.08))*fr*mix(1.25, .45, top)*ao*(1. - .8*day);
  col += sun*pow(max(0., dot(N, normalize(uBeam.xyz + V))), 42.)*.10*shade*(1. - .75*day);
  vec3 b = uBall.xyz - vP; float bd = dot(b, b);
  col += (base*2.4 + .02)*vec3(.62,1.,.06)*max(0., dot(N, b/sqrt(bd + 1e-4))*.8 + .2)*uBall.w*.8/(.05 + bd*3.2);
  col += glow + vec3(.052,.026,.014)*exp(-max(0., vP.y)*4.2)*(1. - top)*(1. - day)*uLook.y;
  // haze
  float fog = 1. - exp(-pow(max(0., far - uFar)*uAir.z, 1.35)); fog *= mix(1., .40, smoothstep(0., 3.4, vP.y))*(1. - day*.75);
  vec3 hz = mist(-V); if (uGold > 0.) hz = mix(hz, air(normalize(vec3(-V.x, .004, -V.z))), uGold*fog*fog*.8);
  col = mix(col, hz, fog);
  col = film(col);
  if (own) col = mix(col, pic, uLook.z*top);
  o = vec4(col + grain(gl_FragCoord.xy), 1.);
}`;

export const SHADE_VS = `${PLACE}
void main(){ vec3 p, n; vec2 a, b; float t, l; place(p, n, a, b, t, l); gl_Position = uVP*vec4(p, 1.); }`;
export const CAST_VS = `layout(location=0) in vec3 aP; uniform mat4 uVP; uniform mat4 uModel; void main(){ gl_Position = uVP*uModel*vec4(aP, 1.); }`;
export const SHADE_FS = `out vec4 o; void main(){ o = vec4(1.); }`;

// ---- a soft dark edge where a block meets its page
export const FOOT_VS = `${PLACE.replace('in vec4 aRing;', 'in vec2 aQuad;').replace('layout(location=1) in vec3 aProf;', '').split('void place(')[0]}
out vec2 vQ; flat out vec4 vB;
void main(){
  int k = int(i3.x + .5); vec4 pg = uPage[k]; vec2 c = i0.xy*pg.z + pg.xy, size = i0.zw*pg.z; float m = .16*pg.z;
  float up = land(uRise.x*2.6 - clamp((c.y - uNorth)/60., 0., 1.)*1.05 - i1.w*.22);
  float down = mix(1., uSettle, land(max(0., pg.w*1.35 - i3.z)*2.4))*uDuck[k], foot = i1.y > .061 ? .06 + (i1.y - .06)*down*up*uRise.y : i1.y;
  vQ = aQuad*(size + m); vB = vec4(size, min(i1.x*pg.z, min(size.x, size.y)), clamp(i1.z*2.2, .3, 1.)*uRise.y*up);
  gl_Position = uVP*vec4(c.x + vQ.x, foot + .004 + i3.z*.001, c.y + vQ.y, 1.);
}`;
export const FOOT_FS = `in vec2 vQ; flat in vec4 vB; uniform float uSoft; out vec4 o;
void main(){ vec2 q = abs(vQ) - vB.xy + vB.z; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - vB.z;
  o = vec4(0., 0., 0., pow(clamp(1. - d/.15, 0., 1.), 2.2)*.62*vB.w*uSoft); }`;

// ---- the street: wet after rain, so it holds the light
export const GROUND_VS = `layout(location=0) in vec2 aQ; uniform mat4 uVP; uniform mat4 uLight; out vec3 vP; out vec4 vL;
void main(){ vP = vec3(aQ.x*70., 0., aQ.y*70. - 40.); vL = uLight*vec4(vP + vec3(0.,.01,0.), 1.); gl_Position = uVP*vec4(vP, 1.); }`;
export const GROUND_FS = `
uniform sampler2DShadow uShade; uniform vec4 uBeam; uniform vec3 uEye; uniform float uFar; uniform vec4 uBall; uniform vec4 uLook; uniform vec3 uGround; uniform vec4 uWet; // wetness, how plain, avenue, street
in vec3 vP; in vec4 vL; out vec4 o;
${SKY}
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
void main(){
  vec3 V = uEye - vP; float far = length(V); V /= far;
  float n = noise(vP.xz*vec2(2.1,.9))*.6 + noise(vP.xz*vec2(7.,3.1))*.4, puddle = smoothstep(.36,.68,n);
  float dawn = uAir.x, day = uAir.y, shade = 1.;
  if (uLook.w > .01) { vec3 q = vL.xyz*.5 + .5; if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { q.z -= .001; shade = mix(1., texture(uShade, q), uLook.w); } }
  vec3 col = vec3(.012,.014,.020)*(.8 + .5*n)*mix(vec3(1.), vec3(1.5,1.2,1.1), dawn);
  col += mix(mix(vec3(.030,.020,.015)*max(0., uBeam.y)*6.*dawn, vec3(.086,.047,.024), uGold), vec3(.082,.076,.070), day)*uBeam.w*shade + vec3(.020,.024,.034)*day + vec3(.008,.011,.024)*uGold;
  if (uGold > 0.) { vec3 r = reflect(-V, normalize(vec3((n - .5)*.10, 1., (n - .5)*.05))); vec2 a = normalize(r.xz), b2 = normalize(uSun.xz); float along = max(0., dot(a, b2)); col += vec3(1.5,.70,.27)*uGold*pow(along, 26.)*pow(1. - max(V.y, 0.), 3.)*(.10 + .26*puddle)*mix(.35, 1., shade); }
  // lane marks down the middle of the avenue
  float lane = smoothstep(.014,.008, abs(vP.x))*step(.5, fract(vP.z*.8))*exp(-far*.05);
  col += vec3(.16,.17,.20)*lane*(1. - uWet.y);
  vec3 b = uBall.xyz - vP; float bd = dot(b, b);
  col += vec3(.52,.86,.05)*uBall.w*.10/(.020 + bd*4.2);
  float f = pow(1. - max(V.y, 0.), 3.5), wet = uWet.x*mix(.32, .92, puddle)*clamp(f*1.05 + .06, 0., 1.);
  float fog = 1. - exp(-pow(max(0., far - uFar)*uAir.z, 1.35)); vec3 hz = mist(-V);
  if (uGold > 0.) { hz = mix(hz, air(normalize(vec3(-V.x, .004, -V.z))), uGold*smoothstep(.35, 1., fog)); fog = mix(fog, 1., uGold*smoothstep(34., 62., far)); }
  col = mix(col, hz, fog*(1. - day*.75));
  col = film(col);
  col = mix(col, uGround, uWet.y);
  o = vec4(col + grain(gl_FragCoord.xy), mix(1. - wet*(1. - fog), 1., uWet.y));
}`;

export const SKY_VS = `layout(location=0) in vec2 aQ; uniform mat4 uBack; uniform vec3 uEye; out vec3 vD;
void main(){ vec4 a = uBack*vec4(aQ, 1., 1.); vD = a.xyz/a.w - uEye; gl_Position = vec4(aQ, 1., 1.); }`;
export const SKY_FS = `in vec3 vD; uniform vec4 uWet; uniform vec3 uGround; uniform vec4 uDisc; uniform float uDeep; out vec4 o; ${SKY} // uDisc: the sun's middle, its radius, px; in front of us or not. uDeep: how dark it gets high up
void main(){ vec3 d = normalize(vD), c = air(d); c *= mix(vec3(1.), vec3(.10,.085,.15), uDeep*smoothstep(.03, .40, d.y)); vec2 q = (gl_FragCoord.xy - uDisc.xy)/uDisc.z; float e = length(q), w = 1.2/uDisc.z;
  c = mix(c, disc(q.y*.040 - uDeep*.016, uGold), smoothstep(1. + w, 1. - w, e)*step(-.002, d.y)*uDisc.w*uAir.x*(1. - uAir.y)); c = film(c); o = vec4(mix(c, uGround, uWet.y) + grain(gl_FragCoord.xy), 1.); }`;

// ---- traffic: every small light is a visit. Long streaks, as in a long photograph.
export const CARS_VS = `layout(location=0) in vec2 aQ; layout(location=1) in vec4 c0; layout(location=2) in vec4 c1; // start x z, way x z | length, speed, phase, colour
uniform mat4 uVP; uniform vec3 uEye; uniform vec4 uCars; // time, mirror, strength, pixel size
out vec2 vQ; out vec4 vC;
void main(){
  float s = fract(c1.z + uCars.x*c1.y/c1.x)*c1.x; vec2 p = c0.xy + c0.zw*s;
  float len = .22 + c1.y*.42, wide = .020;
  vec3 head = vec3(p.x, .055, p.y), tail = head - vec3(c0.z, 0., c0.w)*len;
  vec4 a = uVP*vec4(head.x, head.y*uCars.y, head.z, 1.), b = uVP*vec4(tail.x, tail.y*uCars.y, tail.z, 1.);
  float t = aQ.y*.5 + .5; vec4 m = mix(b, a, t);
  float far = length(uEye - head); vec2 dir = a.xy/a.w - b.xy/b.w; dir = length(dir) > 1e-5 ? normalize(dir) : vec2(0.,1.);
  vec3 side = normalize(cross(normalize(uEye - head), vec3(c0.z, 0., c0.w)) + 1e-5);
  float w = max(wide*2.6, uCars.w*far*2.2);
  vec3 q = mix(tail, head, t) + side*aQ.x*w; q.y *= uCars.y;
  gl_Position = uVP*vec4(q, 1.);
  vQ = vec2(aQ.x, t);
  float ends = smoothstep(0., .05, s/c1.x)*smoothstep(1., .95, s/c1.x), away = step(0., dot(normalize(uEye.xz - p + 1e-4), -c0.zw));
  vec3 col = mix(vec3(1.,.86,.66), vec3(1.,.20,.10), away); if (c1.w > .5) col = vec3(.60,.70,1.);
  vC = vec4(col, ends*uCars.z*exp(-far*.028)*(uCars.y < 0. ? .5 : 1.));
}`;
export const CARS_FS = `in vec2 vQ; in vec4 vC; out vec4 o;
void main(){ float x = abs(vQ.x), core = exp(-x*x*30.), halo = exp(-x*x*4.5)*.22*smoothstep(1., .5, x), along = pow(vQ.y, 2.8)*smoothstep(1., .965, vQ.y), head = smoothstep(.80, .97, vQ.y)*smoothstep(1., .975, vQ.y);
  o = vec4((vC.rgb*(core + halo)*along + vec3(1.,.95,.88)*core*head*1.4)*vC.a, 0.); }`;

// ---- the one light: a ball that stretches when it flies and flattens when it lands
export const BALL_VS = `layout(location=0) in vec2 aQ; uniform mat4 uVP; uniform vec4 uAt; uniform vec4 uAxis; uniform vec3 uRight; uniform vec3 uUp; uniform float uSize; out vec2 vQ;
void main(){ // uAt: place and radius; uAxis: which way it is stretched, and by how much
  vec3 f = normalize(cross(uRight, uUp)); vec3 ax = uAxis.xyz - f*dot(uAxis.xyz, f); float l = length(ax); ax = l > .001 ? ax/l : uUp; vec3 sx = normalize(cross(f, ax));
  float s = mix(1., uAxis.w, min(1., l)); vQ = aQ*uSize; vec2 q = aQ*uSize*uAt.w;
  vec2 k = uSize > 1.5 ? mix(vec2(1.), vec2(1./sqrt(s), s), .35) : vec2(1./sqrt(s), s);
  gl_Position = uVP*vec4(uAt.xyz + sx*q.x*k.x + ax*q.y*k.y, 1.); }`;
export const BALL_FS = `in vec2 vQ; uniform vec4 uTint; out vec4 o;
void main(){ float r = length(vQ), w = fwidth(r);
  if (uTint.w > .5) { float g = max(0., 1. - r/uTint.w); o = vec4(uTint.rgb*(g*g*g*.42 + exp(-r*r*.62)*.40), 0.); return; }
  float a = smoothstep(1. + w, 1. - w, r); vec3 n = vec3(vQ, sqrt(max(0., 1. - r*r)));
  vec3 c = mix(uTint.rgb, vec3(.985,1.,.86), smoothstep(.35, 1., n.z)*.85);
  o = vec4(c*a, a); }`;

export const TAIL_VS = `layout(location=0) in vec4 aP; uniform mat4 uVP; out float vA; void main(){ vA = aP.w; gl_Position = uVP*vec4(aP.xyz, 1.); }`;
export const TAIL_FS = `in float vA; uniform vec4 uTint; out vec4 o; void main(){ o = vec4(uTint.rgb*vA*uTint.w, 0.); }`;
