"use client"

import { useEffect, useMemo, useRef } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from "@react-three/postprocessing"
import * as THREE from "three"

/* ------------------------------------------------------------------ */
/*  Shared input state (window-level, so the canvas can stay inert)    */
/* ------------------------------------------------------------------ */
const input = {
  mouse: new THREE.Vector2(0, 0),
  smoothMouse: new THREE.Vector2(0, 0),
  scroll: 0, // 0..1 page progress
  smoothScroll: 0,
  velocity: 0, // smoothed scroll speed
  lastY: 0,
}

function useWindowInput() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      input.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
    }
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      input.scroll = window.scrollY / max
    }
    onScroll()
    input.lastY = window.scrollY
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])
}

/* ------------------------------------------------------------------ */
/*  GLSL: 3D simplex noise (Ashima / Stefan Gustavson, MIT)            */
/* ------------------------------------------------------------------ */
const noiseGLSL = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`

const blobVertex = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
uniform vec3 uMouse;   // mouse in object space-ish
uniform float uMouseForce;
varying vec3 vNormal;
varying vec3 vViewDir;
varying float vDisp;
varying vec3 vWorldPos;
${noiseGLSL}

float field(vec3 p){
  float n = snoise(p * uFreq + vec3(uTime * 0.35, uTime * 0.22, -uTime * 0.18));
  n += 0.45 * snoise(p * uFreq * 2.3 - vec3(uTime * 0.4));
  float m = smoothstep(1.4, 0.0, distance(normalize(p), normalize(uMouse))) * uMouseForce;
  return n * uAmp + m * 0.35;
}

vec3 displace(vec3 p){
  return p + normal * field(p);
}

void main(){
  vec3 p = position;
  float d = field(p);
  vec3 displaced = p + normal * d;

  // neighbour technique for smooth recomputed normals
  vec3 t = normalize(cross(normal, vec3(0.0, 1.0, 0.0) + 0.0001));
  vec3 b = normalize(cross(normal, t));
  float eps = 0.01;
  vec3 pt = p + t * eps; vec3 pb = p + b * eps;
  vec3 nt = normalize(pt); vec3 nb = normalize(pb);
  vec3 dt = pt + nt * field(pt);
  vec3 db = pb + nb * field(pb);
  vec3 n = normalize(cross(dt - displaced, db - displaced));
  if (dot(n, normal) < 0.0) n = -n;

  vec4 world = modelMatrix * vec4(displaced, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * n);
  vViewDir = normalize(cameraPosition - world.xyz);
  vDisp = d;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const blobFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uLight;   // 1.0 in light theme
uniform float uHue;
uniform float uDim;
varying vec3 vNormal;
varying vec3 vViewDir;
varying float vDisp;
varying vec3 vWorldPos;

vec3 palette(float t){
  // cosine palette tuned to cyan -> violet -> magenta
  return 0.5 + 0.5 * cos(6.28318 * (vec3(1.0, 1.0, 1.0) * t + vec3(0.48, 0.58, 0.72)));
}

void main(){
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vViewDir);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 2.4);

  float t = dot(n, vec3(0.3, 0.8, 0.5)) * 0.5 + vDisp * 0.9 + uTime * 0.05 + uHue;
  vec3 irid = palette(t);
  vec3 base = mix(uColorA, uColorB, smoothstep(-0.4, 0.6, vDisp + n.y * 0.4));
  base = mix(base, uColorC, smoothstep(0.35, 1.0, n.x * 0.5 + 0.5) * 0.45);
  vec3 col = mix(base * 0.08, base * 0.85, 0.15 + 0.85 * fres);
  col = mix(col, irid * 1.1, 0.4 * fres + 0.08);

  // two moving key lights for chrome-like speculars
  vec3 l1 = normalize(vec3(sin(uTime * 0.3) * 2.0, 2.0, 2.5));
  vec3 l2 = normalize(vec3(-2.0, -1.0, 1.5));
  vec3 h1 = normalize(l1 + v);
  vec3 h2 = normalize(l2 + v);
  float s1 = pow(max(dot(n, h1), 0.0), 60.0);
  float s2 = pow(max(dot(n, h2), 0.0), 30.0);
  col += uColorA * s1 * 2.2 + uColorB * s2 * 1.2;

  // neon rim (pushed above 1 so bloom catches it)
  col += mix(uColorA, uColorB, 0.5 + 0.5 * sin(uTime * 0.6 + vWorldPos.y * 2.0)) * fres * (1.6 - uLight * 0.9);

  // scan lines across the surface
  float scan = smoothstep(0.92, 1.0, sin(vWorldPos.y * 40.0 - uTime * 3.0)) * 0.25;
  col += uColorA * scan * fres;

  gl_FragColor = vec4(col * uDim, 1.0);
}
`

