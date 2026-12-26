/**
 * Tens of thousands of dots, each with its own way and its own hour. A dot leaves `a` and lands on `b` between two moments
 * of one clock; all of them can also gather in a second arrangement, `c`. The graphics card works out where each one is, so
 * a frame costs the browser one call however many there are. Without WebGL 2 the same sums run here, on a plain canvas.
 */
export interface Dots {
  n: number;
  /** x and y of every dot, in pixels of the page. */
  a: Float32Array; b: Float32Array; c: Float32Array;
  /** When it leaves and when it lands. It is not seen before it leaves. */
  when: Float32Array;
  /** The dots stand in the order in which they land, and all fly equally long: only those on their way are then asked for a tail. */
  inOrder?: boolean;
  /** Red, green, blue, 0 to 255, and how clearly it is seen. */
  tone: Uint8Array;
}
export interface Look {
  now: number;
  /** 0: at `b`. 1: at `c`. */
  gather: number;
  /** Width of a dot at `b` and at `c`. */
  size: readonly [number, number];
  /** How high its way bends, in parts of its length. */
  lift: number;
  /** It falls instead of flying: slow at first, fast at the end. */
  fall?: boolean;
  /** So long after it landed it still glows. */
  glow: number;
  /** A tail, by how much of the clock it is behind. */
  tail?: number;
}

const TAIL = 5;
const VERTEX = `#version 300 es
in vec2 a_a; in vec2 a_b; in vec2 a_c; in vec2 a_when; in vec4 a_tone; in float a_on;
uniform vec2 u_page; uniform vec4 u_look; uniform vec4 u_more; uniform float u_px; uniform float u_ghost;
out vec4 v_tone; out float v_side;
float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  float now = u_look.x - u_ghost * u_more.z;
  float t = clamp((now - a_when.x) / max(a_when.y - a_when.x, 1e-5), 0.0, 1.0);
  bool flies = now >= a_when.x && t < 1.0;
  if (now < a_when.x || (u_ghost > 0.0 && (!flies || u_look.y > 0.0))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; return; }
  float e = u_more.y > 0.5 ? t * t : t * t * (3.0 - 2.0 * t);
  vec2 p = mix(a_a, a_b, e);
  p.y -= u_look.w * distance(a_a, a_b) * 4.0 * e * (1.0 - e);
  float g = clamp(u_look.y * 1.4 - hash(float(gl_VertexID)) * 0.4, 0.0, 1.0);
  g = g < 0.5 ? 4.0 * g * g * g : 1.0 - pow(2.0 - 2.0 * g, 3.0) / 2.0;
  p = mix(p, a_c, g);
  float fresh = flies ? 0.6 : max(0.0, 1.0 - (now - a_when.y) / max(u_more.x, 1e-5));
  float side = mix(u_look.z, u_more.w, g) * (1.0 + fresh * 0.9) * (1.0 - u_ghost * 0.12) * u_px;
  v_side = max(side, 1.0);
  v_tone = vec4(mix(a_tone.rgb, vec3(1.0), flies ? 0.0 : fresh * 0.25), a_tone.a * mix(0.1, 1.0, a_on) * min(side, 1.0) * (1.0 - u_ghost * 0.17));
  gl_PointSize = v_side + 1.0;
  gl_Position = vec4((p / u_page * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 v_tone; in float v_side; out vec4 seen;
void main() {
  float d = length(gl_PointCoord - 0.5) * (v_side + 1.0) - v_side * 0.5;
  float a = v_tone.a * (v_side < 2.5 ? 1.0 : 1.0 - smoothstep(-0.5, 0.5, d));
  seen = vec4(v_tone.rgb * a, a);
}`;

const NAMES = ['a_a', 'a_b', 'a_c', 'a_when', 'a_tone', 'a_on'] as const;

