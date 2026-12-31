/**
 * Prints pictures in halftone: the darker the grey, the larger the dots of ink over the flat colours. The dots grow in when a picture
 * comes into view, shrink under the cursor like under a lamp, and a wave runs through them where someone presses.
 * One WebGL context draws every picture, and nothing is drawn while nothing changes.
 */
const vertex = `
attribute vec2 place;
varying vec2 at;
void main() { at = place; gl_Position = vec4(place * 2.0 - 1.0, 0.0, 1.0); }`;

const fragment = `
precision highp float;
varying vec2 at;
uniform sampler2D flat_, tone;
uniform vec2 size, crop, cursor, press;
uniform float gap, sharp, grown, lamp, wave;
void main() {
  vec2 spot = vec2(at.x, 1.0 - at.y) * size;
  vec2 from = (at - 0.5) * crop + 0.5;
  float ink = 1.0 - texture2D(tone, from).r;
  ink *= smoothstep(0.0, 0.5, grown * 1.5 - length(at - 0.5) * 1.4);
  ink *= 1.0 - 0.8 * lamp * exp(-dot(spot - cursor, spot - cursor) / 3600.0);
  float ring = (length(spot - press) - wave) / 26.0;
  ink += wave > 0.0 ? 0.3 * exp(-ring * ring) * exp(-wave / 260.0) : 0.0;
  vec2 turn = vec2(spot.x + spot.y, spot.x - spot.y) * 6.28318 / (gap * 1.41421);
  float screen = 0.5 + 0.25 * (cos(turn.x) + cos(turn.y));
  float edge = 1.6 / (gap * sharp);
  float dot_ = smoothstep(-edge, edge, ink - 1.0 + screen);
  gl_FragColor = vec4(mix(texture2D(flat_, from).rgb, vec3(0.09), dot_), 1.0);
}`;

export function print(pictures: Iterable<HTMLElement>) {
  const press = document.createElement('canvas');
  const gl = press.getContext('webgl', { preserveDrawingBuffer: true });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'place'), 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = Object.fromEntries(['flat_', 'tone', 'size', 'crop', 'cursor', 'press', 'gap', 'sharp', 'grown', 'lamp', 'wave'].map((name) => [name, uniform(name)]));
  gl.uniform1i(at.flat_!, 0);
  gl.uniform1i(at.tone!, 1);

  const load = (image: HTMLImageElement) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return texture;
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const start = (picture: HTMLElement, images: HTMLImageElement[]) => {
    const textures = images.map(load);
    const ratio = images[0]!.naturalWidth / images[0]!.naturalHeight;
    const canvas = document.createElement('canvas');
    const paper = canvas.getContext('2d')!;
    const sharp = Math.min(devicePixelRatio, 2);
    let [width, height] = [0, 0];
    let cursor = { x: 0, y: 0 };
    let pressed = { x: 0, y: 0, when: -1e4 };
    let shown = calm ? -1e4 : Infinity;
    let lamp = 0;
    let hovering = false;
    let frame = 0;

    const draw = (now: number) => {
      frame = 0;
      if (!width) return;
      const grown = Math.min(1, Math.max(0, (now - shown) / 1100));
      const goal = hovering ? 1 : 0;
      lamp = Math.abs(goal - lamp) < 0.01 ? goal : lamp + (goal - lamp) * 0.16;
      const wave = (now - pressed.when) * 0.6;
      const waving = wave < 900;
      // The shared canvas only ever grows, because a new size clears it
      if (press.width < canvas.width) press.width = canvas.width;
      if (press.height < canvas.height) press.height = canvas.height;
      gl.viewport(0, 0, canvas.width, canvas.height);
      textures.forEach((texture, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, texture);
      });
      const wide = width / height / ratio;
      gl.uniform2f(at.size!, width, height);
      gl.uniform2f(at.crop!, Math.min(1, wide), Math.min(1, 1 / wide));
      gl.uniform2f(at.cursor!, cursor.x, cursor.y);
      gl.uniform2f(at.press!, pressed.x, pressed.y);
      gl.uniform1f(at.gap!, Math.min(7, 3.6 + width / 300));
      gl.uniform1f(at.sharp!, sharp);
      gl.uniform1f(at.grown!, 1.3 * (1 - (1 - grown) ** 2));
      gl.uniform1f(at.lamp!, lamp);
      gl.uniform1f(at.wave!, waving ? Math.max(wave, 0.01) : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      paper.drawImage(press, 0, press.height - canvas.height, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
      if ((grown < 1 && shown < Infinity) || lamp !== goal || waving) ask();
    };
    const ask = () => {
      frame ||= requestAnimationFrame(draw);
    };

    picture.append(canvas);
    picture.classList.add('dotted');
    new ResizeObserver(() => {
      width = picture.clientWidth;
      height = picture.clientHeight;
      canvas.width = Math.round(width * sharp);
      canvas.height = Math.round(height * sharp);
      cancelAnimationFrame(frame);
      draw(performance.now());
    }).observe(picture);
    if (calm) return;
    new IntersectionObserver(
      ([entry], observer) => {
        if (!entry!.isIntersecting) return;
        observer.disconnect();
        shown = performance.now();
        ask();
      },
      { rootMargin: '0px 0px -12%' },
    ).observe(picture);

    const point = ({ clientX, clientY }: PointerEvent) => {
      const box = picture.getBoundingClientRect();
      return { x: clientX - box.left, y: clientY - box.top };
    };
    picture.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      cursor = point(event);
      hovering = true;
      ask();
    });
    picture.addEventListener('pointerleave', () => {
      hovering = false;
      ask();
    });
    picture.addEventListener('pointerdown', (event) => {
      pressed = { ...point(event), when: performance.now() };
      ask();
    });
  };

  for (const picture of pictures) {
    const images = [...picture.querySelectorAll('img')];
    Promise.all(images.map((image) => image.decode()))
      .then(() => start(picture, images))
      .catch(() => {}); // The two layers stay as they are
  }
}
