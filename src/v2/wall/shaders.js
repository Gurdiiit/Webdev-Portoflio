// The wall of discs, drawn one ray per pixel. A thin dark sheet full of round holes, and in each
// hole a metal disc on a level axle. Behind the sheet it is morning; in front it is still night.
// A closed disc covers its hole but for a hair of light; a turning one lets the morning in.
// Every ray walks through the cells it crosses, so the discs are solid from any side, up to
// flying through one of the holes.
export const WALL_VS = `
out vec2 vQ;
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vQ = p*2. - 1.; gl_Position = vec4(vQ, 0., 1.); }`;

export const WALL_FS = (steps, faces = false) => `${faces ? '#define FACES' : ''}
in vec2 vQ; out vec4 o;
uniform vec4 uBox;             // where the picture lies on a wall whose discs carry pieces of it
uniform vec3 uEye, uF, uX, uY, uSun, uGround;
uniform vec2 uGrid, uGone;   // uGone: the cell whose disc has left its hole
uniform vec4 uOne;             // the disc everything starts from: its place, its halo, and how far the wall has grown round it
uniform float uPx, uDot, uT, uGlow, uKey, uRing, uBreath, uSlab, uPlain, uSharp, uSee, uSoft, uPunch;
uniform sampler2D uState;
uniform sampler2DArray uBoard, uPics;
uniform vec4 uRect[6], uFit[6]; uniform float uRound;   // where the pages lie, and which part of each shows
uniform vec4 uFree, uFreeN;   // the one disc that leaves the wall: place and size, way it faces and glow
uniform vec4 uDrop;           // a ripple: place, how far it has run, how high it stands
const float R = .452, H = .034, T = .030, HOLE = .482;

float sq(float x) { return x*x; }
vec3 lin(vec3 c) { return c*c*(c*.305306011 + .682171111) + c*.012522878; }

// morning, on the far side
vec3 dawn(vec3 d) {
  float h = d.y*1.5 + .40;
  vec3 c = mix(vec3(1.00, .52, .22), vec3(.92, .27, .28), smoothstep(.02, .36, h));
  c = mix(c, vec3(.42, .20, .66), smoothstep(.30, .70, h));
  c = mix(c, vec3(.085, .125, .46), smoothstep(.58, 1.08, h));
  float s = max(0., dot(d, uSun));
  return c + vec3(1., .60, .30)*(sq(sq(s))*.22 + pow(s, 26.)*.55 + pow(s, 260.)*1.6);
}
// night, on the near side: graphite, one long soft lamp above and to the left
vec3 night(vec3 d) {
  vec3 c = mix(vec3(.010, .011, .016), vec3(.052, .060, .098), smoothstep(-.6, .9, d.y));
  float lamp = smoothstep(.62, .97, dot(d, normalize(vec3(-.50, .66, .56))));
  return c + vec3(.62, .72, 1.)*lamp*lamp*.62;
}
vec3 around(vec3 d) { return mix(night(d)*uKey*(1. - .42*uPunch), dawn(d)*uGlow, smoothstep(.22, -.30, d.z)); }

uint mixer(uvec2 q) { uint h = q.x*1597334677u ^ q.y*3812015801u; h = (h ^ (h >> 15))*2246822519u; return h ^ (h >> 13); }
vec2 rnd(vec2 id) { uint h = mixer(uvec2(ivec2(id) + 4096)); return vec2(h & 65535u, h >> 16)/65535.; }

// light arriving on a surface that faces n
vec3 light(vec3 n) {
  float back = .5 - .5*n.z;
  vec3 c = vec3(.125, .142, .205)*(.55 + .45*n.y)*(1. - back)*uKey;
  c += vec3(.92, .97, 1.10)*max(0., dot(n, normalize(vec3(-.46, .62, .64))))*.80*uKey;
  c += (vec3(1., .60, .47)*.46*back*back + vec3(1.12, .90, .74)*pow(max(0., dot(n, uSun)), 1.35)*1.02 + vec3(.24, .22, .46)*back*max(0., n.y)*.5)*uGlow;
  return c;
}

// edges get softer when discs are about as small as pixels, so far away they melt into one tone
float soft(float px) { return uSoft*(1. + 1.7*smoothstep(.13, .42, px)); }
// one disc, as the ray meets it. Gives how much of the pixel it covers and where.
float meet(vec3 ro, vec3 rd, vec3 n, float rad, float t, out vec3 p, out float side, out float rr, out float th) {
  float dn = dot(rd, n); side = dn > 0. ? -1. : 1.; dn = -side*max(abs(dn), .0025);
  float on = dot(ro, n), tf = (side*H - on)/dn;
  vec3 q = ro + rd*tf - n*side*H; rr = length(q);
  vec3 e = rd/dn - n; float d = clamp(-dot(q, e)/max(dot(e, e), 1e-7), min(0., -2.*H*side), max(0., -2.*H*side));
  p = q + e*d; float r = max(length(p), 1e-5); th = tf + d/dn;
  if (th <= 0.) return 0.;
  float g = sqrt(1. + sq(dot(p, rd)/(r*dn))), px = uPx*th*g;
  return mix(clamp(.5 + (rad - r)/(px*soft(px)), 0., 1.), .642*sq(rad/R)*max(abs(n.z), .06), smoothstep(.30, .62, px));
}

// its surface: enamel where it carries a picture, bare brushed metal where it does not
vec3 metal(vec3 rd, vec3 n, float side, vec3 p, float rr, float rad, vec4 b, float px, float fresh, vec2 k) {
  vec3 fn = n*side, out_ = normalize(p + 1e-6);
  // the bevel and the cut edge belong to discs that are near; far away only as much of them counts as there is
  float far = smoothstep(.025, .11, px), c0 = abs(dot(rd, n)), s0 = sqrt(max(0., 1. - c0*c0));
  float edge = smoothstep(rad - .055, rad - .004, rr)*(1. - far), wall = mix(smoothstep(rad - px*.7, rad + px*.7, rr), .136*s0/(1.42*c0 + .136*s0), far);
  vec3 N = normalize(mix(fn, out_, clamp(edge*.62 + wall, 0., 1.)));
  float near = smoothstep(.030, .006, px);                     // close enough to see the grain
  vec3 tang = cross(fn, out_); float grain = 0.;
  if (near > 0.) { float a = atan(dot(p, vec3(1., 0., 0.)), dot(p, cross(fn, vec3(1., 0., 0.)))); uint h = mixer(uvec2(uint(rr*420. + 40.), uint(k.x*999.))); grain = (float(h & 1023u)/1023. - .5)*near; N = normalize(N + out_*grain*.045 + tang*sin(a*2. + 1.)*.05*near*(1. - wall)); }
  float bare = 1. - b.a; vec3 alb = b.rgb;
  vec3 V = -rd, L = light(N), re = reflect(rd, N);
  re.y += .34*bare*smoothstep(.1, -.4, re.z)*far;   // seen from behind, bare metal keeps the violet of the morning, not its brown
  float f = pow(1. - max(0., dot(N, V)), 5.);
  // turned metal throws its light back in a fan across the grain
  vec3 re2 = normalize(re + tang*.55), re3 = normalize(re - tang*.55);
  vec3 env = near > .01 ? (around(re)*.5 + around(re2)*.25 + around(re3)*.25) : around(re);
  env *= mix(vec3(1.), vec3(.80, .66, 1.10), bare*smoothstep(.1, -.4, re.z)*far);
  vec3 c = alb*L*mix(1.12, .85, bare);
  vec3 tint = mix(vec3(.05), alb*3.2 + .10, bare);
  c += env*(tint*(1. + grain*.9) + f*.5)*mix(1.25, 1., bare);
  c = mix(c, (vec3(.16, .17, .20)*L*1.3 + env*vec3(.62, .60, .60)), wall);        // the cut edge
  c *= mix(1., .80 + .40*smoothstep(.6, 1., dot(out_, vec3(0., 1., 0.))*side), edge*.5*(1. - wall));
  return c + fresh*alb*1.1;
}

void main() {
  vec3 f = uF + vQ.x*uX + vQ.y*uY, rd = normalize(f), eye = uEye;
  float iz = 1./(abs(rd.z) < 1e-4 ? 1e-4 : rd.z);
  float ta = (uSlab - eye.z)*iz, tb = (-uSlab - eye.z)*iz, t0 = max(0., min(ta, tb)), t1 = max(ta, tb);
  vec3 col = vec3(0.), flat_ = vec3(0.); float A = 0., hit = 1e9, keep = 0., gate = 1.;   // gate: how much of the sky behind is let through
  if (uOne.z > 0.) { float r = length(eye.xy - rd.xy*eye.z*iz - uOne.xy)*uOne.z; gate = 1./(1. + r*r*r); }

  if (t1 > 0. && uSee > 0.) {
    float tp = -eye.z*iz;
    vec2 g = eye.xy + rd.xy*t0, cell = floor(g), st = sign(rd.xy), inv = 1./max(abs(rd.xy), vec2(1e-6));
    vec2 tn = t0 + (st*(cell - g) + max(st, 0.))*inv; float tin = t0;
    for (int i = 0; i < ${steps}; i++) {
      float tout = min(min(tn.x, tn.y), t1);
      vec2 c = cell + .5, id = vec2(cell.x + uGrid.x*.5, uGrid.y*.5 - 1. - cell.y), k = rnd(cell);
      bool in_ = all(greaterThanEqual(id, vec2(0.))) && all(lessThan(id, uGrid));
      vec4 s = in_ ? texelFetch(uState, ivec2(id), 0) : vec4(0., 0., .5, uSee > 1. ? .25*clamp((uOne.w - length(c - uOne.xy))*.5, 0., 1.) : 0.);
      float size = s.a*4.;
      if (size > .004 || in_ || uSee > 1.) {
        float grow = clamp(size, 0., 1.), rad = R*size, lift = (s.b - .50196)*2.;
        float a = (floor(s.r*255. + .5)*256. + floor(s.g*255. + .5))/65536.*6.2831853;
        a += ((k.x - .5)*.085 + .075*uBreath*sin(c.x*.050 + c.y*.037 - uT*1.1) + .045*uBreath*sin(c.x*.023 - c.y*.071 + uT*.8))*(1. - uPlain)
#ifdef FACES
          *(1. - smoothstep(1.05, 1.4, size))
#endif
        ;
        if (uDrop.w > 0.) { float d = length(c - uDrop.xy), w = d - uDrop.z; a += uDrop.w*1.35*sin(w*.85)*exp(-w*w*.030)*smoothstep(0., 3., d); }
        vec3 n = vec3((k.y - .5)*.05*(1. - uPlain)
#ifdef FACES
          *(1. - smoothstep(1.05, 1.4, size))
#endif
          , sin(a), cos(a)); n = normalize(n);
        float open = 1. - abs(n.z); bool gone = cell == uGone; if (gone) open = 1.;
        // the sheet
        float tE = ((rd.z < 0. ? T : -T) - eye.z)*iz, tX = ((rd.z < 0. ? -T : T) - eye.z)*iz;
        float bc = 0., rest = -1.; vec3 bcol = vec3(0.); vec4 slit = vec4(0.);
        if (tp >= tin - 1e-4 && tp < tout + 1e-4 && tE > 0.) {
          vec2 e = eye.xy + rd.xy*tE - c, x = eye.xy + rd.xy*tX - c; float re = length(e), rx = length(x), px = uPx*tE;
          float gg = sqrt(1. + sq(dot(e/max(re, 1e-5), rd.xy)*iz)), wide = px*gg*soft(px*gg), hole = HOLE*mix(1., 0., uPlain);
          float cf = clamp(.5 + (re - hole)/wide, 0., 1.), ci = clamp(.5 + (rx - hole)/wide, 0., 1.);
          float melt = smoothstep(.30, .62, px*gg); cf = mix(cf, .27, melt); ci = mix(ci, .27, melt);
          float on = clamp(.5 + (uOne.w - length(eye.xy + rd.xy*tp - uOne.xy))/.5, 0., 1.); vec2 m = abs(e); float mid = smoothstep(0., .016, .5 - max(m.x, m.y));
          vec3 sheet = vec3(.0030, .0032, .0046), nn = vec3(0., 0., rd.z < 0. ? 1. : -1.);
          vec3 cs = sheet*(light(nn)*2.1 + .30) + around(reflect(rd, nn))*.020;
          // the morning spills over the rim of an open hole
          vec3 spill = dawn(vec3(rd.xy*.5, -.9))*uGlow;
          if (rd.z < 0.) cs += spill*mid*(open*open*.40 + uRing*.05)*exp(-max(0., re - HOLE)*46.)*(1. - melt);
          vec3 ins = spill*(rd.z < 0. ? .30*uRing + .9*open : .06);
          bc = max(cf, ci)*on; bcol = mix(ins, cs, cf/max(max(cf, ci), 1e-4));
          bcol = mix(bcol, uGround, uPlain);
          rest = on; slit = vec4(re, wide, hole, px*gg);
        }
        // the disc
        vec3 p; float side, rr, th; vec3 lift3 = vec3(0., 0., lift);
        float dc = !gone ? meet(eye - vec3(c, 0.) - lift3, rd, n, rad, 0., p, side, rr, th) : 0.;
        vec3 dcol = vec3(0.);
        if (dc > 0.) {
          float px = uPx*th; vec4 b = in_ ? texelFetch(uBoard, ivec3(ivec2(id), side > 0. ? 0 : 1), 0) : vec4(.01370, .01521, .02315, 0.);
          float fresh = max(0., b.a - .5)*0.;
#ifdef FACES
          float code = floor(b.a*12.75 + .5) - 1.;
          if (code >= 0.) {   // its own piece of the picture, in the light as it turns
            float shut = smoothstep(1.16, 1.5, size), up = (p.y*n.z - p.z*n.y)*side; vec3 fn = n*side;
            vec2 uv = (c + vec2(p.x, up) - uBox.xy)/(uBox.zw - uBox.xy); uv.y = 1. - uv.y;
            vec3 pic = textureLod(uPics, vec3(uv, code), 0.).rgb;
            float look = clamp(dot(fn, -rd), 0., 1.), tip = fn.y, body = 1. - shut;
            vec3 m = pic*mix(1., mix(.22, 1., look*look), body);
            m += (vec3(1., .78, .62)*pow(max(0., -tip), 3.)*.30 + vec3(.80, .88, 1.)*pow(max(0., tip), 2.)*.34)*look*body;
            float rim = smoothstep(rad - .085, rad - .03, rr)*(1. - smoothstep(rad - .03, rad + .01, rr))*body*(1. - smoothstep(.05, .14, px)), lip = smoothstep(rad - px*.5, rad + px*.5, rr)*body;
            vec2 o2 = normalize(vec2(p.x, up) + 1e-5); m = mix(m, m + vec3(.30, .31, .36)*(o2.y*side*.5 + .5), rim*.55); m = mix(m, vec3(.10, .11, .14) + vec3(.9, .62, .5)*.35*(1. - look), lip);
            flat_ += (1. - A)*dc*m; keep += (1. - A)*dc; dcol = vec3(0.);
          } else
#endif
          dcol = metal(rd, n, side, p, rr, rad, b, px, fresh, k);
          if (uFreeN.w > 0.) { vec3 at = vec3(c, lift) + p, d = uFree.xyz - at; float dd = dot(d, d); dcol += vec3(.58, 1., .045)*uFreeN.w*(b.rgb*.6 + .03)*max(0., dot(n*side, d)/sqrt(dd) + .25)*3.2/(1.2 + dd); }
#ifndef FACES
          if (uSharp > 0. || uPlain > 0.) {   // the picture itself, once the discs have closed up
            int at = -1; vec2 w = c; for (int j = 0; j < 6; j++) { vec4 q = uRect[j]; if (w.x > q.x && w.x < q.z && w.y > q.y && w.y < q.w) at = j; }
            if (at < 0) dcol = mix(dcol, uGround, uPlain);
            else {
              vec4 q = uRect[at]; vec2 w2 = mix(c, eye.xy + rd.xy*tp, uSharp), uv = (w2 - q.xy)/(q.zw - q.xy); uv.y = 1. - uv.y; if (rd.z > 0.) uv.x = 1. - uv.x;
              vec3 pic = texture(uPics, vec3(uv*uFit[at].xy + uFit[at].zw, float(at))).rgb; vec2 h = (q.zw - q.xy)*.5, m = abs(w2 - (q.xy + q.zw)*.5) - h + uRound; float r = length(max(m, 0.)) + min(max(m.x, m.y), 0.) - uRound;
              float in2 = clamp(.5 - r/(uPx*tp), 0., 1.); dcol = mix(dcol, vec3(0.), uSharp); flat_ += (1. - A)*dc*uSharp*mix(uGround, pic, in2); keep += (1. - A)*dc*uSharp;
            }
          }
#endif
        }
        if (rest >= 0.) {   // past a closed disc comes a hair of light: only as much of it as really fits through
          float real = clamp((min(slit.x + slit.y*.5, slit.z) - max(slit.x - slit.y*.5, rad))/slit.y, 0., 1.), seen = (1. - dc)*(1. - bc);
          float shut = mix(uRing*mix(1., .10, smoothstep(.085, .24, slit.y/soft(slit.w)*uDot))*(seen > 1e-3 ? min(1., real/seen) : 1.), 1., max(smoothstep(.02, .30, open), 1. - smoothstep(.72, .97, grow)));
          gate = mix(gate, shut, rest);
        }
        if (dc > 0. && th < tp) { col += (1. - A)*dc*dcol; A += (1. - A)*dc; if (A > .5) hit = min(hit, th); }
        if (bc > 0.) { col += (1. - A)*bc*bcol; A += (1. - A)*bc; if (A > .5) hit = min(hit, tp); }
        if (dc > 0. && th >= tp) { col += (1. - A)*dc*dcol; A += (1. - A)*dc; if (A > .5) hit = min(hit, th); }
      }
      if (A > .992 || tout >= t1) break;
      if (tn.x < tn.y) { cell.x += st.x; tn.x += inv.x; } else { cell.y += st.y; tn.y += inv.y; }
      tin = tout;
    }
  }
  if (A < .998) col += (1. - A)*mix(around(rd)*gate, uGround, uPlain);

  // the disc that left
  if (uFree.w > 0.) {
    vec3 p, n = normalize(uFreeN.xyz); float side, rr, th;
    float c = meet((eye - uFree.xyz)/uFree.w, rd, n, R, 0., p, side, rr, th); th *= uFree.w; c *= 1. - smoothstep(R*1.03, R*1.10, length(p));
    if (c > 0. && th < hit) { vec3 m = metal(rd, n, side, p, rr, R, vec4(.56, 1., .035, 1.), uPx*th/uFree.w, 0., vec2(.3, .7)) + vec3(.40, .72, .02)*.42; col = mix(col, m, c); }
    vec3 d = uFree.xyz - eye; float along = max(0., dot(d, rd)); float miss = length(d - rd*along)/uFree.w;
    if (along < hit + 2.) col += vec3(.50, .95, .05)*uFreeN.w*.05/(.25 + miss*miss*1.6);
  }
  col = 1. - exp(-col*1.72*(1. + .30*uPunch));
  col = pow(col, vec3(1./2.2));
  if (uPunch > 0.) { col = mix(col, col*col*(3. - 2.*col), .58*uPunch); col = max(vec3(0.), mix(vec3(dot(col, vec3(.25, .60, .15))), col, 1. + .20*uPunch)); }   // lit discs lighter, the others darker
  uint h = mixer(uvec2(gl_FragCoord.xy)); col += (float(h & 255u)/255. - .5)/255.;
  o = vec4(mix(col, flat_/max(keep, 1e-4), keep), 1.);
}`;
