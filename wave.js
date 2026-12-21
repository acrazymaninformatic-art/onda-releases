/* The wave: two threads of light inside glass tubes, drawn by a small shader. No libraries, nothing to download. */
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FRAG = `precision highp float;
uniform vec2 size;uniform float time,beat,scale;uniform vec3 one,two;uniform vec4 path;
// path: height at the left, height at the right, swing, waves across
float base(float x){float k=smoothstep(path.y<.6?.36:.12,.8,x/size.x);return mix(path.x,path.y,k)*size.y;}
float swing(float x){float u=x/size.x;return path.z*size.y*(.62+.38*sin(u*3.1+time*.23))*(1.+beat*.22);}
float turn(float x){return x/size.x*path.w*6.2832-time*.55;}
float line(float x,float s){return base(x)+swing(x)*sin(turn(x)+s);}
vec4 tube(vec2 q,float s,vec3 col,float R){
  float x=q.x;
  for(int i=0;i<4;i++){float f=line(x,s),g=(line(x+1.,s)-line(x-1.,s))*.5;x-=((x-q.x)+(f-q.y)*g)/(1.+g*g)*.8;}
  vec2 v=q-vec2(x,line(x,s));
  float d=length(v),side=sign(v.y);
  float n=clamp(d/R,0.,1.),body=1.-smoothstep(R-1.2,R+.6,d);
  float rim=pow(n,5.)*.55+pow(n,18.)*.5;
  float r=R*(.34+.05*beat),core=1.-smoothstep(r-1.2,r+1.2,d);
  float run=pow(.5+.5*sin(x/size.x*9.-time*1.7+s),6.);
  vec3 lit=mix(col,vec3(1.,.95,.86),.18+.5*run*(.35+beat*.65)+.25*(1.-d/r));
  vec3 c=vec3(.62,.8,.86)*rim*(side<0.?1.:.62);
  // the lamp above, seen in the glass
  float shine=exp(-pow((v.y/R+.62)*7.,2.))*(.35+.65*pow(.5+.5*sin(x/size.x*23.+s*2.+time*.3),3.));
  c+=vec3(1.)*shine*.75*body;
  c+=col*(.16*(1.-n))*body;
  c=mix(c,lit,core);
  float glow=exp(-max(d-r,0.)/(R*1.25))*(.3+.35*beat+.2*run);
  float a=max(core,body*(.16+rim*.8+shine*.7));
  return vec4(c*max(body,core)+col*glow*(1.-core),a);}
void main(){
  vec2 q=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  vec2 u=q/size;
  vec3 ink=vec3(.043,.051,.063);
  float l=length((u-vec2(.02,.95))*vec2(1.15,1.05)),r=length((u-vec2(1.,.12))*vec2(1.05,.95));
  vec3 c=ink+one*.34*pow(max(0.,1.-l),1.8)*(1.+beat*.25)+two*.3*pow(max(0.,1.-r),1.8);
  float R=scale,z=cos(turn(q.x));
  vec4 a=tube(q,0.,one,R),b=tube(q,3.1416,two,R);
  vec4 back=z>0.?b:a,front=z>0.?a:b;
  c=c*(1.-back.a*.8)+back.rgb;
  c=c*(1.-front.a*.86)+front.rgb;
  float edge=smoothstep(1.,.84,u.y);
  c=mix(ink,c,edge);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;
  gl_FragColor=vec4(c,1.);}`

/** Draws on `canvas`. `beat()` gives 0..1; the return value sets the colour (0..1 rgb) and stops or resumes it. */
export function wave(canvas, { beat, still }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram()
  gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG))
  gl.bindAttribLocation(prog, 0, 'p')
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const at = (n) => gl.getUniformLocation(prog, n)
  const U = Object.fromEntries(['size', 'time', 'beat', 'scale', 'one', 'two', 'path'].map((n) => [n, at(n)]))
  let one = [0.94, 0.45, 0.17], want = one, time = 2.2, last = 0, raf = 0, seen = true, soft = 0
  let dpr = Math.min(1.5, devicePixelRatio || 1), slow = 0, frames = 0
  let two = [0.37, 0.82, 0.87], wantTwo = two
  function size() {
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    gl.viewport(0, 0, w, h)
    const wide = canvas.clientWidth > 860
    gl.uniform2f(U.size, w, h)
    gl.uniform1f(U.scale, (wide ? Math.min(34, canvas.clientWidth * 0.021) : 19) * dpr)
    // on a wide screen it passes under the words and rises behind the phone; on a narrow one it crosses behind the phone
    if (wide) gl.uniform4f(U.path, 0.9, 0.44, 0.1, 1.45)
    else gl.uniform4f(U.path, 0.7, 0.74, 0.07, 0.95)
  }
  function draw() {
    const k = still ? 1 : 0.08
    one = one.map((v, i) => v + (want[i] - v) * k)
    two = two.map((v, i) => v + (wantTwo[i] - v) * k)
    gl.uniform1f(U.time, time)
    gl.uniform1f(U.beat, soft)
    gl.uniform3fv(U.one, one)
    gl.uniform3fv(U.two, two)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    const b = beat()
    soft += (b - soft) * (b > soft ? 0.5 : 0.12)
    time += dt * (1 + soft * 1.6)
    draw()
    // a slow graphics chip gets fewer pixels, not fewer frames
    if (++frames > 20 && frames < 200) { if (dt > 0.03) slow++; if (slow > 24 && dpr > 0.6) { dpr *= 0.7; slow = 0; size() } }
    raf = requestAnimationFrame(loop)
  }
  const go = () => { cancelAnimationFrame(raf); if (seen && !document.hidden && !still) { last = performance.now(); raf = requestAnimationFrame(loop) } }
  new ResizeObserver(() => { size(); draw() }).observe(canvas)
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go() }).observe(canvas)
  document.addEventListener('visibilitychange', go)
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); canvas.hidden = true })
  size(); draw(); go()
  return { colour(a, b) { want = a; wantTwo = b; if (still) draw() } }
}
