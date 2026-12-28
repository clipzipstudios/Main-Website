import { useEffect, useRef, useState } from "react";

/* Hero background drawn live with WebGL: coloured light moving behind ribbed glass.
   If WebGL is unavailable nothing is rendered and the CSS .hero-fallback shows. */

/* ── Easy things to change ── */
const SPEED = 1;            // 0.5 = half speed, 2 = double
const RIBS = 24;            // number of glass ribs across a 16:9 screen
const START_TIME = 25;      // which moment of the animation the page opens on
const MAX_PIXELS = 2_200_000; // drawing size limit, keeps phones and 4K screens smooth

const VERTEX = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uSize;
uniform float uTime;
uniform float uRibs;

/* Brightness of the light behind the glass, 0 to 1.
   narrow is 1 on a wide screen and smaller on a phone, so the lights stay in view */
float light(vec2 p, float t, float narrow) {
  vec2 c1 = vec2(0.50 * narrow * sin(t * 0.17), 0.22 * cos(t * 0.23));
  vec2 c2 = vec2(0.75 * narrow * cos(t * 0.13 + 1.0), 0.40 * sin(t * 0.19 + 2.0));
  float r1 = length((p - c1) * vec2(1.0, 0.8));
  float r2 = length((p - c2) * vec2(0.9, 1.0));

  float v = 0.55 * sin(r1 * 6.4 - t * 0.50 + 1.2)
          + 0.45 * sin(r2 * 5.0 + t * 0.34)
          + 0.30 * sin(p.x * 1.7 - p.y * 2.3 + t * 0.27);

  /* Fine water-like rings that swell and fade every so often */
  float swell = smoothstep(0.35, 1.0, sin(t * 0.21 - 0.6));
  v += 0.42 * swell * sin(r2 * 30.0 - t * 2.0) * exp(-r2 * 3.2);

  /* Keep the left side calmer, where the headline sits */
  v -= 0.42 * narrow * (1.0 - smoothstep(-0.75, 0.35, p.x / narrow));
  v += 0.16;

  /* A phone sees less of the picture at once, so soften its light-to-dark swings */
  v = mix(0.18, v, 0.55 + 0.45 * narrow);

  return smoothstep(-0.62, 1.42, v);
}

/* Black, royal blue, pink, amber, yellow, pale yellow */
vec3 palette(float x) {
  vec3 c = mix(vec3(0.0), vec3(0.165, 0.265, 0.640), smoothstep(0.02, 0.30, x));
  c = mix(c, vec3(0.835, 0.520, 0.600), smoothstep(0.30, 0.50, x));
  c = mix(c, vec3(0.965, 0.690, 0.330), smoothstep(0.48, 0.60, x));
  c = mix(c, vec3(0.985, 0.860, 0.130), smoothstep(0.58, 0.72, x));
  return mix(c, vec3(0.925, 0.880, 0.500), smoothstep(0.80, 1.0, x));
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  /* Fit a 16:9 picture over the screen, like object-fit: cover */
  float unit = max(uSize.y, uSize.x * 0.5625);
  vec2 p = (gl_FragCoord.xy - 0.5 * uSize) / unit;

  float width = 1.77778 / uRibs;
  float rib = floor(p.x / width);
  float u = p.x / width - rib;

  /* Each rib is a lens: it squeezes a wide slice of the light into its own width */
  float lens = (u - 0.5) * (0.75 + 0.5 * u);
  float x = (rib + 0.5) * width + lens * width * 6.0;

  vec3 col = palette(light(vec2(x, p.y), uTime, uSize.x / unit / 1.77778));

  /* Rib shading: soft shadow on both sides and a faint glint on the seam */
  float px = unit * width;
  float edge = min(u, 1.0 - u) * px;
  col *= 0.80 + 0.20 * smoothstep(0.0, 0.16, u);
  col *= 0.55 + 0.45 * smoothstep(0.0, 0.07, 1.0 - u);
  col += 0.045 * (1.0 - smoothstep(0.0, 1.5, edge));

  /* A pinch of noise hides colour banding in the dark areas */
  col += (hash(gl_FragCoord.xy) - 0.5) / 160.0;
  gl_FragColor = vec4(col, 1.0);
}`;

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  if (!gl.isContextLost()) console.warn("Hero background shader failed:", gl.getProgramInfoLog(program));
  gl.deleteProgram(program);
  return null;
}

export default function HeroCanvas({ still }: { still: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(START_TIME);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    const program = gl && createProgram(gl);
    if (!gl || !program) { setFailed(true); return; }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program);
    const uSize = gl.getUniformLocation(program, "uSize");
    const uTime = gl.getUniformLocation(program, "uTime");
    gl.uniform1f(gl.getUniformLocation(program, "uRibs"), RIBS);

    let frame = 0;
    let last = 0;
    let onScreen = true;

    const draw = () => {
      gl.uniform1f(uTime, timeRef.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now: number) => {
      /* Cap the step so the picture doesn't jump after a pause */
      if (last) timeRef.current += Math.min((now - last) / 1000, 0.1) * SPEED;
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };
    /* Only animate while the hero can actually be seen */
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!still && onScreen && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (w * h)));
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uSize, canvas.width, canvas.height);
      draw();
    };
    const lost = () => { cancelAnimationFrame(frame); setFailed(true); };

    const sizes = new ResizeObserver(resize);
    const views = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update(); });
    resize();
    update();
    sizes.observe(canvas);
    views.observe(canvas);
    document.addEventListener("visibilitychange", update);
    canvas.addEventListener("webglcontextlost", lost);

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      document.removeEventListener("visibilitychange", update);
      canvas.removeEventListener("webglcontextlost", lost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [still]);

  if (failed) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}
    />
  );
}
