"use client"

import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"

/**
 * Hero-only "data constellation": one swarm of points that keeps re-forming into
 * idea → circuit → funnel → growth → AG. Plain three.js (lazy-loaded), no post-processing,
 * and the render loop stops completely when the hero is off-screen or the tab is hidden.
 */

const FORMS = [
  { tag: "01 / Creative thinking", title: "The idea", chip: "Idea" },
  { tag: "02 / Engineering", title: "The system", chip: "System" },
  { tag: "03 / Marketing", title: "The funnel", chip: "Funnel" },
  { tag: "04 / Results", title: "The growth", chip: "Growth" },
  { tag: "05 / Ahmad Gamal", title: "The person behind it", chip: "AG" },
]
const CYCLE_MS = 4200

type Api = { goTo: (i: number) => void; setLight: (l: boolean) => void }

/* ------------------------------ formations ------------------------------ */
function makeForms(N: number) {
  const rnd = (a = 1) => (Math.random() * 2 - 1) * a
  const fill = (fn: (i: number) => number[]) => {
    const a = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      const p = fn(i)
      a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]
    }
    return a
  }

  const idea = fill((i) => {
    if (i % 7 === 0) {
      const r = Math.cbrt(Math.random()) * 0.7, u = Math.random() * 2 - 1, th = Math.random() * 6.283, s = Math.sqrt(1 - u * u)
      return [r * s * Math.cos(th), r * u, r * s * Math.sin(th)]
    }
    const k = i + 0.5, y = 1 - (2 * k) / N, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * k
    const R = 1.75 + rnd(0.04)
    return [Math.cos(th) * r * R, y * R, Math.sin(th) * r * R]
  })

  const circuit = (() => {
    const segs: number[][] = [], pads: number[][] = [], G = 0.25
    for (let t = 0; t < 26; t++) {
      let x = Math.round(rnd(7)) * G, y = Math.round(rnd(6)) * G, dir = Math.floor(Math.random() * 4)
      pads.push([x, y])
      for (let s = 0; s < 5; s++) {
        const len = (2 + Math.floor(Math.random() * 5)) * G
        const dx = [1, 0, -1, 0][dir], dy = [0, 1, 0, -1][dir]
        const nx = Math.max(-1.9, Math.min(1.9, x + dx * len)), ny = Math.max(-1.6, Math.min(1.6, y + dy * len))
        segs.push([x, y, nx, ny]); x = nx; y = ny
        dir = (dir + (Math.random() < 0.5 ? 1 : 3)) % 4
      }
      pads.push([x, y])
    }
    const total = segs.reduce((a, s) => a + Math.hypot(s[2] - s[0], s[3] - s[1]), 0)
    return fill((i) => {
      if (i % 5 === 0) {
        const p = pads[i % pads.length], a = Math.random() * 6.283, r = 0.06 + Math.random() * 0.03
        return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, rnd(0.03)]
      }
      let d = Math.random() * total
      for (const s of segs) {
        const l = Math.hypot(s[2] - s[0], s[3] - s[1])
        if (d <= l) { const f = d / l; return [s[0] + (s[2] - s[0]) * f, s[1] + (s[3] - s[1]) * f, rnd(0.02)] }
        d -= l
      }
      return [0, 0, 0]
    })
  })()

  const funnel = fill((i) => {
    if (i % 9 === 0) return [rnd(0.06), -1.1 - Math.random(), rnd(0.06)]
    const f = Math.pow(Math.random(), 0.8), r = 0.2 + (1 - f) * 1.55, a = Math.random() * 6.283
    const ringed = Math.random() < 0.35
    const y = 1.5 - (ringed ? Math.round(f * 7) / 7 : f) * 2.6
    return [Math.cos(a) * r, y, Math.sin(a) * r]
  })

  const growth = fill((i) => {
    const bars = [0.5, 0.9, 1.4, 2.0, 2.7]
    if (i % 4 === 0) {
      const t = Math.random(), x = -2.0 + t * 3.2, y = -1.5 + 0.75 + t * t * 2.3 + 0.2
      return [x + rnd(0.015), y + rnd(0.015), rnd(0.03)]
    }
    const b = i % 5, x0 = -2.0 + b * 0.8, h = bars[b]
    let x = x0 + Math.random() * 0.5, y = -1.5 + Math.random() * h, z = rnd(0.25)
    if (Math.random() < 0.55) {
      const s = Math.floor(Math.random() * 3)
      if (s === 0) x = x0 + (Math.random() < 0.5 ? 0 : 0.5)
      else if (s === 1) y = -1.5 + h
      else z = Math.random() < 0.5 ? -0.25 : 0.25
    }
    return [x, y, z]
  })

  const mono = (() => {
    const cv = document.createElement("canvas"); cv.width = 320; cv.height = 160
    const g = cv.getContext("2d")!
    g.fillStyle = "#fff"; g.font = "bold 150px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"
    g.fillText("AG", 160, 86)
    const d = g.getImageData(0, 0, 320, 160).data, hits: number[][] = []
    for (let y = 0; y < 160; y += 2) for (let x = 0; x < 320; x += 2) if (d[(y * 320 + x) * 4] > 128) hits.push([((x - 160) / 80) * 1.45, (-(y - 80) / 80) * 1.45])
    return fill(() => { const p = hits[Math.floor(Math.random() * hits.length)]; return [p[0] + rnd(0.02), p[1] + rnd(0.02), rnd(0.18)] })
  })()

  return [idea, circuit, funnel, growth, mono]
}

