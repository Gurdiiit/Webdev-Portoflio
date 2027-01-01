// The three plots, as the graphics card sees them. Same units as the city: one unit is 100 px.
// The sun stands low behind them to the left, so tops and left sides are bright and every block
// throws a long shadow towards us.
const PLACE = `
layout(location=0) in vec4 aRing;  // which corner, and which way it points
layout(location=1) in vec3 aProf;  // how far in, whether at the top, how far down from it
layout(location=2) in vec4 i0;     // middle on its plot, half width, half depth
layout(location=3) in vec4 i1;     // foot, height, corner, glow
layout(location=4) in vec4 i2;     // where its face is in the sheet of faces
layout(location=5) in vec4 i3;     // paint, how much of the face shows
layout(location=6) in vec4 i4;     // plot, lean x and z, a number of its own
uniform mat4 uVP;
uniform vec4 uPlot[3];             // x, z, how far it is turned, how much sun is on it
vec2 turned(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x + s*p.y, c*p.y - s*p.x); }
void place(out vec3 p, out vec3 n, out vec2 spot){
  vec4 pl = uPlot[int(i4.x + .5)]; float h = max(i1.y, 0.); vec2 size = i0.zw;
  float r = min(i1.z, min(size.x, size.y)), bev = min(.05, min(r*.7, h*.4)), in_ = aProf.x*bev;
  vec2 q = aRing.xy*(size - r) + aRing.zw*(r - in_); spot = q;
  p = vec3(i0.x + q.x, i1.x + h*aProf.y + aProf.z*bev, i0.y + q.y); p.xz += i4.yz*(p.y - i1.x);
  n = normalize(vec3(aRing.z*(1. - aProf.x), aProf.y < .5 ? 0. : aProf.x > .9 ? 1.6 : aProf.x > .1 ? .75 : 0., aRing.w*(1. - aProf.x)));
  p.xz = turned(p.xz, pl.z) + pl.xy; n.xz = turned(n.xz, pl.z);
  if (h < .003) p = vec3(0., -9., 0.);
}`;
const TONE = `
vec3 film(vec3 c){ c = 1. - exp(-c*1.5); return pow(c, vec3(1./2.2)); }
float grain(vec2 p){ return (fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))) - .5)/255.; }
float dark(sampler2DShadow s, vec3 q, float soft){
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 1.;
  vec2 t = soft/vec2(textureSize(s, 0)); float a = 0.; q.z -= .0012;
  a += texture(s, q + vec3(-t.x, -t.y*.4, 0.)); a += texture(s, q + vec3(t.x*.4, -t.y, 0.)); a += texture(s, q + vec3(t.x, t.y*.4, 0.)); a += texture(s, q + vec3(-t.x*.4, t.y, 0.));
  return a*.25;
}`;

export const BLOCK_VS = `${PLACE}
uniform mat4 uLight; uniform float uMirror; out vec3 vP; out vec3 vN; out vec2 vSpot; out vec4 vL; flat out vec4 vI; flat out vec4 vUV; flat out vec4 vC; flat out vec4 vS;
void main(){ vec3 p, n; vec2 s; place(p, n, s); vP = p; vN = n; vSpot = s; vL = uLight*vec4(p + n*.02, 1.);
  vI = vec4(i1.x, i1.x + i1.y, i1.w, uPlot[int(i4.x + .5)].w); vUV = i2; vC = i3; vS = vec4(i0.zw, i4.w, i4.x); if (uMirror > .5) p.y = .24 - p.y; gl_Position = uVP*vec4(p, 1.); }`;
