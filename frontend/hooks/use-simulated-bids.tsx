"use client"

import { useEffect, useRef, useCallback } from "react"
import { toast } from "sonner"

const COMPETITOR_NAMES = [
  "Sharma Traders",
  "Metro Auto Parts",
  "RoadKing Tyres",
  "National Rubber Co.",
  "Highway Motors",
  "KP Enterprises",
  "Gupta Tyres Ltd.",
  "Bharat Auto Supply",
]

// Simulates real-time incoming bids from other dealers
export function useSimulatedBids(
  auctions: { id: string; status: string; currentMaxBid: number; title: string }[],
  onNewBid: (auctionId: string, amount: number, bidderName: string) => void,
  enabled: boolean = true
) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const simulate = useCallback(() => {
    if (!enabled) return
    const liveAuctions = auctions.filter((a) => a.status === "LIVE")
    if (liveAuctions.length === 0) return

    const randomAuction = liveAuctions[Math.floor(Math.random() * liveAuctions.length)]
    const increment = Math.max(100, Math.round(randomAuction.currentMaxBid * (0.01 + Math.random() * 0.03)))
    const newAmount = randomAuction.currentMaxBid + increment
    const bidderName = COMPETITOR_NAMES[Math.floor(Math.random() * COMPETITOR_NAMES.length)]

    onNewBid(randomAuction.id, newAmount, bidderName)
    toast.info(`New bid on ${randomAuction.title.split(" ").slice(0, 3).join(" ")}...`, {
      description: `${bidderName} bid ${newAmount.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })}`,
      duration: 3000,
    })
  }, [auctions, enabled, onNewBid])

  useEffect(() => {
    if (!enabled) return

    const scheduleNext = () => {
      const delay = 6000 + Math.random() * 12000 // 6-18 seconds
      timeoutRef.current = setTimeout(() => {
        simulate()
        scheduleNext()
      }, delay)
    }

    scheduleNext()
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [simulate, enabled])
}