export class DotPainter {
  private gl: WebGL2RenderingContext | null;
  private flat: CanvasRenderingContext2D | null = null;
  private at: Record<string, WebGLUniformLocation | null> = {};
  private program: WebGLProgram | null = null;
  private buffers: Partial<Record<(typeof NAMES)[number], WebGLBuffer>> = {};
  private page = { w: 1, h: 1, px: 1 };
  private look: Look | null = null;
  private dots: Dots | null = null;
  private on: Uint8Array | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    this.gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (this.gl) {
      canvas.addEventListener('webglcontextlost', this.lost);
      canvas.addEventListener('webglcontextrestored', this.back);
      this.start(this.gl);
    } else this.flat = canvas.getContext('2d');
  }
  private lost = (e: Event): void => { e.preventDefault(); this.program = null; };
  private back = (): void => {
    if (!this.gl) return;
    this.buffers = {};
    this.start(this.gl);
    if (this.dots) this.set(this.dots, this.on);
    if (this.look) this.draw(this.look);
  };

  private start(gl: WebGL2RenderingContext): void {
    const program = gl.createProgram()!;
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'no program');
    gl.useProgram(program);
    for (const name of ['u_page', 'u_look', 'u_more', 'u_px', 'u_ghost']) this.at[name] = gl.getUniformLocation(program, name);
    gl.bindVertexArray(gl.createVertexArray());
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.program = program;
  }

  private fill(name: (typeof NAMES)[number], data: Float32Array | Uint8Array, width: number): void {
    const { gl, program } = this;
    if (!gl || !program) return;
    const buffer = (this.buffers[name] ??= gl.createBuffer()!);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    if (data instanceof Uint8Array) gl.vertexAttribPointer(at, width, gl.UNSIGNED_BYTE, width > 1, 0, 0);
    else gl.vertexAttribPointer(at, width, gl.FLOAT, false, 0, 0);
  }

  set(dots: Dots, on: Uint8Array | null = null): void {
    this.dots = dots;
    this.fill('a_a', dots.a, 2);
    this.fill('a_b', dots.b, 2);
    this.fill('a_c', dots.c, 2);
    this.fill('a_when', dots.when, 2);
    this.fill('a_tone', dots.tone, 4);
    this.light(on);
  }
  /** Which dots are meant (1); the others grow pale. Null: all. */
  light(on: Uint8Array | null): void {
    this.on = on;
    if (this.dots) this.fill('a_on', on ?? new Uint8Array(this.dots.n).fill(1), 1);
  }

  resize(w: number, h: number): void {
    const px = Math.min(2, window.devicePixelRatio || 1, 4_096 / Math.max(w, h));
    if (w === this.page.w && h === this.page.h && px === this.page.px) return;
    this.page = { w, h, px };
    this.canvas.width = Math.round(w * px);
    this.canvas.height = Math.round(h * px);
    this.gl?.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  draw(look: Look): void {
    this.look = look;
    const { gl, at, page, dots } = this;
    if (!dots) return;
    if (!gl) { this.drawFlat(look); return; }
    if (!this.program) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(at.u_page!, page.w, page.h);
    gl.uniform4f(at.u_look!, look.now, look.gather, look.size[0], look.lift);
    gl.uniform4f(at.u_more!, look.glow, look.fall ? 1 : 0, look.tail ?? 0, look.size[1]);
    gl.uniform1f(at.u_px!, page.px);
    for (let ghost = look.tail ? TAIL : 0; ghost >= 0; ghost -= 1) {
      const then = look.now - ghost * (look.tail ?? 0);
      const to = dots.inOrder ? firstAfter(dots.when, 0, then) : dots.n;
      const from = dots.inOrder && ghost > 0 ? firstAfter(dots.when, 1, then) : 0;
      if (to <= from) continue;
      gl.uniform1f(at.u_ghost!, ghost);
      gl.drawArrays(gl.POINTS, from, to - from);
    }
  }

  private drawFlat(look: Look): void {
    const { flat: g, dots, page, on } = this;
    if (!g || !dots) return;
    g.setTransform(page.px, 0, 0, page.px, 0, 0);
    g.clearRect(0, 0, page.w, page.h);
    const side = look.size[0] + (look.size[1] - look.size[0]) * look.gather;
    for (let i = 0; i < dots.n; i += 1) {
      const p = placeOf(dots, i, look);
      if (!p) continue;
      g.globalAlpha = (dots.tone[i * 4 + 3]! / 255) * (on && !on[i] ? 0.1 : 1);
      g.fillStyle = `rgb(${dots.tone[i * 4]},${dots.tone[i * 4 + 1]},${dots.tone[i * 4 + 2]})`;
      g.fillRect(p[0] - side / 2, p[1] - side / 2, side, side);
    }
  }

  close(): void {
    const { gl } = this;
    this.canvas.removeEventListener('webglcontextlost', this.lost);
    this.canvas.removeEventListener('webglcontextrestored', this.back);
    if (!gl) return;
    for (const b of Object.values(this.buffers)) gl.deleteBuffer(b);
    gl.deleteProgram(this.program);
    this.dots = null;
  }
}

/** The first dot that leaves (0) or lands (1) after a moment. */
function firstAfter(when: Float32Array, which: 0 | 1, now: number): number {
  let [low, high] = [0, when.length / 2];
  while (low < high) {
    const mid = (low + high) >> 1;
    if (when[mid * 2 + which]! > now) high = mid; else low = mid + 1;
  }
  return low;
}

/** Where a dot is, for the finger. Null before it leaves. Between two arrangements it counts as in the nearer one. */
export function placeOf(d: Dots, i: number, look: Look): [number, number] | null {
  const [from, to] = [d.when[i * 2]!, d.when[i * 2 + 1]!];
  if (look.now < from) return null;
  if (look.gather > 0.5) return [d.c[i * 2]!, d.c[i * 2 + 1]!];
  const t = Math.min(1, (look.now - from) / Math.max(to - from, 1e-5));
  const e = look.fall ? t * t : t * t * (3 - 2 * t);
  const [ax, ay, bx, by] = [d.a[i * 2]!, d.a[i * 2 + 1]!, d.b[i * 2]!, d.b[i * 2 + 1]!];
  return [ax + (bx - ax) * e, ay + (by - ay) * e - look.lift * Math.hypot(bx - ax, by - ay) * 4 * e * (1 - e)];
}

/** The dot under a point, or the nearest one within reach. */
export function dotAt(d: Dots, look: Look, x: number, y: number, reach: number, on: Uint8Array | null = null): number | null {
  let best: number | null = null;
  let least = reach * reach;
  for (let i = 0; i < d.n; i += 1) {
    if (on && !on[i]) continue;
    const p = placeOf(d, i, look);
    if (!p) continue;
    const far = (p[0] - x) ** 2 + (p[1] - y) ** 2;
    if (far < least) { least = far; best = i; }
  }
  return best;
}
