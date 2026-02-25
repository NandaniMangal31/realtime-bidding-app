"use client"

import { useApp } from "@/lib/app-context"
import {
  Zap,
  Shield,
  BarChart3,
  ChevronRight,
  Gauge,
  Users,
  Timer,
} from "lucide-react"
import { Button } from "@/components/ui/button"

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType
  title: string
  description: string
}) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40">
      <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="size-6 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}

function StatBlock({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-3xl font-bold tracking-tight text-foreground lg:text-4xl">{value}</span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  )
}

export function LandingPage() {
  const { setView } = useApp()

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
              <Gauge className="size-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
              Regrip
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => setView("login")}
              className="text-muted-foreground hover:text-foreground"
            >
              Sign In
            </Button>
            <Button onClick={() => setView("signup")} className="bg-primary text-primary-foreground hover:bg-primary/90">
              Join Auction
            </Button>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.72_0.19_160/0.08),transparent_70%)]" />
        <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-8 px-4 py-20 text-center lg:px-8 lg:py-32">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            Live Auctions Running Now
          </div>
          <h1
            className="max-w-4xl text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-7xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Real-Time Bidding for Premium Tyres
          </h1>
          <p className="max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl">
            Join India&apos;s leading real-time auction platform for high-quality re-engineered tyres.
            Compete with dealers nationwide and secure the best inventory at the best price.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <Button
              size="lg"
              onClick={() => setView("signup")}
              className="bg-primary px-8 py-6 text-base font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Login / Join Auction
              <ChevronRight className="ml-1 size-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setView("login")}
              className="border-border px-8 py-6 text-base text-foreground hover:bg-secondary"
            >
              Sign In to Dashboard
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card/50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 md:grid-cols-4 lg:px-8">
          <StatBlock value="2,400+" label="Active Dealers" />
          <StatBlock value="850+" label="Auctions Completed" />
          <StatBlock value="98.7%" label="Bid Success Rate" />
          <StatBlock value="<50ms" label="Update Latency" />
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="mb-12 text-center">
          <h2
            className="text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Built for High-Stakes Bidding
          </h2>
          <p className="mt-4 text-muted-foreground">
            Every millisecond counts. Our platform ensures fairness, speed, and data integrity.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            icon={Zap}
            title="Real-Time WebSocket Sync"
            description="Bids update instantly across all connected sessions. Zero page refreshes needed."
          />
          <FeatureCard
            icon={Shield}
            title="Race Condition Protection"
            description="Database-level row locking ensures strict data integrity even under 100+ concurrent bids."
          />
          <FeatureCard
            icon={BarChart3}
            title="Live Bid Analytics"
            description="Track bid history, price trends, and competing dealer activity in real time."
          />
          <FeatureCard
            icon={Timer}
            title="Countdown Timers"
            description="Every auction has a precise countdown. No second-guessing when the hammer falls."
          />
          <FeatureCard
            icon={Users}
            title="Role-Based Access"
            description="Dealers bid, admins manage. JWT-based authentication with strict RBAC controls."
          />
          <FeatureCard
            icon={Gauge}
            title="High-Performance Engine"
            description="Optimized for high-concurrency traffic with Redis Pub/Sub and connection pooling."
          />
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-20 text-center lg:px-8">
          <h2
            className="text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Ready to Place Your First Bid?
          </h2>
          <p className="max-w-xl text-muted-foreground">
            Create your dealer account in seconds and start bidding on premium tyre inventory.
          </p>
          <Button
            size="lg"
            onClick={() => setView("signup")}
            className="bg-primary px-8 py-6 text-base font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Login / Join Auction
            <ChevronRight className="ml-1 size-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Gauge className="size-4 text-primary" />
            <span>Regrip India Pvt. Ltd.</span>
          </div>
          <span className="text-sm text-muted-foreground">Real-Time Bidding Platform</span>
        </div>
      </footer>
    </div>
  )
}
