/* Molten "lava lamp" ground — original shader, one WebGL context, fixed behind the page.
   Runs at reduced resolution, ~30fps, pauses when hidden; reduced motion = one still frame. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.className = 'lava-gl'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  // Phones run mediump at 16 bits, which flattens the noise to black: require highp, else keep the CSS glow.
  const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
  if (!hp || !hp.precision) return;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;
uniform vec2 r;uniform float t;uniform float k;uniform vec2 m;uniform float mi;
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r.xy;vec2 asp=vec2(r.x/r.y,1.);float port=step(r.x,r.y);vec2 p=uv*asp*mix(1.6,2.5,port);
 vec2 d=(uv-m)*asp;float fall=exp(-dot(d,d)*9.)*mi;
 p+=vec2(-d.y,d.x)*fall*2.2-d*fall*.8;
 float T=t*.045;
 vec2 q=vec2(fbm(p+vec2(0.,T)),fbm(p+vec2(5.2,1.3)-T*.8));
 vec2 w=vec2(fbm(p+3.5*q+vec2(1.7,9.2)+T*.6),fbm(p+3.5*q+vec2(8.3,2.8)-T*.5));
 float f=fbm(p+3.2*w)+mix(-.04,.03,port);
 float blob=smoothstep(.48,.82,f);
 float core=smoothstep(.70,.95,f);
 vec3 c=vec3(.016,.012,.012);
 c=mix(c,vec3(.24,.03,.01),smoothstep(.30,.62,f));
 c=mix(c,vec3(.95,.25,.06),blob*.85);
 c=mix(c,vec3(1.,.55,.22),core*.7);
 float cool=smoothstep(.55,.9,fbm(p*.7+w*1.4-T*.3))*(1.-blob);
 c=mix(c,vec3(.07,.12,.55),cool*.35);
 c+=vec3(1.,.42,.14)*fall*.32*(.4+blob);
 float vig=smoothstep(1.25,.25,length(uv-vec2(.45,.5)));
 c*=mix(.55,1.,vig);
 // portrait: keep the hero text side darker so the heading stays readable
 c*=mix(1.,mix(.34,1.,smoothstep(.15,.95,uv.x+abs(uv.y-.45)*.9)),port);
 gl_FragColor=vec4(c*k,1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs);
  if (!a || !b) return;
  const pr = gl.createProgram(); gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uK = gl.getUniformLocation(pr, 'k');
  const uM = gl.getUniformLocation(pr, 'm'), uMI = gl.getUniformLocation(pr, 'mi');
  let mx = .6, my = .5, tx = .6, ty = .5, mi = 0, ti = 0, lastMove = 0;
  addEventListener('pointermove', e => {
    const nx = e.clientX / innerWidth, ny = 1 - e.clientY / innerHeight;
    const v = Math.hypot(nx - tx, ny - ty);
    tx = nx; ty = ny; ti = Math.min(1, ti + v * 6 + .05); lastMove = performance.now(); go();
  }, { passive: true });
  const touch = matchMedia('(pointer: coarse)').matches;
  const SCALE = touch ? .32 : .42;
  let vw = innerWidth, vh = innerHeight, lastScroll = 0;
  // Lighter while the page moves, so scrolling gets the GPU first.
  const gap = now => now - lastScroll < 160 ? (touch ? 160 : 50) : (touch ? 50 : 33);
  function size() {
    const w = Math.max(1, Math.round(vw * SCALE)), h = Math.max(1, Math.round(vh * SCALE));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(uR, w, h);
  }
  const start = performance.now() - 40000 * Math.random();
  let last = 0, raf = 0, k = 1;
  const glow = () => {
    // strongest on the first screen, calmer further down so text stays readable
    const s = Math.min(1, scrollY / (innerHeight * .9));
    return 1 - s * .55;
  };
  function draw(now) {
    raf = 0;
    if (now - last < gap(now)) { raf = requestAnimationFrame(draw); return; }
    last = now;
    k += (glow() - k) * .12;
    gl.uniform1f(uT, (now - start) / 1000);
    gl.uniform1f(uK, k);
    if (now - lastMove > 140) ti *= .93;
    mx += (tx - mx) * .14; my += (ty - my) * .14; mi += (ti - mi) * .12;
    gl.uniform2f(uM, mx, my); gl.uniform1f(uMI, RM ? 0 : mi);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!RM && !document.hidden) raf = requestAnimationFrame(draw);
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
  document.body.prepend(cv);
  size();
  document.documentElement.classList.add('gl');
  addEventListener('resize', () => {
    // A phone's address bar sliding away fires resize on every scroll: ignore small height-only changes.
    if (innerWidth === vw && Math.abs(innerHeight - vh) < 180) return;
    vw = innerWidth; vh = innerHeight; size(); go();
  });
  addEventListener('scroll', () => { lastScroll = performance.now(); if (RM) { k = glow(); draw(performance.now() + 99); } }, { passive: true });
  document.addEventListener('visibilitychange', go);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); document.documentElement.classList.remove('gl'); cv.remove(); });
  if (RM) { k = glow(); draw(performance.now() + 99); } else go();
})();
