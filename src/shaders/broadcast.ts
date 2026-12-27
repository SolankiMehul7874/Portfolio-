// Convex phosphor surface. Map the picture only to the inner part of its
// atlas quadrant, keeping neighboring channels out of the texture footprint.
export const glassVertex = `
varying vec2 vUv;
void main(){
  vUv = uv;
  vec3 p = position;
  vec2 q = 2.0 * uv - 1.0;
  p.z += .042 * (1.0 - q.x*q.x) * (1.0 - q.y*q.y);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`

export const glassFragment = `
uniform sampler2D atlas;
uniform bool preview;
uniform float channel, time, gain, tune;
varying vec2 vUv;
float rand(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * .1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec3 bars(vec2 uv) {
  float i = floor(clamp(uv.x, 0., .999)*7.);
  vec3 b = vec3(1.-mod(floor(i/2.),2.), 1.-step(4.,i), 1.-mod(i,2.));
  if(uv.y < .21) b = uv.x < .55 ? vec3(.06,.07,.12) : vec3(.08);
  if(uv.y < .21 && uv.x > .16 && uv.x < .34) b = vec3(1.);
  if(uv.y < .21 && uv.x > .34 && uv.x < .47) b = vec3(.25,.08,.6);
  return b;
}
void main(){
  vec2 q = vUv*2.-1.;
  vec2 rim = abs(q) - vec2(.84,.83);
  float edge = length(max(rim,0.)) - .16 + .022 * dot(q,q);
  if(edge > 0.) discard;
  float tick = floor(time*26.);
  vec2 uv = vUv + q * .018 * dot(q,q);
  float band = smoothstep(.95,1.,sin(uv.y*14. + time*2.1));
  float snow = rand(floor(uv * vec2(320.,230.)) + tick);
  float tear = step(.978, rand(vec2(tick, channel))) * band;
  uv.x += .035 * tear + tune * .08 * (rand(vec2(floor(uv.y*28.),tick))-.5);
  vec3 col;
  if(preview) {
    col = texture2D(atlas, clamp(uv,0.,1.)).rgb;
  } else if(channel < 4.) {
    vec2 tile = vec2(mod(channel,2.), 1.-floor(channel*.5));
    vec2 st = (tile + clamp(uv,.012,.988))*.5;
    vec2 shift = vec2(.0015 + tear*.009,0.);
    col = vec3(texture2D(atlas, st+shift).r,texture2D(atlas,st).g,texture2D(atlas,st-shift).b);
  } else if (channel < 5.) {
    col = bars(uv);
  } else {
    col = vec3(.17 + snow*.65 + .12*rand(vec2(tick,floor(uv.y*45.))));
  }
  col = mix(col,vec3(snow),tune*.55);
  float scan = .92 + .08*sin(gl_FragCoord.y*2.5 + time*2.);
  float sweep = smoothstep(.94,1.,sin(uv.y*6.28 - time*2.));
  col = preview ? col * mix(1.,scan,.26) + (snow-.5)*.017 : col*scan + (snow-.5)*.09 + sweep*.04;
  col += vec3(.085,.095,.11)*pow(vUv.y,4.);
  col *= (1.09 - .145*dot(q,q)) * gain;
  gl_FragColor = vec4(col * (1. - smoothstep(-.035,0.,edge)),1.);
}`

export const haloFragment = `
uniform vec3 tint;
uniform float strength;
varying vec2 vUv;
void main(){
  float r = length(vUv-.5);
  gl_FragColor = vec4(tint, strength * pow(max(0.,1.-r*2.),3.));
}`
