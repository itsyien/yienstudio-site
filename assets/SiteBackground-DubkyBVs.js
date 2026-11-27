import{i as e,t}from"./react-CKK0OxVB.js";import{A as n,C as r,D as i,E as a,N as o,O as s,S as c,T as l,_ as u,a as d,b as f,c as p,g as m,h as ee,i as h,j as g,k as te,l as ne,m as _,n as re,o as v,r as ie,s as y,u as b,v as x,w as ae,y as S}from"./index-BzQxedjt.js";import{_ as C,a as w,c as oe,d as se,f as ce,g as T,h as E,i as D,l as O,m as k,n as A,o as le,p as ue,r as j,s as M,t as N,u as de,v as fe,y as pe}from"./three-Dflnf3T9.js";var P=e(),F=Object.freeze({speed:.04,x:65,y:48,distance:12.7,elevation:15,azimuth:43,particles:15e3,particleSize:1.2,stars:23e3,glow:.85,dimming:31,sensitivity:4.9,innerColor:`#ffd6aa`,outerColor:`#7000e0`});function I(e,t,n,r,i){if(n<=0||r<=0)return{yaw:0,pitch:0};let a=e=>Math.max(-1,Math.min(1,e));return{yaw:a(e/n*2-1)*i,pitch:a(t/r*2-1)*i*.6}}function me(e,t,n){return e+(t-e)*(1-Math.exp(-Math.max(0,n)/.18))}function L(e,t,n,r,i,a){if(n<=0||r<=0)return{x:.5,y:.5,proximity:0};let o=Math.max(0,Math.min(1,e/n)),s=Math.max(0,Math.min(1,t/r)),c=Math.hypot((o-i)*n/r,s-a),l=Math.max(0,Math.min(1,1-c/.32));return{x:o,y:s,proximity:l*l*(3-2*l)}}function he(e,t){let n=Math.sqrt(27)/2;return!Number.isFinite(e)||!Number.isFinite(t)||e<=n||t<=0||t>=180?0:n/Math.sqrt(e*e-n*n)/Math.tan(t*Math.PI/360)}var R=`
precision highp float;

#define MAX_STEPS 150
#define HAS_FIXED_STEPS 0
#define HAS_STARS 0

varying vec2 vUv;

uniform vec2  uRes;
uniform vec3  uCamPos;
uniform vec3  uRight;
uniform vec3  uUp;
uniform vec3  uFwd;
uniform float uTanHalf;
uniform vec2  uFocus;
#if HAS_FIXED_STEPS == 0
uniform float uSteps;
#endif
uniform float uSkyR;
uniform float uDiskIn;
uniform float uDiskOut;
uniform float uThick;
uniform float uDensity;
uniform float uSpin;
// x/y/z/w = first wind phase/second wind phase/blend/spin time offset.
uniform vec4  uWind;
uniform float uGrain;
uniform float uBright;
uniform float uDoppler;
uniform vec3  uHot;
uniform vec3  uMid;
uniform vec3  uCool;
#if HAS_STARS
uniform float uStars;
#endif
uniform float uEncode;
uniform vec2  uJitter;
uniform float uSeed;

float hash13(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float vnoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = hash13(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
    mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
    f.z
  );
}

float fbm(vec3 p, float lod) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    if (i != 3 || lod > 0.0) {
      s += (i == 3 ? a * lod : a) * vnoise(p);
    }
    p = p * 2.03 + vec3(11.3, 7.1, 3.7);
    a *= 0.5;
  }
  return s;
}

void gasAt(
  vec3 p,
  float rd,
  float dt,
  float diskSpanInverse,
  out float dens,
  out vec3 tint,
  out float heat
) {
  float rn = clamp((rd - uDiskIn) * diskSpanInverse, 0.0, 1.0);
  float tk = uThick * (0.35 + 1.25 * rn);
  float v = p.y / tk;
  float sheet = exp(-v * v);
  float q = uDiskIn / rd;
  float inner = smoothstep(0.0, 0.07, rn);
  float outer = 1.0 - smoothstep(0.45, 1.0, rn);
  float prof = inner * outer * q * q;
  if (sheet * prof * uDensity * 10.0 <= 0.001) {
    dens = 0.0;
    tint = vec3(0.0);
    heat = 0.0;
    return;
  }

  float lod = clamp(1.0 - dt * uGrain * 14.0, 0.0, 1.0);
  float phi = atan(p.z, p.x);
  float omega = uSpin * pow(q, 1.5);
  float lr = log(rd) * 1.1 + uWind.w;

  float cloudsA = fbm(vec3(vec2(cos(phi + omega * uWind.x),
                                sin(phi + omega * uWind.x)) * (rd * uGrain), lr), lod);
  float cloudsB = fbm(vec3(vec2(cos(phi + omega * uWind.y),
                                sin(phi + omega * uWind.y)) * (rd * uGrain), lr + 40.0), lod);
  float clouds = mix(cloudsA, cloudsB, uWind.z);
  float filaments = clouds * clouds * 1.75;
  dens = max(0.0, filaments * 1.5 - 0.30) * sheet * prof * uDensity * 4.6;

  if (dens <= 0.001) {
    tint = vec3(0.0);
    heat = 0.0;
    return;
  }

  heat = pow(q, 0.8) * (0.72 + 0.55 * clouds);
  tint = mix(uCool, uMid, smoothstep(0.10, 0.52, heat));
  tint = mix(tint, uHot, smoothstep(0.52, 1.05, heat));
}

#if HAS_STARS
vec3 starField(vec3 d) {
  vec3 a = abs(d);
  vec2 uv;
  float face;
  if (a.x >= a.y && a.x >= a.z)      { uv = d.yz / a.x; face = d.x > 0.0 ? 0.0 : 1.0; }
  else if (a.y >= a.z)               { uv = d.xz / a.y; face = d.y > 0.0 ? 2.0 : 3.0; }
  else                               { uv = d.xy / a.z; face = d.z > 0.0 ? 4.0 : 5.0; }

  vec3 col = vec3(0.0);
  float octaveScale = 1.0;
  for (int k = 0; k < 3; k++) {
    float sc = 90.0 * octaveScale;
    vec2 p = uv * sc;
    vec2 id = floor(p);
    vec2 f = fract(p) - 0.5;
    float h = hash13(vec3(id, face * 19.0));
    if (h > 0.965) {
      vec2 off = vec2(hash13(vec3(id, face + 11.0)), hash13(vec3(id, face + 23.0)));
      float dd = length(f - (off - 0.5) * 0.7);
      float s = smoothstep(0.055, 0.0, dd);
      float warm = hash13(vec3(id, face + 51.0));
      col += s * (0.6 + 4.5 * fract(h * 97.0))
           * mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.88, 0.72), warm)
           / octaveScale;
    }
    octaveScale *= 2.2;
  }
  col += vec3(0.013, 0.017, 0.030) * fbm(d * 2.6, 1.0);
  return col;
}
#endif

#if HAS_STARS == 0
bool missesVisibleDisc(vec3 origin, vec3 direction) {
  // Test a deliberately expanded cylinder around the emitting gas. Rays that
  // miss both this volume and the central strong-lensing zone cannot
  // contribute visible light, so they can skip the expensive integration.
  float cullOuter = uDiskOut * 1.16 + 0.65;
  float cullHalfThickness = uThick * 6.5 + 0.35;
  if (length(origin.xz) <= cullOuter + 0.5) return false;

  vec2 radialOrigin = origin.xz;
  vec2 radialDirection = direction.xz;
  float a = dot(radialDirection, radialDirection);
  float b = dot(radialOrigin, radialDirection);
  float c = dot(radialOrigin, radialOrigin) - cullOuter * cullOuter;
  float discriminant = b * b - a * c;
  bool intersectsExpandedDisc = false;

  if (a > 0.00001 && discriminant >= 0.0) {
    float root = sqrt(discriminant);
    float nearTime = (-b - root) / a;
    float farTime = (-b + root) / a;
    if (farTime > 0.0) {
      nearTime = max(0.0, nearTime);
      float nearY = origin.y + direction.y * nearTime;
      float farY = origin.y + direction.y * farTime;
      intersectsExpandedDisc = min(nearY, farY) <= cullHalfThickness
                            && max(nearY, farY) >= -cullHalfThickness;
    }
  }

  float impactParameter = length(cross(origin, direction));
  float lensingRadius = min(cullOuter, max(8.0, uDiskIn * 1.8 + 1.0));
  return !intersectsExpandedDisc && impactParameter > lensingRadius;
}
#endif

void main() {
  vec2 uv = (gl_FragCoord.xy + uJitter - uFocus * uRes) / uRes.y;
  vec3 dir = normalize(uFwd + (uv.x * uRight + uv.y * uUp) * 2.0 * uTanHalf);
#if HAS_STARS == 0
  if (missesVisibleDisc(uCamPos, dir)) {
    gl_FragColor = vec4(0.0);
    return;
  }
#endif
  vec3 pos = uCamPos;
  vec3 vel = dir;
  vec3 hv = cross(pos, vel);
  float h2 = dot(hv, hv);
  float h = sqrt(h2);
  float swept = 0.0;
  vec3 col = vec3(0.0);
  float transmit = 1.0;
  bool captured = false;
  float jitter = fract(sin(dot(gl_FragCoord.xy + uSeed, vec2(12.9898, 78.233))) * 43758.5453);
  float diskSpanInverse = 1.0 / max(0.001, uDiskOut - uDiskIn);
  float diskStepRadius = uDiskOut * 1.25;
  float diskSampleHalfThickness = uThick * 5.0;

  for (int i = 0; i < MAX_STEPS; i++) {
#if HAS_FIXED_STEPS == 0
    if (float(i) >= uSteps) break;
#endif
    float r2 = dot(pos, pos);
    float r = sqrt(r2);
    if (r < 1.0) {
      captured = true;
      break;
    }
    if (r > uSkyR && dot(pos, vel) > 0.0) break;
    if (transmit < 0.004) break;

    float dt = clamp(0.14 * (r - 1.0), 0.025, 1.1);
    if (r < diskStepRadius) {
      float rn = clamp((r - uDiskIn) * diskSpanInverse, 0.0, 1.0);
      float tk = uThick * (0.35 + 1.25 * rn);
      dt = min(dt, max(tk * 0.38, abs(pos.y) * 0.5));
    }

    swept += h * dt / r2;
    jitter = fract(jitter + 0.6180339887);
    float sampleStep = dt * jitter;
    float midY = pos.y + vel.y * sampleStep;
    if (abs(midY) < diskSampleHalfThickness) {
      vec2 midXZ = pos.xz + vel.xz * sampleStep;
      float rd = length(midXZ);
      if (rd > uDiskIn && rd < uDiskOut) {
        vec3 mid = vec3(midXZ.x, midY, midXZ.y);
        float dens;
        float heat;
        vec3 tint;
        gasAt(mid, rd, dt, diskSpanInverse, dens, tint, heat);
        if (dens > 0.001) {
          float deep = exp(-1.3 * max(0.0, swept - 4.6));
          vec3 tang = vec3(mid.z, 0.0, -mid.x) / rd;
          float beta = min(0.85, sqrt(0.5 / max(rd, 1.5)));
          float gam = inversesqrt(max(1e-4, 1.0 - beta * beta));
          vec3 toObs = -normalize(vel);
          float g = 1.0 / (gam * (1.0 - beta * dot(tang, toObs)));
          g *= sqrt(max(0.05, 1.0 - 1.0 / rd));
          float boost = pow(max(g, 0.02), 3.0 * uDoppler);
          vec3 shift = mix(
            vec3(1.0),
            g > 1.0 ? vec3(0.86, 0.94, 1.14) : vec3(1.15, 0.82, 0.62),
            clamp(abs(g - 1.0) * 1.6, 0.0, 1.0) * uDoppler
          );
          float emit = uBright * (0.26 + 2.0 * heat * heat);
          col += tint * shift * (emit * boost * dens * transmit * dt * deep);
          transmit *= exp(-dens * 0.30 * dt);
        }
      }
    }

    vec3 acc = -1.5 * h2 * pos / (r2 * r2 * r);
    vel += acc * dt;
    pos += vel * dt;
  }

#if HAS_STARS
  if (!captured && uStars > 0.001) {
    vec3 toHole = normalize(-uCamPos);
    float sI = length(cross(normalize(dir), toHole));
    float sS = length(cross(normalize(vel), toHole));
    float stretch = clamp(sI / max(1e-3, sS), 1.0, 40.0);
    col += starField(normalize(vel)) * uStars * transmit / stretch;
  }
#endif

  if (uEncode > 0.5) col = col / (1.0 + col);
  float alpha = captured ? 1.0 : clamp(max(max(col.r, col.g), col.b), 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}
`,ge=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uCur;
uniform sampler2D uPrev;
uniform float uAlpha;
void main() {
  vec4 c = texture2D(uCur, vUv);
  vec4 p = texture2D(uPrev, vUv);
  gl_FragColor = mix(p, c, uAlpha);
}
`,_e=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uDecode;
uniform float uPack;
uniform float uThreshold;
void main() {
  vec3 s = texture2D(uTex, vUv + uTexel * vec2(-1.0, -1.0)).rgb
         + texture2D(uTex, vUv + uTexel * vec2( 1.0, -1.0)).rgb
         + texture2D(uTex, vUv + uTexel * vec2(-1.0,  1.0)).rgb
         + texture2D(uTex, vUv + uTexel * vec2( 1.0,  1.0)).rgb;
  s *= 0.25;
  if (uDecode > 0.5) s = s / max(vec3(0.002), 1.0 - s);
  float l = max(s.r, max(s.g, s.b));
  s *= max(0.0, l - uThreshold) / max(0.0001, l);
  gl_FragColor = vec4(s * uPack, 1.0);
}
`,ve=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;
void main() {
  vec3 s = texture2D(uTex, vUv).rgb * 0.2270270;
  s += (texture2D(uTex, vUv + uStep * 1.3846154).rgb
      + texture2D(uTex, vUv - uStep * 1.3846154).rgb) * 0.3162162;
  s += (texture2D(uTex, vUv + uStep * 3.2307692).rgb
      + texture2D(uTex, vUv - uStep * 3.2307692).rgb) * 0.0702702;
  gl_FragColor = vec4(s, 1.0);
}
`,ye=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform float uGlow;
uniform float uOpacity;
uniform vec2 uDiveFocus;
uniform float uDiveZoom;
uniform float uDiveTurn;
uniform float uDiveCenter;
uniform float uDiveAspect;
uniform vec2 uEntrance;
vec3 aces(vec3 x) { return clamp((x * (2.51*x + 0.03)) / (x * (2.43*x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec2 scale = vec2(uDiveAspect, 1.0);
  vec2 center = mix(uDiveFocus, vec2(.5), uDiveCenter) + vec2(0.0, uEntrance.x);
  vec2 local = (vUv - center) * scale / (uDiveZoom * uEntrance.y);
  float s = sin(uDiveTurn), c = cos(uDiveTurn);
  vec2 source = uDiveFocus + vec2(c * local.x + s * local.y, -s * local.x + c * local.y) / scale;
  // Hide the enlarged cached texture at the edges while leaving the shadow visible.
  float vignette = smoothstep(6.0, 6.9, uDiveZoom) * smoothstep(.42, 1.05, length((vUv - .5) * 2.0));
  if (source.x < 0.0 || source.x > 1.0 || source.y < 0.0 || source.y > 1.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, vignette * uOpacity); return; }
  vec4 sampleScene = texture2D(uScene, source);
  vec3 linearScene = sampleScene.rgb / max(vec3(0.002), 1.0 - sampleScene.rgb);
  vec3 glow = uGlow > 0.5 ? texture2D(uBloom, source).rgb : vec3(0.0);
  vec3 color = pow(max(aces((linearScene + glow * 0.26) * 0.9), 0.0), vec3(0.4545));
  color *= 1.0 - vignette;
  float alpha = max(vignette, max(sampleScene.a, max(max(color.r, color.g), color.b)));
  // The cached viewport's edges must not look like a rectangular card as it rises.
  float entering = clamp((abs(uEntrance.x) + abs(uEntrance.y - 1.0)) * 8.0, 0.0, 1.0);
  float edge = smoothstep(0.0, .025, min(min(source.x, 1.0 - source.x), min(source.y, 1.0 - source.y)));
  gl_FragColor = vec4(color / max(alpha, 0.00001), alpha * uOpacity * mix(1.0, edge, entering));
}
`;function be(e){let t=new E({uniforms:{uAspect:{value:1},uTime:{value:0},uRingRadius:{value:0},uRing:{value:0},uFlash:{value:0},uRim:{value:0}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:`
      precision highp float;
      varying vec2 vUv;
      uniform float uAspect, uTime, uRingRadius, uRing, uFlash, uRim;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      void main() {
        vec3 hot = vec3(1.0, .93, .82), warm = vec3(1.0, .56, .2), violet = vec3(.62, .55, .98);
        vec2 p = (vUv - .5) * vec2(uAspect, 1.0) * 2.0;
        // 1.0 at the screen corners, so the ring always leaves the frame.
        float r = length(p) / length(vec2(uAspect, 1.0));
        float angle = atan(p.y, p.x);
        vec2 around = vec2(cos(angle), sin(angle));
        float width = .012 + .05 * uRingRadius;
        float d = (r - uRingRadius) / width;
        float grain = .65 + .35 * noise(around * 11.0 + uRingRadius * 5.0);
        // Hot leading edge, violet wake: the ring reads as light travelling outwards.
        vec3 ringTint = mix(hot, mix(warm, violet, .55), smoothstep(-.5, 1.5, -d));
        vec3 color = ringTint * exp(-d * d) * grain * uRing * .9;
        float streaks = smoothstep(.55, 1.0, noise(around * 46.0)) * smoothstep(.0, .6, r / max(uRingRadius, .001)) * step(r, uRingRadius);
        color += mix(violet, hot, .4) * streaks * uRing * .28;
        color += hot * uFlash * (exp(-r * r * 40.0) * 1.1 + exp(-r * r * 6.0) * .22);
        // Elliptical screen distance: 1.0 at edge midpoints, ~1.41 at corners.
        float e = length((vUv - .5) * 2.0);
        float edge = smoothstep(.7, 1.38, e);
        float swirl = .55 + .45 * sin(angle * 9.0 + log(max(e, .01)) * 7.0 - uTime * .12);
        float drift = noise(around * 4.0 + vec2(uTime * .04, -uTime * .03));
        float line = exp(-pow((e - 1.05) / .035, 2.0)) * (.4 + .6 * drift);
        vec3 tint = mix(warm, violet, .5 + .5 * sin(angle * 2.0 + uTime * .05));
        color += tint * uRim * (edge * swirl * drift * .22 + line * .16);
        color += (hash(gl_FragCoord.xy) - .5) / 255.0;
        gl_FragColor = vec4(max(color, 0.0), 1.0);
      }
    `,transparent:!0,blending:2,depthWrite:!1,depthTest:!1}),n=new ce(2,2),r=new k,i=new D,a=new O(n,t);a.frustumCulled=!1,r.add(a);let o=t.uniforms;return{update(e,t){o.uRingRadius.value=e.ringRadius,o.uRing.value=e.ring,o.uFlash.value=e.flash,o.uRim.value=e.rim,o.uTime.value=t},resize(e,t){o.uAspect.value=e/t},render(){if(o.uRing.value+o.uFlash.value+o.uRim.value<.001)return;let t=e.autoClear;e.autoClear=!1,e.render(r,i),e.autoClear=t},dispose(){n.dispose(),t.dispose()}}}function xe(e){let t=e(),n=e(),r=e(),i=e(),a=e(),o=0,s=1,c=1;return{target:t,bloomA:n,bloomB:r,get read(){return i},get write(){return a},get frames(){return o},get width(){return s},get height(){return c},resize(e,l){s=Math.max(1,Math.round(e)),c=Math.max(1,Math.round(l)),t.setSize(s,c),i.setSize(s,c),a.setSize(s,c),n.setSize(Math.max(1,Math.floor(s/4)),Math.max(1,Math.floor(c/4))),r.setSize(n.width,n.height),o=0},advance(){[i,a]=[a,i],o++},reset(){o=0}}}function Se(e){let t=694783,n=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296),r=new Float32Array(e);for(let t=0;t<e;t++){let e=n()<.02,i=n();r[t]=e?2+i*1.5:1}return r}function z(e,t,n){if(n===`low`||!Number.isFinite(e)||!Number.isFinite(t)||e<=0||t<=0)return null;let r=n===`high`?480:320,i=n===`high`?270:180,a=Math.min(.25,r/e,i/t);return{width:Math.max(1,Math.round(e*a)),height:Math.max(1,Math.round(t*a))}}function Ce(e){let t=u(ee),n=new j;n.setAttribute(`position`,new A(t.positions,3)),n.setAttribute(`aDetail`,new A(t.detail,2));let r=new E({uniforms:{uEye:{value:new C},uView:{value:new oe},uFocus:{value:new T},uOpacity:{value:0},uAspect:{value:1},uHeight:{value:900},uDpr:{value:1},uTime:{value:0},uGlowSource:{value:0},uAnalyticBoost:{value:0},uFocalDepth:{value:32},uAperture:{value:0}},vertexShader:`
      attribute vec2 aDetail;
      uniform float uOpacity, uAspect, uHeight, uDpr, uTime, uGlowSource, uAnalyticBoost;
      uniform float uFocalDepth, uAperture;
      uniform vec2 uFocus;
      uniform vec3 uEye;
      uniform mat3 uView;
      varying float vAlpha;
      varying vec3 vColor;
      varying float vDefocus, vGlint;
      void main() {
        vec3 drift = .03 * vec3(sin(uTime*.31+position.y*.8+aDetail.x*6.28), sin(uTime*.27+position.z*.7+aDetail.y*6.28), sin(uTime*.23+position.x*.6));
        vec3 view = uView * (position + drift - uEye);
        float depth = view.z;
        float safeDepth = max(.7, depth);
        float bright = step(.93, aDetail.x);
        float size = mix(.075, .12, bright);
        float projected = size * uHeight * ${_} / (2.0 * safeDepth);
        float focusError = abs(1.0 - uFocalDepth / safeDepth);
        vDefocus = smoothstep(.16, .88, focusError) * uAperture;
        float pulse = pow(max(0.0, sin(uTime*(1.2+aDetail.y*2.0)+aDetail.x*6.28)), 14.0);
        vGlint = pulse * step(.985, aDetail.x) * (1.0 - vDefocus);
        gl_PointSize = clamp(projected * (1.0 + vDefocus*.65) + vDefocus*1.4 + vGlint*2.8, 1.0, 32.0);
        gl_PointSize = mix(gl_PointSize, max(2.0, gl_PointSize), uGlowSource);
        gl_Position = vec4(uFocus + view.xy * ${_} / safeDepth / vec2(uAspect, 1.0), 0.0, 1.0);
        float twinkle = 1.0 + pulse * (.16 + .92*bright);
        vAlpha = uOpacity * smoothstep(.8, 3.5, depth) * clamp(projected, 0.0, 1.0) * twinkle * mix(1.0, .56, vDefocus);
        vColor = mix(vec3(.347,.716,1.0), vec3(.323,.147,1.0), aDetail.y*.7);
        vColor *= mix(.2+aDetail.x*.22, .85, bright) * mix(1.0, 1.2, uAnalyticBoost);
      }
    `,fragmentShader:`
      varying float vAlpha;
      varying vec3 vColor;
      varying float vDefocus, vGlint;
      void main() {
        vec2 offset = abs(gl_PointCoord - .5);
        float d = length(offset);
        if (d > .5) discard;
        float soft = 1.0-smoothstep(0.0,.5,d);
        float core = 1.0-smoothstep(0.0,.14,d);
        float light = mix(soft*soft, soft, vDefocus)*.85 + core*.55*(1.0 - vDefocus);
        if (vGlint > .01) {
          float rays = exp(-offset.x*36.0-offset.y*6.0) + exp(-offset.y*36.0-offset.x*6.0);
          light += vGlint * rays * .7 * soft;
        }
        gl_FragColor = vec4(vColor * light * vAlpha, 1.0);
        #include <colorspace_fragment>
      }
    `,transparent:!0,blending:2,depthWrite:!1,depthTest:!1}),i=new k,a=new D,o=new ue(n,r);o.frustumCulled=!1,i.add(o);let s={depthBuffer:!1,stencilBuffer:!1,minFilter:le,magFilter:le},c,l,d=0,f=0,p=new ce(2,2),h=`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,g=new E({uniforms:{uTexture:{value:null},uStep:{value:new T}},vertexShader:h,fragmentShader:`
      uniform sampler2D uTexture; uniform vec2 uStep; varying vec2 vUv;
      void main(){
        vec3 c=texture2D(uTexture,vUv).rgb*.227027;
        c+=(texture2D(uTexture,vUv+uStep*1.384615).rgb+texture2D(uTexture,vUv-uStep*1.384615).rgb)*.316216;
        c+=(texture2D(uTexture,vUv+uStep*3.230769).rgb+texture2D(uTexture,vUv-uStep*3.230769).rgb)*.070270;
        gl_FragColor=vec4(c,1.0);
      }
    `,depthTest:!1,depthWrite:!1}),te=new E({uniforms:{uTexture:{value:null},uAmount:{value:0}},vertexShader:h,fragmentShader:`uniform sampler2D uTexture; uniform float uAmount; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture2D(uTexture,vUv).rgb*uAmount,1.0); }`,transparent:!0,blending:2,depthTest:!1,depthWrite:!1}),ne=new k,re=new O(p,g);re.frustumCulled=!1,ne.add(re);let v=new w,ie=0,y=0,b=0;return{update(e,t,n,i=0,a=0){let o=S(e);b+=Math.max(0,Math.min(.05,t));let s=t>0?(o.travel-ie)/t:0;y+=(s-y)*(1-Math.exp(-t*18)),ie=o.travel;let c=m(o.travel,i,a);return r.uniforms.uEye.value.fromArray(c.eye),r.uniforms.uView.value.set(...c.right,...c.up,...c.forward),r.uniforms.uOpacity.value=o.opacity,r.uniforms.uTime.value=b,r.uniforms.uFocus.value.copy(n),r.uniforms.uFocalDepth.value=32,r.uniforms.uAperture.value=0,f=M.smoothstep(e,.27,.36),{travel:o.travel,velocity:y}},resize(t,i,a){n.setDrawRange(0,x(a)),r.uniforms.uAnalyticBoost.value=+(a===`low`),r.uniforms.uAspect.value=t/i,r.uniforms.uHeight.value=i*e.getPixelRatio(),r.uniforms.uDpr.value=e.getPixelRatio();let o=t*e.getPixelRatio(),u=i*e.getPixelRatio(),f=z(o,u,a);if(!f){d=0;return}c??=new pe(f.width,f.height,s),l??=new pe(f.width,f.height,s),c.setSize(f.width,f.height),l.setSize(f.width,f.height),d=f.height/u},render(){if(r.uniforms.uOpacity.value<.001)return;let t=e.autoClear;e.autoClear=!1;try{if(c&&l&&d>0&&f>.001){let t=e.getRenderTarget();e.getClearColor(v);let n=e.getClearAlpha(),o=r.uniforms.uHeight.value,s=r.uniforms.uDpr.value;try{r.uniforms.uHeight.value=o*d,r.uniforms.uDpr.value=s*Math.sqrt(d),r.uniforms.uGlowSource.value=1,e.setRenderTarget(c),e.setClearColor(0,0),e.clear(!0,!1,!1),e.render(i,a),r.uniforms.uHeight.value=o,r.uniforms.uDpr.value=s,r.uniforms.uGlowSource.value=0,re.material=g,g.uniforms.uTexture.value=c.texture,g.uniforms.uStep.value.set(1/c.width,0),e.setRenderTarget(l),e.render(ne,a),g.uniforms.uTexture.value=l.texture,g.uniforms.uStep.value.set(0,1/c.height),e.setRenderTarget(c),e.render(ne,a),re.material=te,te.uniforms.uTexture.value=c.texture,te.uniforms.uAmount.value=.55*f,e.setRenderTarget(t),e.setClearColor(v,n),e.render(ne,a)}finally{r.uniforms.uHeight.value=o,r.uniforms.uDpr.value=s,r.uniforms.uGlowSource.value=0,e.setRenderTarget(t),e.setClearColor(v,n)}}e.render(i,a)}finally{e.autoClear=t}},dispose(){n.dispose(),r.dispose(),c?.dispose(),l?.dispose(),p.dispose(),g.dispose(),te.dispose()}}}function we(){let e=0;return{tick(t,n){if(e+=t,!n&&e+.001<.03333333333333333)return null;let r=e;return e=0,r}}}var Te=.75,Ee=.25,De=`
  attribute float mote;
  attribute float layer;
  attribute float accentGain;
  uniform float pixelRatio;
  uniform vec2 uPointer;
  uniform float uPointerStrength;
  uniform float uAspect;
  uniform vec2 uLensCenter;
  uniform float uLensRadius;
  uniform float uCinematic;
  uniform float uProgress;
  uniform float uTime;
  uniform float uEntranceTravel;
  uniform float uCompact;
  uniform vec2 uFlyby;
  uniform vec2 uFlybyCenter;
  varying vec3 tint;
  varying float vLayer;
  varying float vArc;
  varying float vPointSize;
  varying float vGlow;
  varying float vHighlight;
  varying float vTrail;
  varying float vAccentGain;
  varying float vAccentHue;
  varying float vBloomScale;
  varying float vTwinkle;
  varying vec2 vLensOffset;
  varying vec2 vRadial;
  varying vec2 vEdgeDirection;
  varying float vEdgeStrength;
  void main() {
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec2 screen = clip.xy / max(clip.w, 0.00001);
    if (uEntranceTravel > 0.0) {
      screen.y = mod(screen.y + uEntranceTravel * mix(.7, 1.2, clamp(layer, 0.0, 1.0)) + 1.3, 2.6) - 1.3;
    }
    vec2 scale = vec2(uAspect, 1.0);
    float arc = 1.0;
    float flyMask = step(.24, mote) * step(mote, .56);
    float flyDepth = fract(abs(position.x * .029 + position.y * .043 + position.z * .071));
    float flyScale = 1.0 + uFlyby.x * (.45 + .50 * flyDepth) * flyMask;
    if (clip.w > 0.0) {
      vec2 delta = (uPointer - screen) * scale;
      float depthPull = layer > 1.5 ? 1.25 : (layer > .5 ? 1.0 : .65);
      float pull = exp(-dot(delta, delta) * 8.0) * 0.085 * uPointerStrength * depthPull;
      float parallax = layer > 1.5 ? .014 : (layer > .5 ? .005 : .0015);
      screen += delta / scale * pull + uPointer * parallax * uPointerStrength;
      // The original sky follows the approach before the tunnel takes over.
      screen = uFlybyCenter + (screen - uFlybyCenter) * flyScale;
      vec2 relative = (screen - uLensCenter) * scale;
      float sourceRadius = length(relative);
      if (layer < 1.5 && uLensRadius > 0.0 && sourceRadius < 4.0 * uLensRadius) {
        vec2 direction = sourceRadius > 0.00001 ? relative / sourceRadius : vec2(1.0, 0.0);
        float imageRadius = .5 * (sourceRadius + sqrt(sourceRadius * sourceRadius + 4.0 * uLensRadius * uLensRadius));
        float falloff = 1.0 - smoothstep(2.0 * uLensRadius, 4.0 * uLensRadius, sourceRadius);
        relative += direction * (imageRadius - sourceRadius) * falloff;
        arc += 7.0 * (1.0 - smoothstep(0.0, 2.0 * uLensRadius, sourceRadius));
        screen = uLensCenter + relative / scale;
      }
      clip.xy = screen * clip.w;
    }
    gl_Position = clip;
    // Let the near-field radial flight carry the approach; keep the original
    // lens arcs at rest, but soften their competing tangential stretch in motion.
    arc = mix(arc, 1.0, uFlyby.x * .85);
    float starSize = layer > 1.5 ? 4.5 + mote * 2.0 : (layer > .5 ? 1.8 + mote * .8 : 1.1 + mote * .6);
    float cinematicAmount = uCinematic * smoothstep(0.0, .15, uProgress) * mix(1.0, .65, uCompact);
    gl_PointSize = starSize * 1.12 * pixelRatio * arc * mix(1.0, 1.4, cinematicAmount) * flyScale * 1.25;
    float detail = fract(abs(position.x * .038 + position.z * .057));
    // Only the seeded accent stars get a larger sprite for their local halo.
    float brightStar = step(1.5, accentGain);
    gl_PointSize = mix(gl_PointSize, min(gl_PointSize * 3.2, 16.0 * pixelRatio), brightStar);
    // Reserve a wider sprite only for bright points; the sharp core retains its size.
    float luminous = brightStar;
    vBloomScale = mix(1.0, 2.2, luminous);
    gl_PointSize = min(gl_PointSize * vBloomScale, 28.0 * pixelRatio);
    // A few background stars stretch radially during the brief passage.
    float passage = uCinematic * smoothstep(.21, .26, uProgress) * (1.0 - smoothstep(.35, .40, uProgress));
    vTrail = max(passage * step(.56, mote) * (1.0 - step(.80, mote)), uFlyby.y * flyMask * .30) * .20;
    gl_PointSize = mix(gl_PointSize, min(gl_PointSize * 3.5, 10.0 * pixelRatio), vTrail);
    vLensOffset = (screen - uLensCenter) * scale;
    vec2 radialOffset = (screen - mix(uLensCenter, uFlybyCenter, uFlyby.y * flyMask)) * scale;
    vRadial = length(radialOffset) > 0.00001 ? normalize(radialOffset) : vec2(1.0, 0.0);
    vEdgeDirection = length(screen) > 0.00001 ? normalize(screen) : vec2(1.0, 0.0);
    vEdgeStrength = smoothstep(.48, 1.05, length(screen));
    vPointSize = gl_PointSize;
    vArc = arc;
    float twinkleDepth = .18 + .12 * detail;
    vTwinkle = 1.0 - twinkleDepth + twinkleDepth * sin(uTime * (.42 + detail * 1.15) + position.x * .11 + position.y * .08 + position.z * .13);
    tint = color * mix(1.0, 1.4, cinematicAmount) * (1.0 + vTrail * 8.0);
    vGlow = 0.0;
    vAccentGain = accentGain;
    vAccentHue = fract(accentGain * 3.79);
    vHighlight = 0.0;
    vLayer = layer;
  }
