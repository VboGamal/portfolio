"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"
import { useTheme } from "next-themes"

const NeonScene = dynamic(() => import("./neon-scene"), { ssr: false })

function hasWebGL() {
  try {
    const c = document.createElement("canvas")
    return !!(c.getContext("webgl2") || c.getContext("webgl"))
  } catch {
    return false
  }
}

/** Fixed full-screen 3D layer that sits behind every section. */
export function SceneLayer() {
  const { resolvedTheme } = useTheme()
  const [ready, setReady] = useState(false)
  const [webgl, setWebgl] = useState(true)

  useEffect(() => {
    setWebgl(hasWebGL())
    // let the first paint happen before spinning up WebGL
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      {/* CSS fallback / first-paint glow */}
      <div className="scene-fallback absolute inset-0" />
      {ready && webgl && (
        <div className="absolute inset-0 animate-[scene-in_1.6s_ease-out_both]">
          <NeonScene light={resolvedTheme === "light"} />
        </div>
      )}
      {/* film grain + scanlines on top of the canvas */}
      <div className="scene-grain absolute inset-0" />
    </div>
  )
}