/* ------------------------------------------------------------------ */
/*  Morphing blob                                                      */
/* ------------------------------------------------------------------ */
function Blob({ light, mobile, reduced }: { light: boolean; mobile: boolean; reduced: boolean }) {
  const mesh = useRef<THREE.Mesh>(null)
  const group = useRef<THREE.Group>(null)
  const { viewport } = useThree()

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.2 },
      uFreq: { value: 1.15 },
      uMouse: { value: new THREE.Vector3(0, 0, 1) },
      uMouseForce: { value: 0 },
      uColorA: { value: new THREE.Color("#00e5ff") },
      uColorB: { value: new THREE.Color("#8b5cf6") },
      uColorC: { value: new THREE.Color("#ff2bd6") },
      uLight: { value: 0 },
      uHue: { value: 0 },
      uDim: { value: 1 },
    }),
    []
  )

  useEffect(() => {
    uniforms.uLight.value = light ? 1 : 0
    uniforms.uColorA.value.set(light ? "#0891b2" : "#00e5ff")
    uniforms.uColorB.value.set(light ? "#7c3aed" : "#8b5cf6")
    uniforms.uColorC.value.set(light ? "#db2777" : "#ff2bd6")
  }, [light, uniforms])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const speed = reduced ? 0.15 : 1
    uniforms.uTime.value += dt * speed

    const s = input.smoothScroll
    const wide = viewport.width > 7

    // hero: right side (desktop) / tucked top-right (mobile).
    // past the hero it retreats: smaller, deeper, dimmer, drifting along the edges
    const heroX = wide ? viewport.width * 0.24 : viewport.width * 0.42
    const heroY = wide ? 0.05 : viewport.height * 0.36
    const k = THREE.MathUtils.smoothstep(s, 0.02, 0.1)
    const side = Math.sin(s * Math.PI * 4.2)
    const x = THREE.MathUtils.lerp(heroX, side * viewport.width * (wide ? 0.4 : 0.46), k)
    const y = THREE.MathUtils.lerp(heroY, Math.cos(s * Math.PI * 3) * viewport.height * 0.18, k)
    const z = THREE.MathUtils.lerp(0, -4.5, k)
    const baseScale = (wide ? 1.55 : mobile ? 0.95 : 1.2) * THREE.MathUtils.lerp(1, 0.75, k)
    const dim = THREE.MathUtils.lerp(wide ? 1 : 0.55, light ? 0.75 : wide ? 0.42 : 0.26, k)
    uniforms.uDim.value = THREE.MathUtils.damp(uniforms.uDim.value, dim, 4, dt)

    if (group.current) {
      group.current.position.x = THREE.MathUtils.damp(group.current.position.x, x + input.smoothMouse.x * 0.25, 3, dt)
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, y + input.smoothMouse.y * 0.2, 3, dt)
      group.current.position.z = THREE.MathUtils.damp(group.current.position.z, z, 3, dt)
      const sc = baseScale * (1 + Math.sin(uniforms.uTime.value * 0.8) * 0.02)
      group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, sc, 3, dt))
    }
    if (mesh.current) {
      mesh.current.rotation.y += dt * 0.15 * speed + input.velocity * 0.02
      mesh.current.rotation.x = THREE.MathUtils.damp(mesh.current.rotation.x, input.smoothMouse.y * 0.5 + s * 2, 2, dt)
    }

    // scroll velocity makes it spikier, sections shift hue
    const targetAmp = 0.19 + Math.min(Math.abs(input.velocity) * 0.22, 0.4)
    uniforms.uAmp.value = THREE.MathUtils.damp(uniforms.uAmp.value, targetAmp, 4, dt)
    uniforms.uFreq.value = 0.95 + s * 0.8
    uniforms.uHue.value = s * 0.8

    // mouse bulge: direction from blob toward pointer
    uniforms.uMouse.value.set(input.smoothMouse.x * 2, input.smoothMouse.y * 2, 1.2)
    const near = 1 - Math.min(1, Math.hypot(input.mouse.x - 0.45, input.mouse.y) / 1.2)
    uniforms.uMouseForce.value = THREE.MathUtils.damp(uniforms.uMouseForce.value, reduced ? 0 : 0.4 + near * 0.8, 3, dt)
  })

  return (
    <group ref={group}>
      <mesh ref={mesh}>
        <icosahedronGeometry args={[1, mobile ? 48 : 96]} />
        <shaderMaterial vertexShader={blobVertex} fragmentShader={blobFragment} uniforms={uniforms} />
      </mesh>
      <OrbitRings light={light} reduced={reduced} dim={uniforms.uDim} />
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  Neon orbit rings around the blob                                   */
/* ------------------------------------------------------------------ */
function OrbitRings({ light, reduced, dim }: { light: boolean; reduced: boolean; dim: { value: number } }) {
  const a = useRef<THREE.Mesh>(null)
  const b = useRef<THREE.Mesh>(null)
  const c = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    const sp = (reduced ? 0.15 : 1) * Math.min(delta, 0.05)
    if (a.current) { a.current.rotation.z += sp * 0.4; a.current.rotation.x = 1.2 + Math.sin(performance.now() * 0.0003) * 0.15 }
    if (b.current) { b.current.rotation.z -= sp * 0.25; b.current.rotation.y += sp * 0.1 }
    if (c.current) { c.current.rotation.z += sp * 0.6 }
    const d = dim.value
    ;([[a, 0.9], [b, 0.6], [c, 0.5]] as const).forEach(([m, o]) => {
      if (m.current) (m.current.material as THREE.MeshBasicMaterial).opacity = o * d
    })
  })
  const cyan = light ? "#0e7490" : "#22eeff"
  const violet = light ? "#6d28d9" : "#a78bfa"
  return (
    <>
      <mesh ref={a} rotation={[1.2, 0.3, 0]}>
        <torusGeometry args={[1.75, 0.006, 8, 220]} />
        <meshBasicMaterial color={cyan} toneMapped={false} transparent opacity={0.9} />
      </mesh>
      <mesh ref={b} rotation={[0.4, 1.1, 0.2]}>
        <torusGeometry args={[2.15, 0.004, 8, 260]} />
        <meshBasicMaterial color={violet} toneMapped={false} transparent opacity={0.6} />
      </mesh>
      <mesh ref={c} rotation={[1.57, 0, 0]} position={[0, 0, 0]}>
        <ringGeometry args={[2.5, 2.52, 128, 1, 0, Math.PI * 0.6]} />
        <meshBasicMaterial color={cyan} toneMapped={false} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Particle field (warp tunnel that reacts to scroll)                 */
/* ------------------------------------------------------------------ */
const particleVertex = /* glsl */ `
uniform float uTime;
uniform float uScroll;
uniform float uWarp;
uniform float uPixelRatio;
attribute float aSeed;
attribute float aSize;
varying float vSeed;
varying float vAlpha;
void main(){
  vec3 p = position;
  // travel along z with scroll + time, wrap around
  float travel = uScroll * 40.0 + uTime * 0.6;
  p.z = mod(p.z + travel + 30.0, 40.0) - 30.0;
  // gentle swirl
  float ang = uTime * 0.05 + aSeed * 6.28 * 0.02 + uScroll * 2.0;
  float cs = cos(ang), sn = sin(ang);
  p.xy = mat2(cs, -sn, sn, cs) * p.xy;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float stretch = 1.0 + uWarp * 2.5;
  gl_PointSize = aSize * uPixelRatio * stretch * (18.0 / -mv.z);
  vSeed = aSeed;
  vAlpha = smoothstep(-30.0, -18.0, p.z) * smoothstep(8.0, 2.0, p.z);
}
`
const particleFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uLight;
varying float vSeed;
varying float vAlpha;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float glow = smoothstep(0.5, 0.0, d);
  glow = pow(glow, 2.2);
  float tw = 0.6 + 0.4 * sin(uTime * 2.0 + vSeed * 40.0);
  vec3 col = mix(uColorA, uColorB, step(0.55, fract(vSeed * 13.7)));
  float a = glow * tw * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(col * (1.6 - uLight), a * (uLight > 0.5 ? 0.7 : 1.0));
}
`

function Particles({ count, light, reduced }: { count: number; light: boolean; reduced: boolean }) {
  const ref = useRef<THREE.Points>(null)
  const { gl } = useThree()
  const [positions, seeds, sizes] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    const size = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      // tunnel distribution, sparser in the very middle
      const r = 2.5 + Math.pow(Math.random(), 0.7) * 14
      const a = Math.random() * Math.PI * 2
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = Math.sin(a) * r * 0.75
      pos[i * 3 + 2] = Math.random() * 40 - 30
      seed[i] = Math.random()
      size[i] = Math.random() < 0.06 ? 3.2 + Math.random() * 2 : 0.8 + Math.random() * 1.6
    }
    return [pos, seed, size]
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uWarp: { value: 0 },
      uPixelRatio: { value: 1 },
      uColorA: { value: new THREE.Color("#22eeff") },
      uColorB: { value: new THREE.Color("#a78bfa") },
      uLight: { value: 0 },
    }),
    []
  )

  useEffect(() => {
    uniforms.uLight.value = light ? 1 : 0
    uniforms.uColorA.value.set(light ? "#0891b2" : "#22eeff")
    uniforms.uColorB.value.set(light ? "#7c3aed" : "#c084fc")
  }, [light, uniforms])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    uniforms.uTime.value += dt * (reduced ? 0.1 : 1)
    uniforms.uScroll.value = input.smoothScroll
    uniforms.uWarp.value = THREE.MathUtils.damp(uniforms.uWarp.value, Math.min(Math.abs(input.velocity) * 0.6, 1), 5, dt)
    uniforms.uPixelRatio.value = gl.getPixelRatio()
  })

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={particleVertex}
        fragmentShader={particleFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={light ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  )
}

/* ------------------------------------------------------------------ */
/*  Neon grid floor (synthwave) that fades in deeper in the page       */
/* ------------------------------------------------------------------ */
function GridFloor({ light }: { light: boolean }) {
  const ref = useRef<THREE.GridHelper>(null)
  useFrame((state) => {
    if (!ref.current) return
    const s = input.smoothScroll
    ref.current.position.z = (state.clock.elapsedTime * 0.8 + s * 30) % 2
    const m = ref.current.material as THREE.Material
    m.opacity = THREE.MathUtils.lerp(0.05, light ? 0.18 : 0.35, THREE.MathUtils.smoothstep(s, 0.05, 0.4))
  })
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(60, 60, light ? "#7c3aed" : "#8b5cf6", light ? "#0891b2" : "#00e5ff")
    const m = g.material as THREE.Material
    m.transparent = true
    m.opacity = 0.1
    m.depthWrite = false
    return g
  }, [light])
  return <primitive ref={ref} object={grid} position={[0, -3.2, 0]} />
}

/* ------------------------------------------------------------------ */
/*  Rig: smooth input + subtle camera parallax                         */
/* ------------------------------------------------------------------ */
function Rig({ reduced }: { reduced: boolean }) {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    input.smoothMouse.x = THREE.MathUtils.damp(input.smoothMouse.x, input.mouse.x, 4, dt)
    input.smoothMouse.y = THREE.MathUtils.damp(input.smoothMouse.y, input.mouse.y, 4, dt)
    input.smoothScroll = THREE.MathUtils.damp(input.smoothScroll, input.scroll, reduced ? 20 : 6, dt)

    const y = window.scrollY
    const raw = (y - input.lastY) / Math.max(dt, 0.001) / 1000 // ~ screens/sec
    input.lastY = y
    input.velocity = THREE.MathUtils.damp(input.velocity, reduced ? 0 : raw, 6, dt)

    const cam = state.camera
    cam.position.x = THREE.MathUtils.damp(cam.position.x, input.smoothMouse.x * 0.35, 2, dt)
    cam.position.y = THREE.MathUtils.damp(cam.position.y, input.smoothMouse.y * 0.25 - input.smoothScroll * 0.6, 2, dt)
    cam.lookAt(0, -input.smoothScroll * 0.6, -2)
  })
  return null
}

/* ------------------------------------------------------------------ */
/*  Public component                                                   */
/* ------------------------------------------------------------------ */
export default function NeonScene({ light = false }: { light?: boolean }) {
  useWindowInput()
  const mobile = typeof window !== "undefined" && window.matchMedia("(max-width: 768px), (pointer: coarse)").matches
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

  return (
    <Canvas
      dpr={mobile ? [1, 1.25] : [1, 1.6]}
      camera={{ position: [0, 0, 6], fov: 45, near: 0.1, far: 100 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      {!light && <color attach="background" args={["#05060c"]} />}
      <Rig reduced={reduced} />
      <Blob light={light} mobile={mobile} reduced={reduced} />
      <Particles count={mobile ? 1200 : 3200} light={light} reduced={reduced} />
      <GridFloor light={light} />
      {!light && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={mobile ? 0.8 : 1.05} luminanceThreshold={0.62} luminanceSmoothing={0.2} radius={0.75} />
          <ChromaticAberration offset={new THREE.Vector2(0.0009, 0.0012)} radialModulation={false} modulationOffset={0} />
          <Vignette eskil={false} offset={0.2} darkness={0.75} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
