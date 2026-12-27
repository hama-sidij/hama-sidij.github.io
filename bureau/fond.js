// Fond d'écran animé du Mac : des dunes de soie au crépuscule. Un petit shader, dessiné dans le canvas #wall.
const VS = 'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;varying vec2 u;uniform float t;uniform vec2 m;uniform float px;uniform float v;uniform vec3 as;
float h(float x,float i){float s=t*(.05+.012*i);return .74-.15*i+(.085+.012*i)*sin(x*(2.1+.35*i)+i*2.3+s)+.035*sin(x*(4.7-.4*i)-s*1.7+i*4.1)+.02*(m.x-.5)*(i+1.)*sin(x*3.+i);}
float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float x=as.x+u.x*as.y,y=u.y;
 vec3 c=mix(vec3(1.,.55,.40),vec3(.55,.27,.62),smoothstep(.56,.76,y));c=mix(c,vec3(.10,.10,.34),smoothstep(.70,1.,y));
 float so=distance(vec2((x-.72)*as.z/as.y,y),vec2(0.,.70));c+=vec3(1.,.62,.36)*exp(-so*so*26.)*.55;c=mix(c,vec3(1.,.93,.80),1.-smoothstep(.0615,.0635,so));
 vec2 g=floor(u*vec2(130.*as.z,130.));float e=step(.9965,r(g));vec2 f=fract(u*vec2(130.*as.z,130.))-.5;c+=e*(1.-smoothstep(.0,.22,length(f)))*smoothstep(.78,.95,y)*(.5+.5*sin(t*1.4+r(g+3.)*40.));
 for(int k=0;k<5;k++){float i=float(k),q=h(x,i),d=q-y,p=(h(x+.004,i)-q)/.004,D=max(d,0.);
  vec3 a=k==0?vec3(.86,.37,.42):k==1?vec3(.55,.24,.56):k==2?vec3(.25,.22,.62):k==3?vec3(.07,.27,.60):vec3(.03,.36,.52);
  vec3 b=k==0?vec3(.42,.17,.45):k==1?vec3(.21,.12,.43):k==2?vec3(.06,.08,.36):k==3?vec3(.015,.08,.30):vec3(.01,.09,.22);
  float pli=.5+.5*sin(d*(34.-3.*i)+x*(6.+i)+p*3.+t*.12+i);
  float l=clamp(.52-p*.75+pli*.16*exp(-D*5.),0.,1.);
  vec3 z=mix(b,a,l*exp(-D*2.6));
  z+=mix(vec3(1.,.66,.45),vec3(.55,.85,1.),i/4.)*exp(-D*95.)*(.32+.4*(1.-smoothstep(-.5,.15,p)));
  z+=vec3(.45,.6,1.)*.16*exp(-dot(u-m,u-m)*16.);
  c=mix(c,z,smoothstep(0.,px*1.6,d));}
 if(v>1.5){c=1.-(1.-c)*(1.-vec3(.50,.30,.26)*(.55+.45*y));c=mix(c,vec3(dot(c,vec3(.33))),.08);}else if(v>.5){float l=dot(c,vec3(.35,.45,.2));c=vec3(l*.42,l*.78,l*1.15)+vec3(.0,.015,.075);}
 c+=(r(u*vec2(971.,613.))-.5)*.012;gl_FragColor=vec4(c,1.);}`;
export function creerFond(cv, petit, debout) {   // debout : le fond d'un téléphone
  cv.width = debout ? 840 : petit ? 1280 : 2048; cv.height = debout ? 1820 : petit ? 800 : 1280;
  const g = cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
  if (!g) {   // sans WebGL : un dégradé fixe dans les mêmes couleurs
    const c = cv.getContext('2d'), d = c.createLinearGradient(0, 0, 0, cv.height);
    [['#1a1a57', 0], ['#8c459e', .3], ['#ff8c66', .45], ['#40389e', .6], ['#083a66', 1]].forEach(([k, s]) => d.addColorStop(s, k)); c.fillStyle = d; c.fillRect(0, 0, cv.width, cv.height); return () => {};
  }
  const p = g.createProgram(); for (const [T, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(T); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(p, o); }
  g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); g.viewport(0, 0, cv.width, cv.height);
  const U = n => g.getUniformLocation(p, n), ut = U('t'), um = U('m'), uv = U('v'); g.uniform1f(U('px'), 1 / cv.height); g.uniform3f(U('as'), debout ? .42 : 0, debout ? .45 : 1, cv.width / cv.height);
  return (t, mx = .5, my = .5, v = 0) => { g.uniform1f(uv, v); g.uniform1f(ut, t); g.uniform2f(um, mx, my); g.drawArrays(g.TRIANGLES, 0, 3); };
}
