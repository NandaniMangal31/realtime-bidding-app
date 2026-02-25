"use client"

import { useState, useRef } from "react"
import { useApp } from "@/lib/app-context"
import type { Auction } from "@/lib/store"
import { CountdownDisplay } from "@/hooks/use-countdown"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Timer,
  TrendingUp,
  Crown,
  Package,
  Ruler,
  ChevronRight,
} from "lucide-react"
import { toast } from "sonner"

function formatINR(amount: number) {
  return amount.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })
}

export function AuctionCard({
  auction,
  onSelect,
}: {
  auction: Auction
  onSelect: (id: string) => void
}) {
  const { placeBid, user } = useApp()
  const [bidAmount, setBidAmount] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const isLive = auction.status === "LIVE"
  const isLeading = user?.id === auction.leadingBidderId
  const suggestedBid = auction.currentMaxBid + Math.max(100, Math.round(auction.currentMaxBid * 0.02))

  const handlePlaceBid = async () => {
    const amount = Number(bidAmount)
    if (!amount || amount <= 0) {
      toast.error("Enter a valid bid amount")
      return
    }
    setIsSubmitting(true)
    const result = await placeBid(auction.id, amount)
    setIsSubmitting(false)

    if (result.success) {
      toast.success(result.message)
      setBidAmount("")
    } else {
      toast.error(result.message)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handlePlaceBid()
    }
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-primary/30">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          {isLive ? (
            <Badge className="bg-live/15 text-live border-live/30 gap-1.5">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-live opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-live" />
              </span>
              LIVE
            </Badge>
          ) : auction.status === "UPCOMING" ? (
            <Badge variant="secondary" className="gap-1.5">
              <Timer className="size-3" />
              UPCOMING
            </Badge>
          ) : (
            <Badge variant="outline">CLOSED</Badge>
          )}
        </div>
        {isLive && (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Timer className="size-3.5" />
            <CountdownDisplay targetDate={auction.endsAt} />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h3 className="text-base font-semibold leading-snug text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
            {auction.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground line-clamp-2">
            {auction.description}
          </p>
        </div>

        {/* Meta */}
        <div className="grid grid-cols-3 gap-3">
          <MetaItem icon={Ruler} label="Size" value={auction.tyreSize} />
          <MetaItem icon={Package} label="Qty" value={`${auction.quantity} units`} />
          <MetaItem icon={TrendingUp} label="Start" value={formatINR(auction.startingPrice)} />
        </div>

        {/* Current Bid */}
        <div className="rounded-lg border border-border bg-secondary/50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Current Highest Bid</span>
              <div className="mt-1 text-2xl font-bold tabular-nums text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
                {formatINR(auction.currentMaxBid)}
              </div>
            </div>
            {auction.leadingBidderName && (
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Leading Bidder</span>
                <div className="flex items-center gap-1.5">
                  <Crown className="size-3.5 text-warning" />
                  <span className="text-sm font-medium text-foreground">
                    {auction.leadingBidderName}
                  </span>
                </div>
                {isLeading && (
                  <span className="text-xs font-medium text-primary">{"That's you!"}</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bid Input */}
        {isLive && (
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  {"₹"}
                </span>
                <Input
                  ref={inputRef}
                  type="number"
                  placeholder={suggestedBid.toString()}
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  onKeyDown={handleKeyDown}
                  min={auction.currentMaxBid + 1}
                  className="border-border bg-secondary pl-7 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary"
                />
              </div>
              <Button
                onClick={handlePlaceBid}
                disabled={isSubmitting || !isLive}
                className="bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                ) : (
                  "Place Bid"
                )}
              </Button>
            </div>
            <button
              onClick={() => setBidAmount(suggestedBid.toString())}
              className="text-left text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              Suggested: {formatINR(suggestedBid)}
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-border px-5 py-3">
        <button
          onClick={() => onSelect(auction.id)}
          className="flex w-full items-center justify-between text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <span>
            {auction.bids.length} bid{auction.bids.length !== 1 ? "s" : ""} placed
          </span>
          <span className="flex items-center gap-1">
            View History
            <ChevronRight className="size-3.5" />
          </span>
        </button>
      </div>
    </div>
  )
}

function MetaItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType
  label: string
  value: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        <Icon className="size-3" />
        {label}
      </span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  )
}