export const BLOCK_FS = `
uniform sampler2D uFace; uniform sampler2DShadow uShade; uniform vec3 uEye; uniform vec3 uBeam; uniform vec4 uLamp[9]; uniform vec4 uPlot[3]; uniform float uMirror; // 1 when drawn upside down under the plot
in vec3 vP; in vec3 vN; in vec2 vSpot; in vec4 vL; flat in vec4 vI; flat in vec4 vUV; flat in vec4 vC; flat in vec4 vS; out vec4 o;
${TONE}
vec3 lin(vec3 c){ return c*c*(c*.3 + .7); }
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vP); float top = smoothstep(.80, .97, N.y), sunny = vI.w;
  if (uMirror > .5) { // only what the plot itself would show
    vec3 q = uEye + (vec3(vP.x, .24 - vP.y, vP.z) - uEye)*((uEye.y - .12)/(uEye.y - .24 + vP.y)); vec4 pl = uPlot[int(vS.w + .5)]; q.xz -= pl.xy; float c = cos(pl.z), s = sin(pl.z); q.xz = vec2(c*q.x - s*q.z, c*q.z + s*q.x);
    if (abs(q.x) > 3.16 || abs(q.z) > 2.26 || vP.y < .125) discard;
  }
  vec3 base = lin(vC.rgb);
  if (vC.w > .004) { vec4 f = texture(uFace, vUV.xy + (vSpot/vS.xy*.5 + .5)*vUV.zw); base = mix(base, lin(f.rgb/max(f.a, .004)), clamp(f.a, 0., 1.)*vC.w*top); }
  float nl = max(0., dot(N, uBeam)), shade = nl > 0. ? dark(uShade, vL.xyz*.5 + .5, 1.2) : 1.;
  float ao = mix(.30, 1., smoothstep(-.02, .50, vP.y - vI.x));
  vec3 amb = mix(vec3(.13,.17,.31), vec3(.19,.23,.38), sunny)*(.40 + .60*max(0., N.y)) + vec3(.20,.09,.05)*sunny*(1. - top)*exp(-max(0., vP.y)*1.6)*.7;
  vec3 sun = vec3(3.7,2.45,1.52)*sunny*shade;
  vec3 col = base*(amb*ao + sun*nl);
  vec3 R = reflect(-V, N); float fr = .035 + .965*pow(1. - max(0., dot(N, V)), 5.);
  vec3 air = mix(vec3(.05,.06,.12), vec3(1.0,.50,.30)*sunny, smoothstep(.1, 1., -R.z)*.8)*(.3 + .7*smoothstep(-.1, .5, R.y));
  col += air*fr*mix(1.2, .6, top)*ao + sun*(pow(max(0., dot(N, normalize(uBeam + V))), 60.)*.12 + pow(max(0., dot(N, normalize(uBeam + V))), 7.)*.010);
  for (int i = 0; i < 9; i++) { vec3 b = uLamp[i].xyz - vP; float d = dot(b, b), own = i > 5 ? .7 : .05; col += (base*2.2 + .015)*vec3(1.,.66,.36)*max(0., dot(N, b/sqrt(d + 1e-4))*.8 + .2)*uLamp[i].w*.55/(own + d*3.4); }
  float up = clamp((vP.y - vI.x)/max(vI.y - vI.x, .05), 0., 1.);
  col += mix(lin(vC.rgb), base, top)*vI.z*mix(mix(.16, .95, up*up), .62, top);
  o = vec4(film(col) + grain(gl_FragCoord.xy), uMirror > .5 ? 1. : vI.y < .13 && vC.w < .001 && vI.x < 0. ? .80 : 1.); // the plot is polished: a little of what stands on it shows in it
}`;
export const SHADE_VS = `${PLACE} void main(){ vec3 p, n; vec2 s; place(p, n, s); gl_Position = uVP*vec4(p, 1.); }`;
export const SHADE_FS = `out vec4 o; void main(){ o = vec4(1.); }`;

// a soft dark edge where a block stands on its plot
export const FOOT_VS = `layout(location=0) in vec2 aQ; ${PLACE.replace(/layout\(location=[01]\)[^\n]*\n/g, '').split('void place(')[0]}
out vec2 vQ; flat out vec4 vB;
void main(){ vec4 pl = uPlot[int(i4.x + .5)]; vec2 size = i0.zw; vQ = aQ*(size + .17); vB = vec4(size, min(i1.z, min(size.x, size.y)), i1.x > .05 ? clamp(i1.y*2.6, 0., 1.)*clamp(1. - (i1.x - .12)*2.2, 0., 1.) : 0.);
  vec2 p = turned(i0.xy + vQ, pl.z) + pl.xy; gl_Position = uVP*vec4(p.x, .122, p.y, 1.); }`;
