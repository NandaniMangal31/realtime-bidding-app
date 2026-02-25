"use client"

import { useApp } from "@/lib/app-context"
import { AuctionCard } from "@/components/auction-card"
import { BidHistoryPanel } from "@/components/bid-history-panel"
import { OnboardingModal } from "@/components/onboarding-modal"
import { ConnectionStatus } from "@/components/connection-status"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Gauge,
  LogOut,
  User as UserIcon,
} from "lucide-react"
import { toast } from "sonner"

export function DealerDashboard() {
  const { user, auctions, selectedAuctionId, selectAuction, logout } = useApp()

  const liveAuctions = auctions.filter((a) => a.status === "LIVE")
  const upcomingAuctions = auctions.filter((a) => a.status === "UPCOMING")

  const handleLogout = () => {
    toast.info("You have been signed out.")
    logout()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Dashboard Nav */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <nav className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
                <Gauge className="size-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold tracking-tight text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
                Regrip
              </span>
            </div>
            <ConnectionStatus />
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-1.5 sm:flex">
              <UserIcon className="size-3.5 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">{user?.name}</span>
              <Badge variant="outline" className="ml-1 text-xs">{user?.role}</Badge>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-4" />
              <span className="sr-only">Log out</span>
            </Button>
          </div>
        </nav>
      </header>

      {/* Dashboard Content */}
      <main className="mx-auto max-w-[1600px] px-4 py-6 lg:px-8">
        {/* Stats Bar */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Live Auctions" value={liveAuctions.length.toString()} accent />
          <StatCard label="Upcoming" value={upcomingAuctions.length.toString()} />
          <StatCard label="Your Role" value={user?.role || "DEALER"} />
          <StatCard label="Session" value="Active" accent />
        </div>

        {/* Main Grid */}
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Auctions Grid */}
          <div className="flex-1">
            {/* Live section */}
            {liveAuctions.length > 0 && (
              <section className="mb-8">
                <div className="mb-4 flex items-center gap-2">
                  <h2
                    className="text-xl font-bold text-foreground"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    Live Auctions
                  </h2>
                  <Badge className="bg-live/15 text-live border-live/30">
                    {liveAuctions.length} active
                  </Badge>
                </div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-2">
                  {liveAuctions.map((auction) => (
                    <AuctionCard
                      key={auction.id}
                      auction={auction}
                      onSelect={selectAuction}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Upcoming section */}
            {upcomingAuctions.length > 0 && (
              <section>
                <div className="mb-4 flex items-center gap-2">
                  <h2
                    className="text-xl font-bold text-foreground"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    Upcoming Auctions
                  </h2>
                  <Badge variant="secondary">{upcomingAuctions.length} scheduled</Badge>
                </div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-2">
                  {upcomingAuctions.map((auction) => (
                    <AuctionCard
                      key={auction.id}
                      auction={auction}
                      onSelect={selectAuction}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Bid History Sidebar */}
          <aside className={`w-full shrink-0 lg:w-96 ${selectedAuctionId ? "block" : "hidden lg:block"}`}>
            <div className="sticky top-20 h-[calc(100vh-6rem)]">
              <BidHistoryPanel />
            </div>
          </aside>
        </div>
      </main>

      {/* Onboarding */}
      <OnboardingModal />
    </div>
  )
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string
  value: string
  accent?: boolean
}) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-border bg-card p-4">
      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className={`text-lg font-bold ${accent ? "text-primary" : "text-foreground"}`} style={{ fontFamily: "var(--font-heading)" }}>
        {value}
      </span>
    </div>
  )
}
