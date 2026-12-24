/** Paper that waves, lifts under the pointer, peels at a corner and rolls up. */
export const vertexShader = /* glsl */ `
  uniform float uTime, uStiff, uRoll, uPeel, uLift, uOffset;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying vec3 vNormalW, vView;

  // Wraps everything past an edge around a cylinder.
  vec3 wrap(vec3 p, vec2 dir, float edge, float radius) {
    float d = dot(p.xy, dir) - edge;
    if (d <= 0.0) return p;
    float angle = d / radius;
    float r = radius * (1.0 - 0.025 * min(angle, 14.0));
    p.xy += dir * (sin(angle) * r - d);
    p.z += (1.0 - cos(angle)) * r;
    return p;
  }

  vec3 paper(vec2 q) {
    float soft = 1.0 - uStiff;
    vec3 p = vec3(q, 0.0);
    p.z += soft * 0.022 * sin(q.x * 3.1 + uTime * 0.9) * (0.6 - q.y);
    p.z += soft * 0.016 * sin(q.y * 4.0 - uTime * 0.7 + q.x * 2.0);
    vec2 away = q - uPointer;
    p.z += soft * uLift * 0.085 * exp(-dot(away, away) * 9.0);
    p = wrap(p, normalize(vec2(1.0, -0.85)), mix(2.0, 0.83 - uPeel * 0.2, soft), 0.13);
    p = wrap(p, vec2(0.0, -1.0), mix(1.0, -0.62, uRoll), 0.09);
    return p;
  }

  void main() {
    vUv = uv;
    vec2 q = position.xy;
    float e = 0.012;
    vec3 p = paper(q);
    vec3 n = normalize(cross(paper(q + vec2(e, 0.0)) - p, paper(q + vec2(0.0, e)) - p));
    p += n * uOffset;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * n);
    vView = cameraPosition - world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;

/** What each printing plate leaves on the paper, and the finished screen. */
export const fragmentShader = /* glsl */ `
  #define PAPER 0
  #define YELLOW 1
  #define MAGENTA 2
  #define CYAN 3
  #define INK 4
  uniform sampler2D uPortrait, uLettering, uLabel;
  uniform float uButton, uScreen, uStiff, uLoose;
  varying vec2 vUv;
  varying vec3 vNormalW, vView;

  const float RATIO = 1.36;
  const vec3 ink = vec3(0.106, 0.165, 0.420);

  float box(vec2 p, vec2 half_, float radius) {
    vec2 d = abs(p) - half_ + radius;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - radius;
  }
  float fill(float d) { return clamp(0.5 - d / fwidth(d), 0.0, 1.0); }

  /** Halftone: dots on a turned grid, larger where the tone is darker. */
  float dots(vec2 p, float angle, float count, float dark) {
    float c = cos(angle), s = sin(angle);
    vec2 g = mat2(c, -s, s, c) * p * count * 6.28318;
    float wave = (cos(g.x) + cos(g.y)) * 0.25 + 0.5;
    float w = max(fwidth(wave), 0.02);
    return smoothstep(1.0 - dark - w, 1.0 - dark + w, wave) * step(0.03, dark);
  }

  vec4 portrait(vec2 p, vec2 from, float width) {
    vec2 q = (p - from) / vec2(width, width * 1.1386);
    vec2 inside = step(vec2(0.002), q) * step(q, vec2(0.998));
    return texture2D(uPortrait, q) * vec4(1.0, 1.0, 1.0, inside.x * inside.y);
  }

  float plate(vec2 p) {
    float field = fill(box(p - vec2(0.5, RATIO * 0.5), vec2(0.46, RATIO * 0.5 - 0.04), 0.0));
    vec4 face = portrait(p, vec2(0.12, 0.04), 0.76);
    float person = smoothstep(0.35, 0.65, face.a);
    float dark = 1.0 - face.r;
    #if PLATE == YELLOW
      return field * (1.0 - person);
    #elif PLATE == MAGENTA
      return field * (1.0 - person) * fill(length(p - vec2(0.5, 0.58)) - 0.34);
    #elif PLATE == CYAN
      return field * person * dots(p, 0.26, 62.0, clamp(dark * 0.95 - 0.12, 0.0, 0.62));
    #else
      float cover = person * dots(p, 0.785, 74.0, clamp(dark * 1.35 - 0.34, 0.0, 1.0));
      cover = max(cover, texture2D(uLettering, vUv).r);
      vec2 b = p - vec2(0.5, 0.165);
      b = mat2(0.9986, 0.0523, -0.0523, 0.9986) * b;
      float label = texture2D(uLabel, b / vec2(0.8, 0.16) + 0.5).r;
      float button = fill(box(b, vec2(0.4, 0.08), 0.0)) * step(p.x, uButton * 1.1);
      return field * mix(cover, 1.0 - label, button);
    #endif
  }

  vec3 screen(vec2 p) {
    vec3 color = vec3(1.0);
    float photo = fill(box(p - vec2(0.5, 0.945), vec2(0.4, 0.33), 0.03));
    vec4 face = portrait(p, vec2(0.07, 0.36), 0.86);
    vec3 tone = mix(ink, vec3(1.0), smoothstep(0.02, 0.95, face.r));
    vec3 card = mix(vec3(1.0, 0.851, 0.910), tone, face.a);
    color = mix(color, card, photo);
    float lines = fill(box(p - vec2(0.42, 0.52), vec2(0.32, 0.014), 0.014));
    lines = max(lines, fill(box(p - vec2(0.34, 0.455), vec2(0.24, 0.014), 0.014)));
    lines = max(lines, fill(box(p - vec2(0.38, 0.39), vec2(0.28, 0.014), 0.014)));
    color = mix(color, ink, lines);
    float edge = box(p - vec2(0.5, RATIO * 0.5), vec2(0.5, RATIO * 0.5), 0.085);
    return mix(color, ink, smoothstep(-0.03, -0.026, edge));
  }

  void main() {
    vec2 p = vUv * vec2(1.0, RATIO);
    float edge = box(p - vec2(0.5, RATIO * 0.5), vec2(0.5, RATIO * 0.5), 0.085 * uScreen);
    if (edge > 0.0) discard;

    vec3 n = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
    float light = dot(n, normalize(vec3(-0.35, 0.55, 0.9)));

    #if PLATE == PAPER
      vec3 color = vec3(1.0);
      if (!gl_FrontFacing) color = mix(vec3(0.90, 0.92, 0.95), ink, uScreen);
      else if (uScreen > 0.5) color = screen(p);
      float shade = mix(0.74, 1.06, smoothstep(0.35, 0.95, light));
      color *= mix(min(shade, 1.0), 1.0, uStiff * 0.75);
      // Glass catches a band of light as it turns.
      vec3 r = reflect(-normalize(vView), n);
      float band = p.x + p.y * 0.55 + r.x * 3.2;
      float sheen = smoothstep(0.0, 0.05, sin(band * 1.7)) * smoothstep(0.62, 0.55, sin(band * 1.7));
      if (gl_FrontFacing) color += uScreen * 0.05 * sheen;
      gl_FragColor = vec4(color, 1.0);
    #else
      if (!gl_FrontFacing) discard;
      // Ink multiplies what is under it. A loose plate also shows its own thin edge.
      float cover = plate(p);
      float rim = smoothstep(-0.007, -0.004, edge) * uLoose * 0.55;
      gl_FragColor = vec4(mix(vec3(1.0), TINT, max(cover, rim)), 1.0);
    #endif
  }`;

export const shadowFragment = /* glsl */ `
  uniform float uSoft, uStrength;
  varying vec2 vUv;
  void main() {
    vec2 d = abs(vUv * vec2(2.0, 2.72) - vec2(1.0, 1.36)) - vec2(0.5, 0.68);
    float distance_ = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
    float a = 1.0 - smoothstep(-uSoft, uSoft, distance_);
    gl_FragColor = vec4(0.106, 0.165, 0.42, a * uStrength);
  }`;
