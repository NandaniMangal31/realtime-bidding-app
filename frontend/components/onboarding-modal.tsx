"use client"

import { useState } from "react"
import { useApp } from "@/lib/app-context"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Zap, MousePointerClick, BarChart3 } from "lucide-react"

const STEPS = [
  {
    icon: Zap,
    title: "Real-Time Auctions",
    description:
      "All bids update instantly via WebSockets. You will see the latest price and leading bidder without any page refresh.",
  },
  {
    icon: MousePointerClick,
    title: "Place Your Bid",
    description:
      "Enter an amount higher than the current max bid and hit \"Place Bid\". Your bid will be validated and broadcast to all dealers instantly.",
  },
  {
    icon: BarChart3,
    title: "Track Bid History",
    description:
      "Click \"View History\" on any auction card to see a detailed timeline of all bids. Stay ahead of the competition!",
  },
]

export function OnboardingModal() {
  const { showOnboarding, dismissOnboarding } = useApp()
  const [step, setStep] = useState(0)

  const current = STEPS[step]
  const isLast = step === STEPS.length - 1
  const Icon = current.icon

  return (
    <Dialog open={showOnboarding} onOpenChange={(open) => !open && dismissOnboarding()}>
      <DialogContent className="border-border bg-card sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <Icon className="size-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
                {current.title}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Step {step + 1} of {STEPS.length}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <p className="text-sm leading-relaxed text-muted-foreground">{current.description}</p>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`size-2 rounded-full transition-all ${
                i === step ? "w-6 bg-primary" : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
              }`}
              aria-label={`Go to step ${i + 1}`}
            />
          ))}
        </div>

        <DialogFooter className="flex-row gap-2">
          <Button
            variant="ghost"
            onClick={dismissOnboarding}
            className="text-muted-foreground hover:text-foreground"
          >
            Skip
          </Button>
          <Button
            onClick={() => {
              if (isLast) {
                dismissOnboarding()
              } else {
                setStep((s) => s + 1)
              }
            }}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isLast ? "Start Bidding" : "Next"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
