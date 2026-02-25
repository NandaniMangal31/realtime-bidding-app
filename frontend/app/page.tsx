"use client"

import { AppProvider, useApp } from "@/lib/app-context"
import { LandingPage } from "@/components/landing-page"
import { LoginPage, SignupPage } from "@/components/auth-pages"
import { DealerDashboard } from "@/components/dealer-dashboard"

function AppRouter() {
  const { view } = useApp()

  switch (view) {
    case "landing":
      return <LandingPage />
    case "login":
      return <LoginPage />
    case "signup":
      return <SignupPage />
    case "dashboard":
      return <DealerDashboard />
    default:
      return <LandingPage />
  }
}

export default function Home() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  )
}
