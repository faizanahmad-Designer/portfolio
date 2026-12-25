/* Molten "lava lamp" ground — original shader, one WebGL context, fixed behind the page.
   Runs at reduced resolution, ~30fps (also while scrolling), pauses when hidden; reduced motion = one still frame.
   Random values come from a small texture instead of being worked out four times per sample, and the size drops by itself on a phone that can't keep up. */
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
  const touch = matchMedia('(pointer: coarse)').matches;
  // phones skip the finest detail in the two layers where it can't be seen
  const fs = `precision highp float;
#define WARP ${touch ? 'soft' : 'fbm'}
uniform sampler2D s;uniform vec2 r;uniform float t;uniform float k;uniform vec2 m;uniform float mi;
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec4 c=texture2D(s,(i+.5)/256.);return mix(mix(c.r,c.g,f.x),mix(c.b,c.a,f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float soft(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v+.047;}
void main(){
 vec2 uv=gl_FragCoord.xy/r.xy;vec2 asp=vec2(r.x/r.y,1.);float port=step(r.x,r.y);vec2 p=uv*asp*mix(1.6,2.5,port);
 vec2 d=(uv-m)*asp;float fall=exp(-dot(d,d)*9.)*mi;
 p+=vec2(-d.y,d.x)*fall*2.2-d*fall*.8;
 float T=t*.045;
 vec2 q=vec2(WARP(p+vec2(0.,T)),WARP(p+vec2(5.2,1.3)-T*.8));
 vec2 w=vec2(fbm(p+3.5*q+vec2(1.7,9.2)+T*.6),fbm(p+3.5*q+vec2(8.3,2.8)-T*.5));
 float f=fbm(p+3.2*w)+mix(-.04,.03,port);
 float blob=smoothstep(.48,.82,f);
 float core=smoothstep(.70,.95,f);
 vec3 c=vec3(.016,.012,.012);
 c=mix(c,vec3(.24,.03,.01),smoothstep(.30,.62,f));
 c=mix(c,vec3(.95,.25,.06),blob*.85);
 c=mix(c,vec3(1.,.55,.22),core*.7);
 float cool=smoothstep(.55,.9,WARP(p*.7+w*1.4-T*.3))*(1.-blob);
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
  // each texel holds the random value of its own cell and of the three next to it
  {
    const N = 256, fr = x => x - Math.floor(x), H = new Uint8Array(N * N), px = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let a = fr(x * .1031), b = fr(y * .1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
      a += d; b += d; c += d; H[y * N + x] = fr((a + b) * c) * 255;
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const o = (y * N + x) * 4, X = (x + 1) % N, Y = (y + 1) % N * N;
      px[o] = H[y * N + x]; px[o + 1] = H[y * N + X]; px[o + 2] = H[Y + x]; px[o + 3] = H[Y + X];
    }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  }
  const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uK = gl.getUniformLocation(pr, 'k');
  const uM = gl.getUniformLocation(pr, 'm'), uMI = gl.getUniformLocation(pr, 'mi');
  let mx = .6, my = .5, tx = .6, ty = .5, mi = 0, ti = 0, lastMove = 0;
  addEventListener('pointermove', e => {
    const nx = e.clientX / innerWidth, ny = 1 - e.clientY / innerHeight;
    const v = Math.hypot(nx - tx, ny - ty);
    tx = nx; ty = ny; ti = Math.min(1, ti + v * 6 + .05); lastMove = performance.now(); go();
  }, { passive: true });
  let scale = touch ? .32 : .42, gap = touch ? 30 : 33, lastScroll = 0;
  let vw = innerWidth, vh = innerHeight;
  // Phones: if the page itself misses frames, draw a smaller picture, then draw less often. Never goes back up.
  let seen = 0, late = 0, prev = 0;
  const watch = now => {
    const d = now - prev; prev = now;
    if (!touch || d > 400) return;
    seen++; if (d > 27) late++;
    if (seen < 90) return;
    if (late > 30) { if (scale > .2) { scale *= .75; size(); } else gap = 47; }
    seen = late = 0;
  };
  function size() {
    const w = Math.max(1, Math.round(vw * scale)), h = Math.max(1, Math.round(vh * scale));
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
    raf = 0; watch(now);
    if (now - last < (!touch && now - lastScroll < 160 ? 50 : gap)) { raf = requestAnimationFrame(draw); return; }
    const dt = Math.min(200, now - last); last = now;
    k += (glow() - k) * (1 - Math.exp(-dt / 260));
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