`,Oe=`
  varying vec3 tint;
  varying float vLayer;
  varying float vArc;
  varying float vPointSize;
  varying float vGlow;
  varying float vHighlight;
  varying float vTrail;
  varying float vAccentGain;
  varying float vAccentHue;
  varying float vBloomScale;
  varying float vTwinkle;
  varying vec2 vLensOffset;
  varying vec2 vRadial;
  varying vec2 vEdgeDirection;
  varying float vEdgeStrength;
  uniform float uLensRadius;
  uniform float uBufferHeight;
  uniform float uEnvironment;
  void main() {
    vec2 local = vec2(gl_PointCoord.x - .5, .5 - gl_PointCoord.y) * 2.0;
    vec2 tangent = vec2(-vRadial.y, vRadial.x);
    float along = dot(local, tangent);
    float across = dot(local, vRadial);
    // Curve the stretched point along the shadow, rather than drawing a straight streak.
    float radialPixels = length(vLensOffset) * .5 * uBufferHeight;
    across += along * along * vPointSize / max(4.0 * radialPixels, 1.0);
    float lensRadius2 = along * along + across * across * vArc * vArc;
    float trailRadius2 = across * across + along * along * 8.0;
    float radius2 = mix(lensRadius2, trailRadius2, vTrail);
    // Blend the formed stars into a softer atmospheric field.
    float clusteredCore = smoothstep(1.0, 2.2, vBloomScale) * vGlow;
    float coreRadius2 = radius2 * vBloomScale * vBloomScale * mix(1.0, 2.6, clusteredCore);
    float coverage = vLayer > 1.5
      ? exp(-coreRadius2 * 2.4) * (1.0 - smoothstep(.25, 1.0, coreRadius2)) * .55
      : exp(-coreRadius2 * 3.5);
    float halo = exp(-coreRadius2 * 3.8) * (1.0 - smoothstep(.55, 1.0, coreRadius2));
    float core = exp(-coreRadius2 * 32.0);
    coverage = mix(coverage, halo * .78 + core * (1.0 + vHighlight * 1.8), vGlow);
    // Soft light stays inside each sprite; no fullscreen bloom pass is needed.
    coverage += exp(-coreRadius2 * 2.0) * (1.0 - smoothstep(.55, 1.0, coreRadius2)) * .12;
    float brightStar = step(1.5, vAccentGain);
    float coloredHalo = exp(-coreRadius2 * 2.5) * (1.0 - smoothstep(.55, 1.0, coreRadius2));
    coverage = mix(coverage, max(coverage, coloredHalo * .7 + core), brightStar);
    float softBody = exp(-radius2 * 5.0) * .34 + exp(-radius2 * 2.5) * .12;
    coverage = mix(coverage, softBody, vGlow * .42);
    vec2 fragmentOffset = vLensOffset + local * vPointSize / max(uBufferHeight, 1.0);
    float shadow = uLensRadius > .00001 ? smoothstep(uLensRadius * .96, uLensRadius * .98, length(fragmentOffset)) : 1.0;
    // Split color gently outwards at screen edges, within the existing sprites.
    float chroma = dot(local, vEdgeDirection) * .18 * vEdgeStrength;
    vec3 starColor = tint * vec3(1.0 + chroma, 1.0, 1.0 - chroma);
    starColor = mix(starColor, vec3(1.4, 1.45, 1.6) * (1.0 + vHighlight), core * vHighlight * .85);
    vec3 hue = mix(vec3(.025, .50, 1.0), vec3(.68, .07, 1.0), vAccentHue);
    vec3 brightColor = mix(hue * .48, vec3(1.0, .97, 1.0), smoothstep(.35, .85, core));
    starColor = mix(starColor, brightColor, brightStar);
    float bloom = (vBloomScale - 1.0) * exp(-radius2 * 3.6) * (1.0 - smoothstep(.6, 1.0, radius2));
    vec3 bloomColor = mix(mix(vec3(.06, .64, 1.0), vec3(.64, .22, 1.0), vAccentHue), hue, brightStar);
    vec3 emitted = starColor * mix(3.0, 1.5, vGlow) * (1.5 * vAccentGain) * coverage * mix(.75, 2.5, vTrail);
    gl_FragColor = vec4((emitted + bloomColor * bloom * .48) * shadow * vTwinkle * mix(1.0, 0.0, uEnvironment), 1.0);
  }