/* ------------------------------ component ------------------------------ */
export function Constellation() {
  const wrap = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const api = useRef<Api | null>(null)
  const [active, setActive] = useState(0)
  const [ready, setReady] = useState(false)
  const { resolvedTheme } = useTheme()
  const light = resolvedTheme === "light"
  const lightRef = useRef(light)
  const manualUntil = useRef(0)

  useEffect(() => {
    lightRef.current = light
    api.current?.setLight(light)
  }, [light])

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}

    const start = async () => {
      const canvas = canvasRef.current, host = wrap.current
      if (!canvas || !host) return
      const probe = document.createElement("canvas")
      if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return
      const THREE = await import("three")
      if (disposed) return

      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
      const small = matchMedia("(max-width: 1023px)").matches
      const N = small ? 1500 : 2400
      const forms = makeForms(N)

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" })
      renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.5))
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50)
      camera.position.set(0, 0, 8)
      const rig = new THREE.Group()
      scene.add(rig)

      const geo = new THREE.BufferGeometry()
      const seed = new Float32Array(N)
      for (let i = 0; i < N; i++) seed[i] = Math.random()
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(forms[0]), 3))
      geo.setAttribute("aTo", new THREE.BufferAttribute(new Float32Array(forms[0]), 3))
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1))

      const uni = {
        uMix: { value: 1 },
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector3(99, 99, 0) },
        uPR: { value: renderer.getPixelRatio() },
        uLight: { value: 0 },
      }
      const mat = new THREE.ShaderMaterial({
        uniforms: uni,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          uniform float uMix, uTime, uPR; uniform vec3 uMouse;
          attribute vec3 aTo; attribute float aSeed; varying float vS; varying float vA;
          void main(){
            float t = clamp(uMix * 1.5 - aSeed * .5, 0., 1.); t = t * t * (3. - 2. * t);
            vec3 p = mix(position, aTo, t);
            float mid = sin(t * 3.14159);
            p += vec3(sin(aSeed * 40. + uTime), cos(aSeed * 30. + uTime * .8), sin(aSeed * 20.)) * mid * .35;
            p += vec3(sin(uTime * .7 + aSeed * 12.), cos(uTime * .6 + aSeed * 9.), 0.) * .015;
            vec4 w = modelMatrix * vec4(p, 1.);
            vec3 d = w.xyz - uMouse; float dl = length(d.xy);
            w.xyz += normalize(d + 1e-4) * smoothstep(1.1, 0., dl) * .55;
            vec4 mv = viewMatrix * w; gl_Position = projectionMatrix * mv;
            float big = step(.97, aSeed);
            gl_PointSize = (3.4 + big * 5.) * uPR * (8. / -mv.z);
            vS = aSeed; vA = .55 + .45 * sin(uTime * 2. + aSeed * 50.);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uLight; varying float vS; varying float vA;
          void main(){
            float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d); a *= a;
            vec3 dark = mix(vec3(0., .9, 1.), vec3(.65, .55, .98), smoothstep(.3, .7, vS));
            dark = mix(dark, vec3(1., .25, .85), step(.92, vS));
            vec3 lite = mix(vec3(.03, .45, .58), vec3(.42, .2, .85), smoothstep(.3, .7, vS));
            lite = mix(lite, vec3(.82, .12, .55), step(.92, vS));
            vec3 c = mix(dark * 1.6, lite, uLight);
            gl_FragColor = vec4(c, min(1., a * vA * (1.35 + uLight * .4)));
          }`,
      })
      const points = new THREE.Points(geo, mat)
      points.frustumCulled = false
      rig.add(points)

      // constellation lines between near neighbours of a subset
      const M = small ? 200 : 340
      const lineGeo = new THREE.BufferGeometry()
      const linePos = new Float32Array(M * 2 * 6)
      lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3))
      const lineMat = new THREE.LineBasicMaterial({ color: 0x5fd8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
      const lines = new THREE.LineSegments(lineGeo, lineMat)
      lines.frustumCulled = false
      rig.add(lines)
      const buildLines = (arr: Float32Array) => {
        let n = 0
        const step = Math.floor(N / M)
        for (let a = 0; a < M; a++) {
          const i = a * step
          let b1 = -1, d1 = 1e9, b2 = -1, d2 = 1e9
          for (let b = 0; b < M; b++) {
            if (b === a) continue
            const j = b * step
            const dx = arr[i * 3] - arr[j * 3], dy = arr[i * 3 + 1] - arr[j * 3 + 1], dz = arr[i * 3 + 2] - arr[j * 3 + 2]
            const d = dx * dx + dy * dy + dz * dz
            if (d < d1) { d2 = d1; b2 = b1; d1 = d; b1 = j } else if (d < d2) { d2 = d; b2 = j }
          }
          for (const j of [b1, b2]) {
            if (j < 0) continue
            linePos.set([arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2], arr[j * 3], arr[j * 3 + 1], arr[j * 3 + 2]], n)
            n += 6
          }
        }
        lineGeo.setDrawRange(0, n / 3)
        lineGeo.attributes.position.needsUpdate = true
      }
      buildLines(forms[0])

      const setLight = (l: boolean) => {
        uni.uLight.value = l ? 1 : 0
        mat.blending = l ? THREE.NormalBlending : THREE.AdditiveBlending
        lineMat.blending = l ? THREE.NormalBlending : THREE.AdditiveBlending
        lineMat.color.set(l ? 0x0e7490 : 0x5fd8ff)
        mat.needsUpdate = true
        lineMat.needsUpdate = true
      }
      setLight(lightRef.current)

      let current = 0
      const goTo = (i: number) => {
        if (i === current) return
        const pa = geo.attributes.position.array as Float32Array
        const ta = geo.attributes.aTo.array as Float32Array
        const m = uni.uMix.value
        for (let k = 0; k < N; k++) {
          let t = Math.min(1, Math.max(0, m * 1.5 - seed[k] * 0.5)); t = t * t * (3 - 2 * t)
          for (let c = 0; c < 3; c++) pa[k * 3 + c] += (ta[k * 3 + c] - pa[k * 3 + c]) * t
        }
        ta.set(forms[i])
        geo.attributes.position.needsUpdate = true
        geo.attributes.aTo.needsUpdate = true
        uni.uMix.value = reduced ? 1 : 0
        lineMat.opacity = 0
        buildLines(forms[i])
        current = i
        setActive(i)
      }
      api.current = { goTo, setLight }

      // layout: right column on desktop, top band on phones/tablets
      const resize = () => {
        const w = host.clientWidth, h = host.clientHeight
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        const halfH = Math.tan((20 * Math.PI) / 180) * 8, halfW = halfH * camera.aspect
        const wide = w >= 1024
        // phones/tablets: centre the swarm in the band above the headline (~27% of the screen height)
        const py = Math.min(h, window.innerHeight) * 0.27
        rig.position.set(wide ? halfW * 0.5 : 0, wide ? 0 : halfH * (1 - (2 * py) / h), 0)
        const pxPerUnit = h / (2 * halfH)
        rig.scale.setScalar(wide ? Math.min(1.05, halfW / 4.4) : Math.min(0.75, (window.innerHeight * 0.19) / (1.8 * pxPerUnit), halfW / 2.3))
        uni.uPR.value = renderer.getPixelRatio()
      }
      const ro = new ResizeObserver(resize)
      ro.observe(host)
      resize()

      // input
      let mx = 0, my = 0, smx = 0, smy = 0, hasMouse = false
      const onMove = (e: PointerEvent) => {
        const r = host.getBoundingClientRect()
        mx = ((e.clientX - r.left) / r.width) * 2 - 1
        my = -(((e.clientY - r.top) / r.height) * 2 - 1)
        hasMouse = e.pointerType === "mouse"
      }
      window.addEventListener("pointermove", onMove, { passive: true })

      // run only while visible
      let visible = true, raf = 0
      const clock = new THREE.Clock()
      const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3()
      const frame = () => {
        raf = requestAnimationFrame(frame)
        const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime
        uni.uTime.value = t * (reduced ? 0.2 : 1)
        uni.uMix.value = Math.min(1, uni.uMix.value + dt / 1.6)
        const settled = uni.uMix.value >= 1
        lineMat.opacity += ((settled ? (uni.uLight.value ? 0.28 : 0.22) : 0) - lineMat.opacity) * (1 - Math.exp(-dt * 3))
        smx += (mx - smx) * (1 - Math.exp(-dt * 4))
        smy += (my - smy) * (1 - Math.exp(-dt * 4))
        const flat = current === 1 || current === 3 || current === 4
        const spin = reduced ? 0 : flat ? Math.sin(t * 0.4) * 0.35 : t * 0.18
        rig.rotation.y += (spin + smx * 0.35 - rig.rotation.y) * (1 - Math.exp(-dt * 3))
        rig.rotation.x = -smy * 0.18
        if (hasMouse) {
          ray.setFromCamera(new THREE.Vector2(mx, my), camera)
          if (ray.ray.intersectPlane(plane, hit)) uni.uMouse.value.copy(hit)
        }
        renderer.render(scene, camera)
      }
      const play = () => { if (!raf && visible && !document.hidden) { clock.getDelta(); raf = requestAnimationFrame(frame) } }
      const pause = () => { cancelAnimationFrame(raf); raf = 0 }
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause() }, { threshold: 0.02 })
      io.observe(host)
      const onVis = () => (document.hidden ? pause() : play())
      document.addEventListener("visibilitychange", onVis)
      play()
      setReady(true)

      // auto tour
      const timer = window.setInterval(() => {
        if (!visible || document.hidden || reduced || performance.now() < manualUntil.current) return
        goTo((current + 1) % FORMS.length)
      }, CYCLE_MS)

      cleanup = () => {
        pause()
        clearInterval(timer)
        io.disconnect()
        ro.disconnect()
        document.removeEventListener("visibilitychange", onVis)
        window.removeEventListener("pointermove", onMove)
        geo.dispose(); mat.dispose(); lineGeo.dispose(); lineMat.dispose(); renderer.dispose()
        api.current = null
      }
    }

    // let the page paint first
    const idle = (window as any).requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 200))
    const handle = idle(() => start())
    return () => {
      disposed = true
      ;(window as any).cancelIdleCallback?.(handle)
      cleanup()
    }
  }, [])

  const f = FORMS[active]
  return (
    <div ref={wrap} className="pointer-events-none absolute inset-0" aria-hidden="false">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
      />
      <div className="pointer-events-auto absolute left-5 top-20 text-left lg:left-auto lg:right-10 lg:top-auto lg:bottom-10 lg:text-right">
        <p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">{f.tag}</p>
        <p className="mt-1 text-sm font-bold tracking-[-.02em] text-foreground/80 lg:text-3xl lg:text-foreground">{f.title}</p>
        <div className="mt-3 hidden flex-wrap gap-1.5 lg:flex lg:justify-end" role="group" aria-label="Constellation shapes">
          {FORMS.map((x, i) => (
            <button
              key={x.chip}
              type="button"
              onClick={() => { manualUntil.current = performance.now() + 8000; api.current?.goTo(i) }}
              aria-pressed={i === active}
              className={`min-h-8 border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[.12em] transition-all ${
                i === active
                  ? "border-primary text-primary shadow-[0_0_12px_-2px_hsl(var(--primary))]"
                  : "border-foreground/15 bg-background/40 text-foreground/55 hover:border-primary/60 hover:text-foreground"
              }`}
            >
              {x.chip}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
