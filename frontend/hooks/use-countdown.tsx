"use client"

import { useState, useEffect } from "react"

export function useCountdown(targetDate: Date) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(targetDate))

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft(targetDate))
    }, 1000)
    return () => clearInterval(timer)
  }, [targetDate])

  return timeLeft
}

function getTimeLeft(target: Date) {
  const diff = Math.max(0, target.getTime() - Date.now())
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)
  return { hours, minutes, seconds, total: diff }
}

export function CountdownDisplay({ targetDate }: { targetDate: Date }) {
  const { hours, minutes, seconds } = useCountdown(targetDate)

  return (
    <div className="flex items-center gap-1 font-mono text-sm">
      <TimeUnit value={hours} label="h" />
      <span className="text-muted-foreground">:</span>
      <TimeUnit value={minutes} label="m" />
      <span className="text-muted-foreground">:</span>
      <TimeUnit value={seconds} label="s" />
    </div>
  )
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  return (
    <span className="tabular-nums text-foreground">
      {String(value).padStart(2, "0")}
      <span className="text-xs text-muted-foreground">{label}</span>
    </span>
  )
}
