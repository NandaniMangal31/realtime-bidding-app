"use client"

export interface User {
  id: string
  name: string
  email: string
  role: "DEALER" | "ADMIN"
}

export interface Bid {
  id: string
  auctionId: string
  bidderId: string
  bidderName: string
  amount: number
  timestamp: Date
}

export interface Auction {
  id: string
  title: string
  description: string
  imageUrl: string
  tyreSize: string
  tyreType: string
  quantity: number
  startingPrice: number
  currentMaxBid: number
  leadingBidderId: string
  leadingBidderName: string
  status: "LIVE" | "UPCOMING" | "CLOSED"
  endsAt: Date
  bids: Bid[]
}

// Mock data for demo purposes
export const MOCK_AUCTIONS: Auction[] = [
  {
    id: "auc-001",
    title: "Premium 295/80R22.5 Retreaded Tyres",
    description: "High-quality retreaded commercial vehicle tyres with full warranty. Batch of 20 units.",
    imageUrl: "/images/tyre-1.jpg",
    tyreSize: "295/80R22.5",
    tyreType: "Retreaded - Lug Pattern",
    quantity: 20,
    startingPrice: 8500,
    currentMaxBid: 12400,
    leadingBidderId: "user-003",
    leadingBidderName: "Sharma Traders",
    status: "LIVE",
    endsAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
    bids: [
      { id: "bid-1", auctionId: "auc-001", bidderId: "user-003", bidderName: "Sharma Traders", amount: 12400, timestamp: new Date(Date.now() - 30000) },
      { id: "bid-2", auctionId: "auc-001", bidderId: "user-005", bidderName: "RoadKing Tyres", amount: 11800, timestamp: new Date(Date.now() - 120000) },
      { id: "bid-3", auctionId: "auc-001", bidderId: "user-002", bidderName: "Metro Auto Parts", amount: 11200, timestamp: new Date(Date.now() - 300000) },
      { id: "bid-4", auctionId: "auc-001", bidderId: "user-003", bidderName: "Sharma Traders", amount: 10500, timestamp: new Date(Date.now() - 600000) },
      { id: "bid-5", auctionId: "auc-001", bidderId: "user-004", bidderName: "National Rubber Co.", amount: 9800, timestamp: new Date(Date.now() - 900000) },
      { id: "bid-6", auctionId: "auc-001", bidderId: "user-002", bidderName: "Metro Auto Parts", amount: 9200, timestamp: new Date(Date.now() - 1200000) },
    ],
  },
  {
    id: "auc-002",
    title: "Economy 10.00R20 Re-Engineered Tyres",
    description: "Cost-effective re-engineered truck tyres, ideal for short-haul routes. Batch of 40 units.",
    imageUrl: "/images/tyre-2.jpg",
    tyreSize: "10.00R20",
    tyreType: "Re-Engineered - Rib Pattern",
    quantity: 40,
    startingPrice: 5200,
    currentMaxBid: 7300,
    leadingBidderId: "user-002",
    leadingBidderName: "Metro Auto Parts",
    status: "LIVE",
    endsAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
    bids: [
      { id: "bid-7", auctionId: "auc-002", bidderId: "user-002", bidderName: "Metro Auto Parts", amount: 7300, timestamp: new Date(Date.now() - 60000) },
      { id: "bid-8", auctionId: "auc-002", bidderId: "user-006", bidderName: "Highway Motors", amount: 6800, timestamp: new Date(Date.now() - 240000) },
      { id: "bid-9", auctionId: "auc-002", bidderId: "user-004", bidderName: "National Rubber Co.", amount: 6200, timestamp: new Date(Date.now() - 480000) },
      { id: "bid-10", auctionId: "auc-002", bidderId: "user-002", bidderName: "Metro Auto Parts", amount: 5800, timestamp: new Date(Date.now() - 720000) },
    ],
  },
  {
    id: "auc-003",
    title: "Heavy-Duty 12.00R24 Mining Tyres",
    description: "Ultra-durable retreaded mining tyres for off-road applications. Batch of 10 units.",
    imageUrl: "/images/tyre-3.jpg",
    tyreSize: "12.00R24",
    tyreType: "Retreaded - Block Pattern",
    quantity: 10,
    startingPrice: 15000,
    currentMaxBid: 18900,
    leadingBidderId: "user-005",
    leadingBidderName: "RoadKing Tyres",
    status: "LIVE",
    endsAt: new Date(Date.now() + 1 * 60 * 60 * 1000),
    bids: [
      { id: "bid-11", auctionId: "auc-003", bidderId: "user-005", bidderName: "RoadKing Tyres", amount: 18900, timestamp: new Date(Date.now() - 45000) },
      { id: "bid-12", auctionId: "auc-003", bidderId: "user-003", bidderName: "Sharma Traders", amount: 18200, timestamp: new Date(Date.now() - 180000) },
      { id: "bid-13", auctionId: "auc-003", bidderId: "user-005", bidderName: "RoadKing Tyres", amount: 17500, timestamp: new Date(Date.now() - 360000) },
    ],
  },
  {
    id: "auc-004",
    title: "Budget 7.50R16 Light Truck Tyres",
    description: "Affordable retreaded tyres for light commercial vehicles. Batch of 60 units.",
    imageUrl: "/images/tyre-4.jpg",
    tyreSize: "7.50R16",
    tyreType: "Retreaded - Mixed Pattern",
    quantity: 60,
    startingPrice: 3200,
    currentMaxBid: 3200,
    leadingBidderId: "",
    leadingBidderName: "",
    status: "UPCOMING",
    endsAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    bids: [],
  },
]

export const MOCK_USER: User = {
  id: "user-001",
  name: "Rajesh Kumar",
  email: "rajesh@example.com",
  role: "DEALER",
}