export const FOOT_FS = `in vec2 vQ; flat in vec4 vB; out vec4 o;
void main(){ vec2 q = abs(vQ) - vB.xy + vB.z; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - vB.z; o = vec4(0., 0., 0., pow(clamp(1. - d/.16, 0., 1.), 2.2)*.55*vB.w); }`;

// the ground: the page's own dark, and a pool of morning round each plot
export const GROUND_VS = `layout(location=0) in vec2 aQ; uniform mat4 uVP; uniform mat4 uLight; uniform float uMid; out vec3 vP; out vec4 vL;
void main(){ vP = vec3(aQ.x*40. + uMid, 0., aQ.y*26. - 6.); vL = uLight*vec4(vP + vec3(0.,.01,0.), 1.); gl_Position = uVP*vec4(vP, 1.); }`;
export const GROUND_FS = `
uniform sampler2DShadow uShade; uniform vec3 uGround; uniform vec3 uEye; uniform vec3 uBeam; uniform vec4 uPlot[3]; uniform vec4 uLamp[6]; uniform vec4 uEdge; // the canvas in px, and how soft its top and bottom are
in vec3 vP; in vec4 vL; out vec4 o;
${TONE}
void main(){
  float shade = dark(uShade, vL.xyz*.5 + .5, 1.6); vec3 lit = vec3(0.);
  for (int i = 0; i < 3; i++) { vec2 d = (vP.xz - uPlot[i].xy - vec2(.2,.2))/vec2(3.9, 3.2); float e = exp(-dot(d, d)*1.5); lit += vec3(.050,.030,.026)*e*uPlot[i].w*mix(.10, 1., shade) + vec3(.004,.007,.014)*e; }
  for (int i = 0; i < 6; i++) { vec3 b = uLamp[i].xyz - vP; lit += vec3(1.,.68,.36)*uLamp[i].w*.050/(.03 + dot(b, b)*3.); }
  float y = gl_FragCoord.y/uEdge.y, edge = smoothstep(0., uEdge.z, y)*smoothstep(1., 1. - uEdge.w, y);
  o = vec4(uGround + film(lit)*edge*.92 + grain(gl_FragCoord.xy), 1.);
}`;
// the same without the ground: only the light and the shadows in it, a round pool of it
export const LIGHT_FS = GROUND_FS.replace(/  float y = [^]*$/, `  float e = smoothstep(1., .42, length(gl_FragCoord.xy/uEdge.xy*2. - 1.));
  vec3 c = film(lit)*e; o = vec4(c, max(c.r, max(c.g, c.b)));
}`);

// the lights that come by: small, warm, and drawn out the way they are moving
export const LAMP_VS = `layout(location=0) in vec2 aQ; layout(location=1) in vec4 a0; layout(location=2) in vec4 a1; // place, radius | way and how far drawn out, strength
uniform mat4 uVP; uniform vec3 uRight; uniform vec3 uUp; out vec2 vQ; out float vK;
void main(){ vec3 f = cross(uRight, uUp), ax = a1.xyz - f*dot(a1.xyz, f); float l = length(ax); ax = l > .01 ? ax/l : uUp; vec3 s = cross(f, ax); float k = 1. + l;
  vQ = aQ*6.; vec2 q = vQ*a0.w; gl_Position = uVP*vec4(a0.xyz + s*q.x + ax*(q.y*k - q.y*0. - max(0., -vQ.y)*0.), 1.); vQ.y *= 1.; vK = a1.w; }`;
export const LAMP_FS = `in vec2 vQ; in float vK; out vec4 o;
void main(){ float r = length(vQ), w = fwidth(r), core = smoothstep(1. + w, 1. - w, r), g = max(0., 1. - r/6.); vec3 c = (vec3(1.,.97,.90)*core + vec3(1.,.66,.34)*(g*g*g*.55 + exp(-r*r*.55)*.5))*vK; o = vec4(c, max(c.r, max(c.g, c.b))); }`;
