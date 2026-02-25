"use client"

import { useState, useEffect } from "react"
import { Wifi, WifiOff } from "lucide-react"

export function ConnectionStatus() {
  const [connected, setConnected] = useState(true)
  const [showReconnecting, setShowReconnecting] = useState(false)

  // Simulate occasional disconnect/reconnect for demo
  useEffect(() => {
    const interval = setInterval(() => {
      const random = Math.random()
      if (random < 0.03 && connected) {
        setConnected(false)
        setShowReconnecting(true)
        setTimeout(() => {
          setConnected(true)
          setTimeout(() => setShowReconnecting(false), 2000)
        }, 2000)
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [connected])

  if (!connected) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive">
        <WifiOff className="size-3.5" />
        <span>Reconnecting...</span>
      </div>
    )
  }

  if (showReconnecting) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
        <Wifi className="size-3.5" />
        <span>Reconnected</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary">
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
        <span className="relative inline-flex size-2 rounded-full bg-primary" />
      </span>
      <span>Live</span>
    </div>
  )
}
