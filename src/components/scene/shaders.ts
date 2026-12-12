export const mountainVertex = /* glsl */ `
varying vec3 vTerrain;
varying float vTouch;
uniform float uNight, uTime, uProgress, uWind, uDpr, uActive;
uniform vec2 uPointer, uVelocity, uResolution;
uniform sampler2D uCloth;
attribute float aSeed, aLight;
varying float vAlpha;
varying vec3 vColor;
// Palette des Dashboards: ice, azure, lilac, sand, ember.
const vec3 ICE = vec3(.73,.83,1.), AZURE = vec3(.3,.42,1.), SAND = vec3(.98,.86,.68), EMBER = vec3(1.,.5,.3);
// Der Gipfel sitzt bei jeder Fensterbreite rechts neben der Schrift, mobil darunter.
vec4 project(vec3 p) {
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(p,1.);
  bool narrow = uResolution.x <= 700.;
  float aspect = uResolution.x / max(1.,uResolution.y);
  clip.x = clip.x * aspect * (narrow ? 1.47 : 1.25) + clip.w * (narrow ? .39 : .46);
  clip.y = clip.y * (narrow ? .83 : 1.39) - clip.w * (narrow ? .52 : .105);
  return clip;
}
void main() {
  vec3 p = position;
  vec4 original = project(p);
  vec2 screen = original.xy / original.w;
  float local = texture2D(uCloth,clamp(screen*.5+.5,0.,1.)).r;
  // Coherent lift: the stored height at each location settles independently.
  p.y += local*.36;
  vTouch = local;
  vTerrain = p;
  p.z += local*.16;
  #ifdef SURFACE
  gl_Position = project(p);
  return;
  #endif
  vec3 scatter=vec3(sin(aSeed*731.),cos(aSeed*517.),sin(aSeed*931.+2.));
  float wave = sin(p.x*.8+p.z*1.3-uTime*2.);
  float wind=uWind*.35*smoothstep(.02,.3,uProgress)*(1.-smoothstep(.7,.98,uProgress));
  p.x += wind*(scatter.x*.3+wave*.16);
  // Keep ordinary scroll shear mostly horizontal; the strong lift belongs to breakup.
  p.y += wind*(.055+aSeed*.10)+abs(wind)*scatter.y*.035;
  p.z += wind*scatter.z*.3;
  // The first few wheel steps lift the terrain as a quiet gesture, followed
  // by a broad, individual particle breakup band.
  float prelift = smoothstep(.008,.20,uProgress);
  p.y += prelift*(.08 + aSeed*.10);
  p.x += prelift*sin(aSeed*24.)*.045;
  float earlySmear = smoothstep(.0,.11,uProgress);
  p += earlySmear*scatter*(.10 + aSeed*.14);
  float depart = smoothstep(aSeed*.06+.06,aSeed*.10+.92,uProgress);
  float force = depart*depart*(.78+.22*aSeed);
  p.x += force*(scatter.x*6.2+position.x*.24);
  p.y += force*(8.5+aSeed*10.5) + sin(depart*5.+aSeed*9.)*depart*.35;
  p.z += force*scatter.z*3.4;
  gl_Position = project(p);
  gl_Position.z -= .001;
  float summit = smoothstep(-1.55,1.95,position.y);
  gl_PointSize = (1.15 + 1.25*aLight + local*1.5)*uDpr;
  vAlpha = (.06 + aLight*.94) * (1.-smoothstep(5.8,8.,abs(position.x)))
    * (.42+summit*.68+local*.7) * (1.-smoothstep(.55+aSeed*.12,.88,uProgress));
  vec3 light = mix(SAND, ICE, uNight);
  vColor = mix(mix(ICE, light, summit), light*1.3, local);
}`;
export const surfaceFragment = /* glsl */ `
varying vec3 vTerrain;
varying float vTouch;
uniform float uProgress, uNight, uTime;
void main() {
  // Streiflicht, Schiefer im Schatten und Höhenlinien in der Gipfelfarbe.
  vec3 n = normalize(cross(dFdx(vTerrain), dFdy(vTerrain)));
  float h = vTerrain.y;
  float high = smoothstep(-1.45, 1.8, h);
  float sun = max(0., dot(n, normalize(vec3(.74, .62, -.26))));
  float snow = smoothstep(.18,.84, sun + .24 * high);
  vec3 ice = vec3(.73,.83,1.), ember = vec3(1.,.54,.36);
  vec3 light = mix(ember, ice, uNight);
  vec3 shade = mix(vec3(.036,.039,.06), vec3(.20,.26,.43), high * (.65 + .35*n.y));
  vec3 color = mix(shade, mix(light*.65, mix(vec3(1.,.91,.76),ice,uNight), snow),
      snow*(.09 + .89*high));
  float elevation = h * 19.;
  float band = abs(fract(elevation) - .5);
  float line = 1.-smoothstep(.0, .07 + min(.42, fwidth(elevation)), band);
  float glow = pow(.5+.5*cos(4.*h-uTime*.65), 5.);
  color += mix(ice, light, high)*line*(.14 + glow*.13 + vTouch*.7);
  color += vTouch*light*.23;
  float fade = (1.-smoothstep(.036, .20, uProgress)) * (1.-smoothstep(3.,4.95,vTerrain.z));
  if (fade < .002) discard;
  gl_FragColor = vec4(color, fade);
}`;
export const particleFragment = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;
void main() {
  float d = length(gl_PointCoord-.5);
  float shape = 1.-smoothstep(.16,.5,d);
  if(d>.5) discard;
  gl_FragColor = vec4(vColor,shape*vAlpha);
}`;
export const earthVertex = /* glsl */ `
uniform float uTime,uReveal,uDpr,uActive;
uniform vec2 uResolution;
uniform vec3 uTrail[8];
attribute float aSeed,aLight;
varying float vAlpha;
varying vec3 vColor;
const vec3 ICE = vec3(.73,.83,1.), AZURE = vec3(.3,.42,1.), LILAC = vec3(.66,.6,1.), SAND = vec3(.98,.88,.72);
void main() {
  float group = fract(sin(floor(position.x*6.)*12.9898+floor(position.y*7.)*78.233+floor(position.z*6.)*31.7)*43758.5453);
  float visible = smoothstep(group*.65,group*.65+.28,uReveal);
  vec3 p=position*(1.+(1.-visible)*.11);
  vec4 mv = modelViewMatrix*vec4(p,1.);
  vec4 projected = projectionMatrix*mv;
  vec2 screen=projected.xy/projected.w;
  float light=0.;
  for(int i=0;i<8;i++) {
    vec2 d=(screen-uTrail[i].xy)*vec2(uResolution.x/uResolution.y,1.);
    float organic = 1.+.19*sin(p.y*23.+uTime*1.3)*sin(p.x*17.-uTime);
    light += exp(-dot(d,d)*30.*organic)*uTrail[i].z*(1.-float(i)*.085)*.28;
  }
  vec3 normal=normalize(mat3(modelViewMatrix)*normalize(position));
  float front=smoothstep(-.05,.25,normal.z);
  float sun=.34+.66*max(0.,dot(normal,normalize(vec3(-.65,.65,.8))));
  float scan=pow(max(0.,sin(p.y*13.+p.x*7.-uTime*.7)),18.)*.11;
  float land=step(.2,aLight);
  float contours=pow(.5+.5*sin(p.y*24.+sin(p.x*8.+p.z*6.)*2.),5.);
  float ocean=.044+light*(.09+contours*.22)*(.7+aSeed*.3);
  float landLight=aLight*(sun*1.1+light*1.4+scan)+.012;
  vAlpha=mix(ocean,landLight,land)*visible*front;
  // Dieselbe Sonne wie hinter dem Berg: Tagseite sandfarben, Dämmerungszone lila,
  // Nachtseite azur. Der Lichtkegel der Maus färbt eisblau, das Meer bleibt kühl.
  float day=smoothstep(.45,.95,sun);
  vec3 lit=mix(mix(AZURE,LILAC,smoothstep(.3,.55,sun)),SAND,day);
  vColor=mix(mix(AZURE*.9+.1,ICE,contours),mix(lit,ICE*1.1,clamp(light*1.6,0.,1.)),land);
  gl_Position=projected;
  gl_PointSize=(1.25+aSeed*.95)*uDpr*(.9+light*.25);
}`;
