"use client"

import { useApp } from "@/lib/app-context"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { X, Crown, TrendingUp, Clock } from "lucide-react"

function formatINR(amount: number) {
  return amount.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })
}

function timeAgo(date: Date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  return `${hours}h ago`
}

export function BidHistoryPanel() {
  const { auctions, selectedAuctionId, selectAuction, user } = useApp()

  const auction = auctions.find((a) => a.id === selectedAuctionId)

  if (!auction) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-secondary">
          <Clock className="size-6 text-muted-foreground" />
        </div>
        <div>
          <p className="font-medium text-foreground">No Auction Selected</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Click &quot;View History&quot; on any auction card to see live bid updates here.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
              Live Bid History
            </h3>
            <Badge className="bg-live/15 text-live border-live/30 text-xs">
              {auction.bids.length} bids
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">{auction.title}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => selectAuction(null)}
          className="size-8 text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
          <span className="sr-only">Close panel</span>
        </Button>
      </div>

      {/* Current leader banner */}
      {auction.leadingBidderName && (
        <div className="flex items-center gap-3 border-b border-border bg-primary/5 px-5 py-3">
          <div className="flex size-8 items-center justify-center rounded-full bg-warning/15">
            <Crown className="size-4 text-warning" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">Current Leader</p>
            <p className="text-sm font-semibold text-foreground">
              {auction.leadingBidderName}
              {user?.id === auction.leadingBidderId && (
                <span className="ml-1.5 text-xs font-medium text-primary">(You)</span>
              )}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Max Bid</p>
            <p className="text-sm font-bold tabular-nums text-primary">
              {formatINR(auction.currentMaxBid)}
            </p>
          </div>
        </div>
      )}

      {/* Bid list */}
      <ScrollArea className="flex-1">
        <div className="flex flex-col">
          {auction.bids.length === 0 ? (
            <div className="flex flex-col items-center gap-2 p-8 text-center">
              <TrendingUp className="size-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No bids yet. Be the first!</p>
            </div>
          ) : (
            auction.bids.map((bid, index) => {
              const isTop = index === 0
              const isCurrentUser = bid.bidderId === user?.id
              return (
                <div
                  key={bid.id}
                  className={`flex items-center gap-3 border-b border-border px-5 py-3 transition-colors ${
                    isTop ? "bg-primary/5" : ""
                  }`}
                >
                  {/* Rank */}
                  <div
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isTop
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {index + 1}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-sm font-medium truncate ${isCurrentUser ? "text-primary" : "text-foreground"}`}>
                        {bid.bidderName}
                      </span>
                      {isCurrentUser && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">You</Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">{timeAgo(bid.timestamp)}</span>
                  </div>

                  {/* Amount */}
                  <span className={`text-sm font-bold tabular-nums ${isTop ? "text-primary" : "text-foreground"}`}>
                    {formatINR(bid.amount)}
                  </span>
                </div>
              )
            })
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
