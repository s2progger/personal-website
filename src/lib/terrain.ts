const vertex = `
attribute vec3 point;
attribute vec2 ink;
uniform vec2 pointer;
uniform float time, scale, mobile, transition;
varying float alpha;
void main(){
  float z = point.z;
  float x = point.x;
  float y = point.y;
  float wave = sin(x*15.+z*7.+time)*.006 + cos(z*16.-time*.7+x*7.)*.005;
  float bend = (sin(x*24.+z*8.+time)+cos(z*18.+time)) * transition;
  x += (z-.37)*pointer.x*.035 + wave*.32 + bend*.017;
  y += wave + pointer.y*(z-.37)*.054 + bend*.065;
  x = mix(x, (x-.32)*1.46, mobile);
  y = mix(y, y*.88-.015, mobile);
  vec2 delta = vec2((x-.5)*2.,(y-.5)*-2.) - pointer*vec2(1.,-1.);
  float focus = exp(-dot(delta,delta)*16.);
  y -= focus*.017*sin(time*2.+z*6.);
  gl_Position = vec4(x*2.-1.,1.-y*2.,0.,1.);
  gl_PointSize = ink.x * scale * (1.+focus*.2);
  alpha = ink.y * (1.-transition*.74) * (1.-mobile*smoothstep(.83,1.,y));
}`;

const fragment = `
precision mediump float;
varying float alpha;
void main() {
  float d = length(gl_PointCoord-.5);
  gl_FragColor = vec4(.045, .225, 1., alpha * (1.-smoothstep(.28,.5,d)));
}`;

export function start(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl", { antialias: false, alpha: true, depth: false });
  if (!context || !window.Worker) return;
  const gl = context;
  const program = gl.createProgram()!;
  function addShader(type: number, source: string) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  addShader(gl.VERTEX_SHADER, vertex);
  addShader(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const [name, count, offset] of [
    ["point", 3, 0],
    ["ink", 2, 12],
  ] as const) {
    const index = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, count, gl.FLOAT, false, 20, offset);
  }
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const scale = uniform("scale"),
    mobile = uniform("mobile"),
    time = uniform("time");
  const position = uniform("pointer"),
    change = uniform("transition");
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const button = document.querySelector<HTMLButtonElement>("#motion")!;
  const shuffle = document.querySelector<HTMLButtonElement>("#shuffle")!;
  const pointer = { x: 0, y: 0 };
  const terrain = new Worker(new URL("./terrain.worker.ts", import.meta.url), { type: "module" });
  let loading = false;
  let seed = 5,
    size = 0,
    paused = media.matches,
    visible = true,
    elapsed = 0;
  let x = 0,
    y = 0,
    previous = 0,
    frame = 0,
    mixing = 0,
    next: Float32Array | null = null;
  function upload(data: Float32Array) {
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    size = data.length / 5;
  }
  function request() {
    if (!frame && visible && size) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    if (!paused && !next && !mixing && now - previous < 30) return request();
    const delta = Math.min(50, now - previous);
    previous = now;
    if (!paused) {
      x += (pointer.x - x) * 0.055;
      y += (pointer.y - y) * 0.055;
      elapsed += delta * 0.00062;
    }
    if (next || mixing) {
      mixing = Math.max(0, Math.min(1, mixing + (delta * (next ? 1 : -1)) / 400));
      if (mixing === 1 && next) {
        upload(next);
        next = null;
      }
    }
    gl.uniform1f(time, elapsed);
    gl.uniform1f(change, mixing * mixing * (3 - 2 * mixing));
    gl.uniform2f(position, x, y);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, size);
    if (!canvas.hasAttribute("data-ready")) {
      canvas.setAttribute("data-ready", "");
      button.parentElement!.hidden = false;
    }
    if (!loading && !next && !mixing) shuffle.removeAttribute("aria-busy");
    if (!paused || next || mixing) request();
  }
  function toggle(pause: boolean) {
    paused = pause;
    button.classList.toggle("paused", pause);
    button.setAttribute("aria-label", pause ? "Play terrain animation" : "Pause terrain animation");
    request();
  }
  button.addEventListener("click", () => toggle(!paused));
  shuffle.addEventListener("click", () => {
    if (shuffle.hasAttribute("aria-busy")) return;
    shuffle.setAttribute("aria-busy", "true");
    loading = true;
    terrain.postMessage(++seed);
  });
  terrain.onmessage = ({ data }: MessageEvent<Float32Array>) => {
    loading = false;
    if (!size || paused || media.matches) {
      upload(data);
      mixing = 0;
      next = null;
    } else next = data;
    request();
  };
  canvas.addEventListener("webglcontextlost", () => {
    visible = false;
    canvas.removeAttribute("data-ready");
    button.parentElement!.hidden = true;
    terrain.terminate();
  });
  media.addEventListener("change", () => toggle(media.matches));
  document.addEventListener("pointermove", (event) => {
    pointer.x = (event.clientX / innerWidth) * 2 - 1;
    pointer.y = (event.clientY / innerHeight) * 2 - 1;
  });
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(scale, Math.max(0.66, canvas.clientWidth / 1440) * ratio);
    gl.uniform1f(mobile, Number(matchMedia("(max-width:720px)").matches));
    request();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  }).observe(canvas);
  terrain.postMessage(seed);
  toggle(paused);
}
