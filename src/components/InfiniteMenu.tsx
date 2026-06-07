import { FC, useRef, useState, useEffect } from "react";
import { mat4, quat, vec2, vec3 } from "gl-matrix";

const discVertShaderSource = `#version 300 es

uniform mat4 uWorldMatrix;
uniform mat4 uViewMatrix;
uniform mat4 uProjectionMatrix;
uniform vec3 uCameraPosition;
uniform vec4 uRotationAxisVelocity;

in vec3 aModelPosition;
in vec3 aModelNormal;
in vec2 aModelUvs;
in mat4 aInstanceMatrix;

out vec2 vUvs;
out float vAlpha;
flat out int vInstanceId;

#define PI 3.141593

void main() {
    vec4 worldPosition = uWorldMatrix * aInstanceMatrix * vec4(aModelPosition, 1.);
    vec3 centerPos = (uWorldMatrix * aInstanceMatrix * vec4(0., 0., 0., 1.)).xyz;
    float radius = length(centerPos.xyz);

    if (gl_VertexID > 0) {
        vec3 rotationAxis = uRotationAxisVelocity.xyz;
        float rotationVelocity = min(.15, uRotationAxisVelocity.w * 15.);
        vec3 stretchDir = normalize(cross(centerPos, rotationAxis));
        vec3 relativeVertexPos = normalize(worldPosition.xyz - centerPos);
        float strength = dot(stretchDir, relativeVertexPos);
        float invAbsStrength = min(0., abs(strength) - 1.);
        strength = rotationVelocity * sign(strength) * abs(invAbsStrength * invAbsStrength * invAbsStrength + 1.);
        worldPosition.xyz += stretchDir * strength;
    }

    worldPosition.xyz = radius * normalize(worldPosition.xyz);
    gl_Position = uProjectionMatrix * uViewMatrix * worldPosition;

    vAlpha = smoothstep(0.5, 1., normalize(worldPosition.xyz).z) * .9 + .1;
    vUvs = aModelUvs;
    vInstanceId = gl_InstanceID;
}
`;

const discFragShaderSource = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform int uItemCount;
uniform int uAtlasSize;

out vec4 outColor;
in vec2 vUvs;
in float vAlpha;
flat in int vInstanceId;