`;function B(e,t,u,m=1.5,ee){let _=t,b=navigator,x=v(d(o(),navigator.hardwareConcurrency||4,b.deviceMemory??8)),S=x.tier,oe=x.tier!==`low`,D=p(),le=we(),P=()=>{},F=new N({alpha:!0,antialias:!1,powerPreference:`low-power`}),z=[],B=e=>(z.push(e),e),V=0,H=1,U=1,W=0,ke=0,Ae=!1,je=!0,Me=f(`desktop`),Ne=0,Pe=!1,Fe=!1,G=r(!1,0),Ie,Le,Re={yaw:0,pitch:0},ze=0,Be=0,K={x:.5,y:.5,proximity:0},Ve=.5,He=.5,Ue=0,We=0,Ge=0,Ke=window.matchMedia(`(hover: hover) and (pointer: fine)`),q=()=>{Re={yaw:0,pitch:0},Ue=0,K.proximity=0},qe=e=>{if(e.pointerType!==`mouse`||!Ke.matches||e.buttons!==0){q();return}Re=I(e.clientX,e.clientY,H,U,_.sensitivity),K=L(e.clientX,e.clientY,H,U,H<=768?.58:_.x/100,H<=768?.22:_.y/100),We<.005&&(Ve=K.x,He=K.y),Ue=1},Je=()=>{document.visibilityState!==`visible`&&(Me.clear(),q(),x.reset(),D.reset()),Qe()},Ye=e=>{e.preventDefault(),u()},Xe=e=>{let t=e.detail,i=r(t?.active,t?.progress);i.active&&!G.active&&(S=x.tier,oe=x.tier!==`low`),G=i,n(je,G)?Qe():(cancelAnimationFrame(V),V=0)},Ze=()=>{Ae||(Ae=!0,Me.clear(),cancelAnimationFrame(V),Ie?.disconnect(),Le?.disconnect(),document.removeEventListener(`visibilitychange`,Je),window.removeEventListener(`yien:cinematic-progress`,Xe),window.removeEventListener(`pointermove`,qe),window.removeEventListener(`pointerdown`,q),window.removeEventListener(`pointerup`,qe),window.removeEventListener(`pointercancel`,q),window.removeEventListener(`blur`,q),document.documentElement.removeEventListener(`pointerleave`,q),F.domElement.removeEventListener(`webglcontextlost`,Ye),z.forEach(e=>e.dispose()),F.dispose(),F.domElement.remove())};function Qe(){!Ae&&n(je,G)&&document.visibilityState===`visible`&&!V&&(D.reset(),x.reset(),V=requestAnimationFrame(et))}let $e=()=>{};function et(e){if(V=0,Ae||!n(je,G)||document.visibilityState!==`visible`){Me.clear();return}let t=D.tick(e);if(t!==null){let e=Math.min(t/1e3,.05);t&&x.sample(t,G.active?S:`high`)&&P(),$e(e)}V=requestAnimationFrame(et)}try{F.setPixelRatio(Math.min(window.devicePixelRatio||1,m)),F.domElement.setAttribute(`aria-hidden`,`true`),e.appendChild(F.domElement);let n=new k,o=new se(45,1,.1,700),d=18427,f=()=>(d=Math.imul(d,1664525)+1013904223>>>0,d/4294967296);for(let e=0;e<25e4;e++)f();let p=new Float32Array(15e4),v=new Float32Array(15e4),b=new Float32Array(5e4),S=new Float32Array(5e4);for(let e=0;e<5e4;e++){let t=f()*Math.PI*2,n=Math.acos(1-2*f()),r=.15+f()*.35,i=e%1e3,a=i<7?2:+(i<307),o=a===2?120:a===1?240:430;S[e]=a,p.set([Math.sin(n)*Math.cos(t)*o,Math.cos(n)*o,Math.sin(n)*Math.sin(t)*o],e*3),v.set([r*.82,r*.88,r],e*3),b[e]=f()}let N=Se(5e4),I=B(new j);I.setAttribute(`position`,new A(p,3)),I.setAttribute(`color`,new A(v,3)),I.setAttribute(`mote`,new A(b,1)),I.setAttribute(`layer`,new A(S,1)),I.setAttribute(`accentGain`,new A(N,1));let L=B(new E({vertexShader:De,fragmentShader:Oe,uniforms:{pixelRatio:{value:1},uPointer:{value:new T(0,0)},uPointerStrength:{value:0},uAspect:{value:1},uLensCenter:{value:new T},uLensRadius:{value:0},uCinematic:{value:0},uProgress:{value:0},uTime:{value:0},uEntranceTravel:{value:0},uCompact:{value:0},uFlyby:{value:new T},uFlybyCenter:{value:new T},uBufferHeight:{value:1},uEnvironment:{value:0}},vertexColors:!0,transparent:!0,blending:2,depthWrite:!1}));n.add(new ue(I,L));let z=44e3,we=6e3,V=B(new j),Ae=new Float32Array(we),Ke=new Float32Array(we*3);for(let e=0;e<we;e++){Ae[e]=.81+b[z+e]*.18;for(let t=0;t<3;t++)Ke[e*3+t]=v[(z+e)*3+t]*.65}V.setAttribute(`position`,new A(p.subarray(z*3),3)),V.setAttribute(`color`,new A(Ke,3)),V.setAttribute(`mote`,new A(Ae,1)),V.setAttribute(`layer`,new A(new Float32Array(we),1)),V.setAttribute(`accentGain`,new A(N.subarray(z),1)),n.add(new ue(V,L));let et=new w(`#05070d`),tt=new w(`#010208`),nt=new w,rt=B(Ce(F)),it=B(be(F)),at=new de(-1,1,1,-1,0,1),ot=B(new ce(2,2)),st=new k,ct=()=>B(new pe(1,1,{depthBuffer:!1,stencilBuffer:!1})),J=xe(ct),lt=xe(ct),Y=J,ut=[[.5,.333],[.25,.667],[.75,.111],[.125,.444],[.625,.778],[.375,.222],[.875,.556],[.0625,.889]],dt=new k,ft=(e,t,n=!1)=>B(new E({vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:e,uniforms:t,transparent:n,depthTest:!1,depthWrite:!1})),pt=ft(ge,{uCur:{value:J.target.texture},uPrev:{value:J.read.texture},uAlpha:{value:1}}),mt=ft(_e,{uTex:{value:J.read.texture},uTexel:{value:new T(1,1)},uDecode:{value:1},uPack:{value:1},uThreshold:{value:.85}}),X=ft(ve,{uTex:{value:J.bloomA.texture},uStep:{value:new T}}),Z=ft(ye,{uScene:{value:J.read.texture},uBloom:{value:J.bloomA.texture},uGlow:{value:1},uOpacity:{value:1},uDiveFocus:{value:new T(.5,.5)},uDiveZoom:{value:1},uDiveTurn:{value:0},uDiveCenter:{value:0},uDiveAspect:{value:1},uEntrance:{value:new T(0,1)}},!0),ht=new O(ot,pt);dt.add(ht);let gt=(e,t)=>{ht.material=e,F.setRenderTarget(t),F.render(dt,at)},Q={uRes:{value:new T(1,1)},uCamPos:{value:new C},uRight:{value:new C},uUp:{value:new C},uFwd:{value:new C},uTanHalf:{value:Math.tan(21*Math.PI/180)},uFocus:{value:new T(.65,.52)},uSkyR:{value:36},uDiskIn:{value:3},uDiskOut:{value:15},uThick:{value:.26},uDensity:{value:1},uSpin:{value:.06*Math.PI*2},uWind:{value:new fe},uGrain:{value:.48},uBright:{value:1},uDoppler:{value:.35},uHot:{value:new w(`#FFF3DE`)},uMid:{value:new w(`#FF9838`)},uCool:{value:new w(`#8E3A0B`)},uEncode:{value:1},uJitter:{value:new T},uSeed:{value:0},uSteps:{value:ie[x.tier].steps}},_t=B(new E({vertexShader:`void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:R,uniforms:Q,depthTest:!1,depthWrite:!1}));st.add(new O(ot,_t));let vt=new k;vt.add(new O(ot,Z));let yt=new C,bt=new C,xt=new C,$=new T(.65,.52),St=new T(.5,.5),Ct=24,wt=-1/0,Tt=0,Et=0,Dt=0,Ot=0,kt=!1,At=null,jt=r(!0,c),Mt=()=>{o.setViewOffset(H,U,(.5-_.x/100)*H,(.5-_.y/100)*U,H,U)};function Nt(e){_=e,Mt(),I.setDrawRange(0,Math.min(e.stars,ie[x.tier].stars)),V.setDrawRange(0,h(x.tier,e.stars)),$.set(H<=768?.58:e.x/100,H<=768?.78:1-e.y/100),L.uniforms.uLensCenter.value.set($.x*2-1,$.y*2-1),q()}Nt(t),$e=e=>{W+=e,ke=g(ke,G.progress,e),G.active||(ke=G.progress);let t=r(G.active,ke);if(t.progress<.272-.035&&(kt=!0),t.active&&kt&&t.progress>=.272&&(kt=!1,At??=performance.now()),At!==null){let e=(performance.now()-At)/1e3;it.update(te(jt,e),W),e>=1.2&&(At=null)}ze=me(ze,Re.yaw,e),Be=me(Be,Re.pitch,e),Ve=me(Ve,K.x,e),He=me(He,K.y,e),We=me(We,Ue,e),Ge=me(Ge,K.proximity,e),L.uniforms.uPointer.value.set(Ve*2-1,1-He*2);let c=s(t.progress);L.uniforms.uPointerStrength.value=We*c;let u=i(t),d=ae(t),f=re(ee?.progress??1);Z.uniforms.uEntrance.value.set(f.holeY,f.scale),L.uniforms.uEntranceTravel.value=ee?f.travel:0;let p=$,m=l(t),h=oe&&G.active&&t.progress<.272,v=H<=768?65:42,y=v+(h?m.fov-42:0),b=h?m.distance:24;Q.uTanHalf.value=Math.tan(y*Math.PI/360),Q.uFocus.value.lerpVectors(p,St,h?m.center:0);let S=he(24,v),C=Math.min(.98,p.y+S*.32),w=a(t);L.uniforms.uFlyby.value.set(w.approach,w.trail),L.uniforms.uFlybyCenter.value.set(M.lerp(p.x*2-1,0,d.center),M.lerp(C*2-1,0,d.center));let se=We*M.smoothstep(t.progress,.32,.42)*(1-M.smoothstep(t.progress,.88,.97)),ce=(Ve-.5)*.6*se,T=(.5-He)*.4*se,E=L.uniforms.uFlybyCenter.value,D=rt.update(t.active?t.progress:0,e,E,ce,T);Me.publish(t.active,t.progress,D.travel,D.velocity,E.x,E.y,32,0,ce,T),Z.uniforms.uDiveFocus.value.set(p.x,C),Z.uniforms.uDiveZoom.value=h?1:d.zoom,Z.uniforms.uDiveTurn.value=(h?0:d.turn)+.035*(1-f.rise),Z.uniforms.uDiveCenter.value=h?0:d.center,Z.uniforms.uDiveAspect.value=H/U,Z.uniforms.uOpacity.value=(h?1:u)*f.opacity,L.uniforms.uCinematic.value=t.active&&t.progress<.26?1:0,L.uniforms.uEnvironment.value=t.active?M.smoothstep(t.progress,.26,.4):0,L.uniforms.uProgress.value=t.progress,L.uniforms.uTime.value=W,L.uniforms.uLensCenter.value.set(M.lerp(p.x*2-1,0,d.center),M.lerp(p.y*2-1,0,d.center)+f.holeY*2);let O=t.active?1-M.smoothstep(t.progress,.2,.29):1,k=b>2.7?Math.min(1.4,he(b,y)):1.4;L.uniforms.uLensRadius.value=(h?k:S*u*d.zoom)*O*f.scale*f.opacity;let A=ze*c,ue=Be*c,j=M.degToRad(A),N=M.degToRad(-5.5+ue);o.position.set(Math.sin(j)*Math.cos(N),Math.sin(N),Math.cos(j)*Math.cos(N)).multiplyScalar(_.distance),o.lookAt(yt);let de=!oe&&u>0&&(c>0||Tt!==0||Et!==0||Dt!==0);if(G.active&&!h&&!de&&(oe||J.frames>0||u<=0)){F.setRenderTarget(null),F.setClearColor(nt.lerpColors(et,tt,M.smoothstep(t.progress,.26,.4)),1),F.autoClear=!0,t.progress<.4?F.render(n,o):F.clear(),!oe&&u>0&&J.frames>0&&(Z.uniforms.uOpacity.value=u*f.opacity,F.autoClear=!1,F.render(vt,at)),rt.render(),it.render(),F.autoClear=!0;return}let fe=Ge*c,pe=Math.abs(b-Ct)>b*5e-4;Ct=b,pe&&(wt=W);let P=h&&W-wt<Ee?lt:J;P!==Y&&(Y=P,Y.reset());let I=ie[x.tier],{bloomA:R,bloomB:ge}=Y,_e=Math.abs(A-Tt)+Math.abs(ue-Et)>.02,ve=_e||Math.abs(fe-Dt)>.018||Math.abs(t.progress-Ot)>1e-4,ye=le.tick(e,Y.frames===0||pe||ve||(ee?.progress??1)<1);if(ye!==null){Tt=A,Et=ue,Dt=fe,Ot=t.progress,Q.uBright.value=1+fe*.18,Q.uThick.value=.26*(1+fe*.08);let e=Math.cos(N),n=Q.uCamPos.value.set(b*e*Math.cos(j),b*Math.sin(N),b*e*Math.sin(j)),r=Q.uFwd.value.copy(n).normalize().negate();bt.set(r.z,0,-r.x).normalize(),xt.crossVectors(bt,r);let i=M.degToRad(-20)+(h?m.roll:0),a=Math.cos(i),o=Math.sin(i);Q.uRight.value.copy(bt).multiplyScalar(a).addScaledVector(xt,o),Q.uUp.value.copy(bt).multiplyScalar(-o).addScaledVector(xt,a);let s=W/46%1,c=(s+.5)%1;Q.uWind.value.set(s*46,c*46,Math.abs(2*s-1),Q.uSpin.value*W*.05),Q.uRes.value.set(Y.width,Y.height),mt.uniforms.uTexel.value.set(1/Y.width,1/Y.height);let l=ut[Y.frames%ut.length];Q.uJitter.value.set(l[0]-.5,l[1]-.5),Q.uSeed.value=Y.frames%64*17.13,F.setRenderTarget(Y.target),F.setClearColor(0,0),F.render(st,at),pt.uniforms.uCur.value=Y.target.texture,pt.uniforms.uPrev.value=Y.read.texture;let u=pe?.65:_e?.4:.14;if(pt.uniforms.uAlpha.value=Y.frames===0?1:ne(u,ye),gt(pt,Y.write),Y.advance(),I.bloom){mt.uniforms.uTex.value=Y.read.texture,gt(mt,R);let e=R.width,t=R.height;X.uniforms.uTex.value=R.texture,X.uniforms.uStep.value.set(1/e,0),gt(X,ge),X.uniforms.uTex.value=ge.texture,X.uniforms.uStep.value.set(0,1/t),gt(X,R),x.tier===`high`&&(X.uniforms.uTex.value=R.texture,X.uniforms.uStep.value.set(2.6/e,0),gt(X,ge),X.uniforms.uTex.value=ge.texture,X.uniforms.uStep.value.set(0,2.6/t),gt(X,R))}}Z.uniforms.uGlow.value=+!!I.bloom,Z.uniforms.uScene.value=Y.read.texture,Z.uniforms.uBloom.value=R.texture,F.setRenderTarget(null),F.setClearColor(`#05070d`,1),F.autoClear=!0,F.render(n,o),F.autoClear=!1,F.render(vt,at),h&&rt.render(),it.render(),F.autoClear=!0,!Pe&&!Fe&&++Ne>=8&&(Pe=!0,ee?.onReady())};let Pt=()=>{H=Math.max(1,e.clientWidth),U=Math.max(1,e.clientHeight),Mt();let t=ie[x.tier];e.dataset.quality=x.tier,F.setPixelRatio(Math.min(window.devicePixelRatio||1,m,t.dpr)),F.setSize(H,U,!1),rt.resize(H,U,x.tier),it.resize(H,U),I.setDrawRange(0,Math.min(_.stars,t.stars)),V.setDrawRange(0,h(x.tier,_.stars)),Q.uSteps.value=t.steps,L.uniforms.pixelRatio.value=F.getPixelRatio(),L.uniforms.uAspect.value=H/U,L.uniforms.uCompact.value=+(H<=640||H/U<1.2);let{width:n,height:r}=y(H,U,x.tier,F.getPixelRatio());J.resize(n,r),lt.resize(n*Te,r*Te);let i=H<=768;Q.uTanHalf.value=Math.tan((i?65:42)*Math.PI/360),$.set(i?.58:_.x/100,i?.78:1-_.y/100),Q.uFocus.value.copy($),L.uniforms.uLensCenter.value.set($.x*2-1,$.y*2-1),L.uniforms.uLensRadius.value=he(24,i?65:42),L.uniforms.uBufferHeight.value=U*F.getPixelRatio()};P=Pt,Le=new ResizeObserver(Pt),Le.observe(e);let Ft=document.getElementById(`top`);Ft&&(Ie=new IntersectionObserver(([e])=>{je=e.isIntersecting,!je&&!G.active&&(q(),x.reset(),D.reset()),Qe()}),Ie.observe(Ft));let It=document.getElementById(`cinematic`);return G=r(It?.dataset.active,It?.dataset.progress),window.addEventListener(`yien:cinematic-progress`,Xe),document.addEventListener(`visibilitychange`,Je),window.addEventListener(`pointermove`,qe,{passive:!0}),window.addEventListener(`pointerdown`,q,{passive:!0}),window.addEventListener(`pointerup`,qe,{passive:!0}),window.addEventListener(`pointercancel`,q,{passive:!0}),window.addEventListener(`blur`,q),document.documentElement.addEventListener(`pointerleave`,q),F.domElement.addEventListener(`webglcontextlost`,Ye),F.debug.onShaderError=()=>{Fe=!0,u()},Pt(),Qe(),{update:Nt,dispose:Ze}}catch(e){throw Ze(),e}}var V=t();function H({interactive:e=!0,onFailure:t,opening:n}){let[r,i]=(0,P.useState)(()=>({...F})),[a,o]=(0,P.useState)(!1),[s,c]=(0,P.useState)(()=>window.matchMedia(`(prefers-reduced-motion: reduce)`).matches),l=(0,P.useRef)(null),u=(0,P.useRef)(null),d=(0,P.useRef)(r);return d.current=r,(0,P.useEffect)(()=>{let e=window.matchMedia(`(prefers-reduced-motion: reduce)`),t=()=>c(e.matches);return e.addEventListener(`change`,t),()=>e.removeEventListener(`change`,t)},[]),(0,P.useEffect)(()=>{if(!e||s||a||!l.current)return;let r=()=>{o(!0),t?.()};try{u.current=B(l.current,d.current,r,1.5,n)}catch{r()}return()=>{u.current?.dispose(),u.current=null}},[e,s,a,t,n]),(0,P.useEffect)(()=>{u.current?.update(r)},[r,!1]),(0,V.jsxs)(V.Fragment,{children:[e&&!a&&!s?(0,V.jsxs)(`div`,{className:`site-bg black-hole-wallpaper`,"aria-hidden":`true`,"data-mode":`live`,children:[(0,V.jsx)(`div`,{ref:l,className:`black-hole-stage`}),(0,V.jsx)(`div`,{className:`black-hole-dimmer`,style:{opacity:r.dimming/100}}),(0,V.jsx)(`div`,{className:`site-bg-vignette`})]}):(0,V.jsx)(b,{}),null]})}export{H as SiteBackground};