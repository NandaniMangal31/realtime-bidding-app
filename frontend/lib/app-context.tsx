"use client"

import { createContext, useContext, useState, useCallback, useRef, useEffect, type ReactNode } from "react"
import { io, Socket } from "socket.io-client"
import { type Auction, type Bid, type User } from "@/lib/store"

type AppView = "landing" | "login" | "signup" | "dashboard"

interface AppState {
  view: AppView
  user: User | null
  auctions: Auction[]
  selectedAuctionId: string | null
  showOnboarding: boolean
  isConnected: boolean
  token: string | null
}

interface AppContextType extends AppState {
  setView: (view: AppView) => void
  login: (email: string, password: string) => Promise<boolean>
  signup: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => void
  placeBid: (auctionId: string, amount: number) => Promise<{ success: boolean; message: string }>
  receiveExternalBid: (auctionId: string, amount: number, bidderName: string) => void
  selectAuction: (id: string | null) => void
  dismissOnboarding: () => void
}

const AppContext = createContext<AppContextType | null>(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    view: "landing",
    user: null,
    auctions: [],
    selectedAuctionId: null,
    showOnboarding: true,
    isConnected: false,
    token: null,
  })

  const bidLockRef = useRef(false)
  const socketRef = useRef<Socket | null>(null)

  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api"
  const wsUrl = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:4000"

  const connectSocket = useCallback(
    (token: string) => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
      const socket = io(wsUrl, {
        transports: ["websocket"],
        auth: { token },
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
      })

      socket.on("connect", () => {
        setState((prev) => ({ ...prev, isConnected: true }))
      })

      socket.on("disconnect", () => {
        setState((prev) => ({ ...prev, isConnected: false }))
      })

      socket.on("bid_update", ({ auctionId, amount, bidderId, bidderName, bidId, createdAt }) => {
        setState((prev) => ({
          ...prev,
          auctions: prev.auctions.map((a) => {
            if (a.id !== auctionId || amount <= a.currentMaxBid) {
              return a
            }
            // Avoid duplicate if this bid is already present (e.g. own bid via HTTP)
            if (a.bids.some((b) => b.id === bidId)) {
              return {
                ...a,
                currentMaxBid: amount,
                leadingBidderId: bidderId,
                leadingBidderName: bidderName ?? a.leadingBidderName,
              }
            }
            const newBid: Bid = {
              id: bidId,
              auctionId,
              bidderId,
              bidderName: bidderName ?? "Dealer",
              amount,
              timestamp: createdAt ? new Date(createdAt) : new Date(),
            }
            return {
              ...a,
              currentMaxBid: amount,
              leadingBidderId: bidderId,
              leadingBidderName: bidderName ?? a.leadingBidderName,
              bids: [newBid, ...a.bids],
            }
          }),
        }))
      })

      socketRef.current = socket
    },
    [wsUrl]
  )

  useEffect(() => {
    return () => {
      socketRef.current?.disconnect()
    }
  }, [])

  const setView = useCallback((view: AppView) => {
    setState((prev) => ({ ...prev, view }))
  }, [])

  const fetchAuctions = useCallback(
    async (token: string) => {
      const res = await fetch(`${apiBase}/auctions`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (!res.ok) {
        throw new Error("Failed to load auctions")
      }
      const data = await res.json()
      setState((prev) => ({
        ...prev,
        auctions: data.map((a: any) => ({
          id: a.id,
          title: a.title,
          description: a.description,
          imageUrl: a.imageUrl,
          tyreSize: a.tyreSize,
          tyreType: a.tyreType,
          quantity: a.quantity,
          startingPrice: a.startingPrice,
          currentMaxBid: a.currentMaxBid,
          leadingBidderId: a.leadingBidderId ?? "",
          leadingBidderName: a.leadingBidder?.name ?? "",
          status: a.status,
          endsAt: new Date(a.endsAt),
          bids: (a.bids ?? []).map(
            (b: any): Bid => ({
              id: b.id,
              auctionId: b.auctionId,
              bidderId: b.bidderId,
              bidderName: b.bidder?.name ?? "Dealer",
              amount: b.amount,
              timestamp: new Date(b.createdAt),
            })
          ),
        })),
      }))
    },
    [apiBase]
  )

  const login = useCallback(
    async (email: string, password: string) => {
      if (!email || !password) return false
      const res = await fetch(`${apiBase}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      if (!res.ok) {
        return false
      }
      const data = await res.json()
      const { user, token } = data as { user: User; token: string }
      setState((prev) => ({
        ...prev,
        user,
        token,
        view: "dashboard",
        showOnboarding: true,
      }))
      connectSocket(token)
      await fetchAuctions(token)
      return true
    },
    [apiBase, connectSocket, fetchAuctions]
  )

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      if (!name || !email || !password) return false
      const res = await fetch(`${apiBase}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      })
      if (!res.ok) {
        return false
      }
      const data = await res.json()
      const { user, token } = data as { user: User; token: string }
      setState((prev) => ({
        ...prev,
        user,
        token,
        view: "dashboard",
        showOnboarding: true,
      }))
      connectSocket(token)
      await fetchAuctions(token)
      return true
    },
    [apiBase, connectSocket, fetchAuctions]
  )

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: null,
      token: null,
      view: "landing",
      selectedAuctionId: null,
    }))
    socketRef.current?.disconnect()
  }, [])

  const placeBid = useCallback(
    async (auctionId: string, amount: number): Promise<{ success: boolean; message: string }> => {
      // Idempotency - prevent double clicks
      if (bidLockRef.current) {
        return { success: false, message: "Bid already being processed..." }
      }
      bidLockRef.current = true
      try {
        const currentToken = state.token
        if (!currentToken || !state.user) {
          return { success: false, message: "You must be logged in to bid" }
        }

        const res = await fetch(`${apiBase}/bids`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${currentToken}`,
          },
          body: JSON.stringify({ auctionId, amount }),
        })

        if (!res.ok) {
          const error = await res.json().catch(() => null)
          const message = error?.message ?? "Bid failed"
          return { success: false, message }
        }

        const data = await res.json()
        const updatedAuction = data.auction
        const bid = data.bid

        setState((prev) => ({
          ...prev,
          auctions: prev.auctions.map((a) =>
            a.id === updatedAuction.id
              ? {
                  ...a,
                  currentMaxBid: updatedAuction.currentMaxBid,
                  leadingBidderId: updatedAuction.leadingBidderId ?? prev.user?.id ?? "",
                  leadingBidderName: prev.user?.name ?? a.leadingBidderName,
                  bids: [
                    {
                      id: bid.id,
                      auctionId: bid.auctionId,
                      bidderId: bid.bidderId,
                      bidderName: prev.user?.name ?? "You",
                      amount: bid.amount,
                      timestamp: new Date(bid.createdAt),
                    },
                    ...a.bids,
                  ],
                }
              : a
          ),
        }))

        return { success: true, message: "Bid placed successfully!" }
      } finally {
        setTimeout(() => {
          bidLockRef.current = false
        }, 500)
      }
    },
    [apiBase, state.token, state.user]
  )

  const selectAuction = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, selectedAuctionId: id }))
  }, [])

  const dismissOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, showOnboarding: false }))
  }, [])

  const receiveExternalBid = useCallback(
    (auctionId: string, amount: number, bidderName: string) => {
      const bidderId = `ext-${Date.now()}`
      const newBid: Bid = {
        id: `bid-ext-${Date.now()}`,
        auctionId,
        bidderId,
        bidderName,
        amount,
        timestamp: new Date(),
      }

      setState((prev) => ({
        ...prev,
        auctions: prev.auctions.map((a) =>
          a.id === auctionId && a.status === "LIVE" && amount > a.currentMaxBid
            ? {
                ...a,
                currentMaxBid: amount,
                leadingBidderId: bidderId,
                leadingBidderName: bidderName,
                bids: [newBid, ...a.bids],
              }
            : a
        ),
      }))
    },
    []
  )

  return (
    <AppContext.Provider
      value={{
        ...state,
        setView,
        login,
        signup,
        logout,
        placeBid,
        receiveExternalBid,
        selectAuction,
        dismissOnboarding,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}