void main() {
    int itemIndex = vInstanceId % uItemCount;
    int cellsPerRow = uAtlasSize;
    int cellX = itemIndex % cellsPerRow;
    int cellY = itemIndex / cellsPerRow;
    vec2 cellSize = vec2(1.0) / vec2(float(cellsPerRow));
    vec2 cellOffset = vec2(float(cellX), float(cellY)) * cellSize;

    ivec2 texSize = textureSize(uTex, 0);
    float imageAspect = float(texSize.x) / float(texSize.y);
    float containerAspect = 1.0;
    float scale = max(imageAspect / containerAspect, 
                     containerAspect / imageAspect);
    vec2 st = vec2(vUvs.x, 1.0 - vUvs.y);
    st = (st - 0.5) * scale + 0.5;
    st = clamp(st, 0.0, 1.0);
    st = st * cellSize + cellOffset;
    vec4 texColor = texture(uTex, st);
    if (texColor.a < 0.01) {
        discard;
    }

    float globalTransparency = 0.65;
    outColor = texColor;
    outColor.a *= vAlpha * globalTransparency;
}
`;

class Face {
  constructor(public a: number, public b: number, public c: number) {}
}

class Vertex {
  public position: vec3;
  public normal: vec3;
  public uv: vec2;
  constructor(x: number, y: number, z: number) {
    this.position = vec3.fromValues(x, y, z);
    this.normal = vec3.create();
    this.uv = vec2.create();
  }
}

class Geometry {
  public vertices: Vertex[] = [];
  public faces: Face[] = [];

  public addVertex(...args: number[]): this {
    for (let i = 0; i < args.length; i += 3) {
      this.vertices.push(new Vertex(args[i], args[i + 1], args[i + 2]));
    }
    return this;
  }

  public addFace(...args: number[]): this {
    for (let i = 0; i < args.length; i += 3) {
      this.faces.push(new Face(args[i], args[i + 1], args[i + 2]));
    }
    return this;
  }

  public get lastVertex(): Vertex {
    return this.vertices[this.vertices.length - 1];
  }

  public subdivide(divisions = 1): this {
    const midPointCache: Record<string, number> = {};
    let f = this.faces;
    for (let div = 0; div < divisions; ++div) {
      const newFaces = new Array<Face>(f.length * 4);
      f.forEach((face, ndx) => {
        const mAB = this.getMidPoint(face.a, face.b, midPointCache);
        const mBC = this.getMidPoint(face.b, face.c, midPointCache);
        const mCA = this.getMidPoint(face.c, face.a, midPointCache);
        const i = ndx * 4;
        newFaces[i + 0] = new Face(face.a, mAB, mCA);
        newFaces[i + 1] = new Face(face.b, mBC, mAB);
        newFaces[i + 2] = new Face(face.c, mCA, mBC);
        newFaces[i + 3] = new Face(mAB, mBC, mCA);
      });
      f = newFaces;
    }
    this.faces = f;
    return this;
  }

  public spherize(radius = 1): this {
    this.vertices.forEach(vertex => {
      vec3.normalize(vertex.normal, vertex.position);
      vec3.scale(vertex.position, vertex.normal, radius);
    });
    return this;
  }

  public get data() {
    return {
      vertices: new Float32Array(this.vertices.flatMap(v => Array.from(v.position))),
      indices: new Uint16Array(this.faces.flatMap(f => [f.a, f.b, f.c])),
      normals: new Float32Array(this.vertices.flatMap(v => Array.from(v.normal))),
      uvs: new Float32Array(this.vertices.flatMap(v => Array.from(v.uv)))
    };
  }

  public getMidPoint(ndxA: number, ndxB: number, cache: Record<string, number>): number {
    const cacheKey = ndxA < ndxB ? `k_${ndxB}_${ndxA}` : `k_${ndxA}_${ndxB}`;
    if (cache[cacheKey] !== undefined) return cache[cacheKey];
    const a = this.vertices[ndxA].position;
    const b = this.vertices[ndxB].position;
    const ndx = this.vertices.length;
    cache[cacheKey] = ndx;
    this.addVertex((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
    return ndx;
  }
}

class IcosahedronGeometry extends Geometry {
  constructor() {
    super();
    const t = Math.sqrt(5) * 0.5 + 0.5;
    this.addVertex(-1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, 0, 0, -1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, t, 0, -1, t, 0, 1, -t, 0, -1, -t, 0, 1).addFace(0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1);
  }
}

class DiscGeometry extends Geometry {
  constructor(steps = 4, radius = 1) {
    super();
    const safeSteps = Math.max(4, steps);
    const alpha = 2 * Math.PI / safeSteps;
    this.addVertex(0, 0, 0);
    this.vertices[0].uv[0] = 0.5;
    this.vertices[0].uv[1] = 0.5;
    for (let i = 0; i < safeSteps; ++i) {
      const x = Math.cos(alpha * i);
      const y = Math.sin(alpha * i);
      this.addVertex(radius * x, radius * y, 0);
      this.vertices[this.vertices.length - 1].uv[0] = x * 0.5 + 0.5;
      this.vertices[this.vertices.length - 1].uv[1] = y * 0.5 + 0.5;
      if (i > 0) {
        this.addFace(0, i, i + 1);
      }
    }
    this.addFace(0, safeSteps, 1);
  }
}

function createShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.error(gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}

function createProgram(gl: WebGL2RenderingContext, sources: [string, string], tfv: string[] | null = null, attribs?: Record<string, number>): WebGLProgram | null {
  const program = gl.createProgram();
  if (!program) return null;
  [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].forEach((type, ndx) => {
    const shader = createShader(gl, type, sources[ndx]);
    if (shader) gl.attachShader(program, shader);
  });
  if (tfv) gl.transformFeedbackVaryings(program, tfv, gl.SEPARATE_ATTRIBS);
  if (attribs) {
    for (const attrib in attribs) gl.bindAttribLocation(program, attribs[attrib], attrib);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.error(gl.getProgramInfoLog(program));
  gl.deleteProgram(program);
  return null;
}

function makeVertexArray(gl: WebGL2RenderingContext, buffers: Array<[WebGLBuffer, number, number]>, indices?: Uint16Array): WebGLVertexArrayObject | null {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  for (const [buf, loc, size] of buffers) {
    if (loc === -1) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }
  if (indices) {
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  }
  gl.bindVertexArray(null);
  return vao;
}

function makeBuffer(gl: WebGL2RenderingContext, data: BufferSource, usage: number): WebGLBuffer {
  const buf = gl.createBuffer();
  if (!buf) throw new Error("Buffer creation failed");
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, data, usage);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  return buf;
}

class ArcballControl {
  public orientation = quat.create();
  public pointerRotation = quat.create();
  public rotationVelocity = 0;
  public rotationAxis = vec3.fromValues(1, 0, 0);
  public snapDirection = vec3.fromValues(0, 0, -1);
  public snapTargetDirection: vec3 | null = null;
  public isPointerDown = false;
  private pointerPos = vec2.create();
  private prevPointerPos = vec2.create();
  private _rv = 0;
  private _combined = quat.create();

  constructor(private canvas: HTMLCanvasElement, private onUpdate?: (dt: number) => void) {
    canvas.addEventListener("pointerdown", e => {
      vec2.set(this.pointerPos, e.clientX, e.clientY);
      vec2.copy(this.prevPointerPos, this.pointerPos);
      this.isPointerDown = true;
    });
    canvas.addEventListener("pointerup", () => this.isPointerDown = false);
    canvas.addEventListener("pointerleave", () => this.isPointerDown = false);
    canvas.addEventListener("pointermove", e => { if (this.isPointerDown) vec2.set(this.pointerPos, e.clientX, e.clientY); });
    canvas.style.touchAction = "none";
  }

  public update(dt: number) {
    const scale = dt / 16.67 + 0.00001;
    if (this.isPointerDown) {
      const diff = vec2.sub(vec2.create(), this.pointerPos, this.prevPointerPos);
      vec2.scale(diff, diff, 0.3 * scale);
      if (vec2.sqrLen(diff) > 0.1) {
        vec2.add(diff, this.prevPointerPos, diff);
        const p = this.project(diff);
        const q = this.project(this.prevPointerPos);
        const a = vec3.normalize(vec3.create(), p);
        const b = vec3.normalize(vec3.create(), q);
        vec2.copy(this.prevPointerPos, diff);
        this.quatFromVectors(a, b, this.pointerRotation, 5);
      } else {
        quat.slerp(this.pointerRotation, this.pointerRotation, quat.create(), 0.3 * scale);
      }
    } else {
      quat.slerp(this.pointerRotation, this.pointerRotation, quat.create(), 0.1 * scale);
      if (this.snapTargetDirection) {
        const dist = vec3.squaredDistance(this.snapTargetDirection, this.snapDirection);
        this.quatFromVectors(this.snapTargetDirection, this.snapDirection, quat.create(), 0.2 * Math.max(0.1, 1 - dist * 10) * scale);
      }
    }
    const combined = quat.multiply(quat.create(), quat.create(), this.pointerRotation);
    this.orientation = quat.multiply(quat.create(), combined, this.orientation);
    quat.normalize(this.orientation, this.orientation);
    quat.slerp(this._combined, this._combined, combined, 0.8 * scale);
    const rad = Math.acos(this._combined[3]) * 2.0;
    const s = Math.sin(rad / 2.0);
    if (s > 0.000001) {
      this._rv = rad / (2 * Math.PI);
      vec3.set(this.rotationAxis, this._combined[0] / s, this._combined[1] / s, this._combined[2] / s);
    }
    this._rv += (0 - this._rv) * 0.5 * scale;
    this.rotationVelocity = this._rv / scale;
    this.onUpdate?.(dt);
  }

  private project(pos: vec2): vec3 {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, s = Math.max(w, h);
    const x = (2 * pos[0] - w) / s, y = (2 * pos[1] - h) / s;
    const r2 = x*x + y*y;
    return vec3.fromValues(-x, y, r2 <= 2 ? Math.sqrt(4 - r2) : 2 / Math.sqrt(r2));
  }

  private quatFromVectors(a: vec3, b: vec3, out: quat, factor = 1) {
    const axis = vec3.cross(vec3.create(), a, b);
    vec3.normalize(axis, axis);
    const angle = Math.acos(Math.max(-1, Math.min(1, vec3.dot(a, b)))) * factor;
    quat.setAxisAngle(out, axis, angle);
  }
}

interface MenuItem { image: string; link: string; title: string; description: string; }

interface InfiniteMenuProps {
  items: MenuItem[];
  onItemSelect?: (index: number) => void;
}

class InfiniteGridMenu {
  private gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private vao: WebGLVertexArrayObject;
  private buffers: any;
  private control: ArcballControl;
  private world = mat4.create();
  private tex: WebGLTexture;
  private locs: any;
  private instances: any;
  private itemCount = 0;
  private atlasSize = 1;
  public camera = { matrix: mat4.create(), position: vec3.fromValues(0, 0, 3), up: vec3.fromValues(0, 1, 0), view: mat4.create(), proj: mat4.create() };

  constructor(private canvas: HTMLCanvasElement, private items: MenuItem[], private onActive: (i: number) => void, private onMove: (m: boolean) => void) {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) throw new Error("WebGL2 not found");
    this.gl = gl;
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.itemCount = items.length;
    this.prog = createProgram(gl, [discVertShaderSource, discFragShaderSource], null, { aModelPosition: 0, aModelUvs: 2, aInstanceMatrix: 3 })!;
    this.locs = {
      uWorld: gl.getUniformLocation(this.prog, "uWorldMatrix"),
      uView: gl.getUniformLocation(this.prog, "uViewMatrix"),
      uProj: gl.getUniformLocation(this.prog, "uProjectionMatrix"),
      uCam: gl.getUniformLocation(this.prog, "uCameraPosition"),
      uRot: gl.getUniformLocation(this.prog, "uRotationAxisVelocity"),
      uItemCount: gl.getUniformLocation(this.prog, "uItemCount"),
      uAtlas: gl.getUniformLocation(this.prog, "uAtlasSize")
    };
    const geo = new DiscGeometry(40, 1);
    this.buffers = geo.data;
    this.vao = makeVertexArray(gl, [[makeBuffer(gl, this.buffers.vertices, gl.STATIC_DRAW), 0, 3], [makeBuffer(gl, this.buffers.uvs, gl.STATIC_DRAW), 2, 2]], this.buffers.indices)!;
    const ico = new IcosahedronGeometry().subdivide(1).spherize(2);
    const instCount = ico.vertices.length;
    const mArr = new Float32Array(instCount * 16);
    const matrices = Array.from({ length: instCount }, (_, i) => new Float32Array(mArr.buffer, i * 16 * 4, 16));
    const instBuf = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mArr.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(3 + i);
      gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 64, i * 16);
      gl.vertexAttribDivisor(3 + i, 1);
    }
    this.instances = { matrices, mArr, buffer: instBuf, count: instCount, positions: ico.vertices.map(v => v.position) };
    this.tex = gl.createTexture()!;
    this.atlasSize = Math.ceil(Math.sqrt(this.itemCount || 1));
    const atlasCanvas = document.createElement("canvas");
    atlasCanvas.width = atlasCanvas.height = this.atlasSize * 512;
    const ctx = atlasCanvas.getContext("2d")!;
    Promise.all(items.map(it => new Promise<HTMLImageElement>(res => { const img = new Image(); img.crossOrigin = "anonymous"; img.onload = () => res(img); img.src = it.image; }))).then(imgs => {
      imgs.forEach((img, i) => ctx.drawImage(img, (i % this.atlasSize) * 512, Math.floor(i / this.atlasSize) * 512, 512, 512));
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    });

    this.control = new ArcballControl(canvas, dt => this.onControlUpdate(dt));
    this.updateCamera();
    this.resize();
  }

  public resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = this.canvas.clientWidth * dpr;
    this.canvas.height = this.canvas.clientHeight * dpr;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    mat4.perspective(this.camera.proj, Math.PI / 4, this.canvas.width / this.canvas.height, 0.1, 40);
  }

  public run(t = 0) {
    const dt = Math.min(32, t - ((this as any)._last || 0));
    (this as any)._last = t;
    this.control.update(dt);
    this.render();
    requestAnimationFrame(t => this.run(t));
  }

  private onControlUpdate(dt: number) {
    const isMoving = this.control.isPointerDown || Math.abs(this.control.rotationVelocity) > 0.01;
    this.onMove(isMoving);
    if (!this.control.isPointerDown) {
      // Find the front-facing disc by checking transformed positions
      const frontDir: vec3 = [0, 0, 1];
      let bestIdx = 0, bestDot = -1;
      this.instances.positions.forEach((p: vec3, i: number) => {
        const worldP = vec3.transformQuat(vec3.create(), p, this.control.orientation);
        const d = vec3.dot(vec3.normalize(vec3.create(), worldP), frontDir);
        if (d > bestDot) { bestDot = d; bestIdx = i; }
      });
      this.onActive(bestIdx % (this.itemCount || 1));
      this.control.snapTargetDirection = vec3.transformQuat(vec3.create(), this.instances.positions[bestIdx], this.control.orientation);
    }
    this.camera.position[2] += ( (this.control.isPointerDown ? 5.5 : 3) - this.camera.position[2] ) * 0.1;
    this.updateCamera();
  }

  private updateCamera() { mat4.targetTo(this.camera.matrix, this.camera.position, [0, 0, 0], this.camera.up); mat4.invert(this.camera.view, this.camera.matrix); }

  private render() {
    const gl = this.gl;
    gl.useProgram(this.prog);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    this.instances.positions.forEach((p: vec3, i: number) => {
      const worldP = vec3.transformQuat(vec3.create(), p, this.control.orientation);
      const s = Math.abs(worldP[2]) / 2 * 0.6 + 0.4;
      const m = mat4.create();
      mat4.targetTo(m, worldP, [0, 0, 0], [0, 1, 0]);
      mat4.scale(m, m, [s * 0.25, s * 0.25, s * 0.25]);
      mat4.translate(m, m, [0, 0, -2]);
      mat4.copy(this.instances.matrices[i], m);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.instances.mArr);

    gl.uniformMatrix4fv(this.locs.uWorld, false, this.world);
    gl.uniformMatrix4fv(this.locs.uView, false, this.camera.view);
    gl.uniformMatrix4fv(this.locs.uProj, false, this.camera.proj);
    gl.uniform3fv(this.locs.uCam, this.camera.position);
    gl.uniform4f(this.locs.uRot, this.control.rotationAxis[0], this.control.rotationAxis[1], this.control.rotationAxis[2], this.control.rotationVelocity * 1.1);
    gl.uniform1i(this.locs.uItemCount, this.itemCount);
    gl.uniform1i(this.locs.uAtlas, this.atlasSize);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.bindVertexArray(this.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, this.buffers.indices.length, gl.UNSIGNED_SHORT, 0, this.instances.count);
  }
}

const InfiniteMenu: FC<InfiniteMenuProps> = ({ items = [], onItemSelect }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [isMoving, setIsMoving] = useState(false);

  useEffect(() => {
    if (!canvasRef.current || !items || items.length === 0) return;
    const sketch = new InfiniteGridMenu(canvasRef.current, items, idx => setActiveItem(items[idx]), setIsMoving);
    sketch.run();
    const resize = () => sketch.resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [items]);

  return (
    <div className="relative w-full h-full bg-transparent overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      {activeItem && (
        <div className={`absolute inset-0 pointer-events-none flex flex-col items-center justify-center transition-opacity duration-300 ${isMoving ? 'opacity-0' : 'opacity-100'}`}>
          <h2 className="text-4xl sm:text-6xl font-black text-white drop-shadow-lg mb-4 text-center px-4 leading-tight">{activeItem.title}</h2>
          <p className="text-base sm:text-xl text-white/80 mb-12 text-center max-w-md px-6">{activeItem.description}</p>
          <button 
            onClick={() => {
              const idx = items.findIndex(it => it.title === activeItem.title);
              if (idx !== -1) onItemSelect?.(idx);
            }} 
            className="pointer-events-auto px-8 py-3 sm:px-12 sm:py-4 bg-white/20 backdrop-blur-md border border-white/30 rounded-full text-white font-bold hover:bg-white/30 transition-all active:scale-95 text-sm sm:text-base"
          >
            Select
          </button>
        </div>
      )}
    </div>
  );
};

export default InfiniteMenu;
