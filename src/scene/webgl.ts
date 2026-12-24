/** Un shader plein cadre, sans three : un triangle, des uniformes. */
export type Dessin = { gl: WebGL2RenderingContext; place: (nom: string) => WebGLUniformLocation | null; tracer: () => void };

/** Charge une image dans l'unité `rang` et la relie à son uniforme. L'image se répète en miroir, sans couture. */
export async function poserImage({ gl, place }: Dessin, nom: string, adresse: string, rang: number): Promise<number> {
  const reponse = await fetch(adresse);
  if (!reponse.ok) throw new Error(`Image absente : ${adresse}`);
  const image = await createImageBitmap(await reponse.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
  gl.activeTexture(gl.TEXTURE0 + rang);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  gl.uniform1i(place(nom), rang);
  const rapport = image.width / image.height;
  image.close();
  return rapport;
}

const SOMMET = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

export function creerDessin(toile: HTMLCanvasElement, fragment: string, alpha = false): Dessin | null {
  const gl = toile.getContext("webgl2", { antialias: false, alpha, depth: false, powerPreference: "high-performance" });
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
