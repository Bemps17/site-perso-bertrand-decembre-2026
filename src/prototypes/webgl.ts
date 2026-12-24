/** Un shader plein cadre, sans three : un triangle, des uniformes. */
export type Dessin = { gl: WebGLRenderingContext; place: (nom: string) => WebGLUniformLocation | null; tracer: () => void };

const SOMMET = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

export function creerDessin(toile: HTMLCanvasElement, fragment: string, options?: WebGLContextAttributes): Dessin | null {
  const gl = toile.getContext("webgl", { antialias: false, depth: false, powerPreference: "high-performance", ...options });
  if (!gl) return null;
  const programme = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, SOMMET], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(programme, s);
  }
  gl.bindAttribLocation(programme, 0, "p");
  gl.linkProgram(programme);
  if (!gl.getProgramParameter(programme, gl.LINK_STATUS)) return null;
  gl.useProgram(programme);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const places = new Map<string, WebGLUniformLocation | null>();
  return {
    gl,
    place: (nom) => {
      if (!places.has(nom)) places.set(nom, gl.getUniformLocation(programme, nom));
      return places.get(nom)!;
    },
    tracer: () => gl.drawArrays(gl.TRIANGLES, 0, 3),
  };
}
