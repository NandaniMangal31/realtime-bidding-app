import { prisma } from "../config/prisma"
import type { AuctionStatus, Role } from "../types/domain"

export async function listAuctions() {
  return prisma.auction.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      bids: {
        orderBy: { createdAt: "desc" },
        take: 50,
        include: { bidder: true }
      }
    }
  })
}

export async function createAuction(
  userId: string,
  role: Role,
  data: {
    title: string
    description: string
    imageUrl: string
    tyreSize: string
    tyreType: string
    quantity: number
    startingPrice: number
    endsAt: Date
  }
) {
  if (role !== "ADMIN") {
    throw new Error("Only ADMIN can create auctions")
  }

  return prisma.auction.create({
    data: {
      ...data,
      currentMaxBid: data.startingPrice,
      status: "UPCOMING" as AuctionStatus,
      creatorId: userId
    }
  })
}

export async function startAuction(auctionId: string, userId: string, role: Role) {
  if (role !== "ADMIN") {
    throw new Error("Only ADMIN can start auctions")
  }

  const auction = await prisma.auction.findUnique({ where: { id: auctionId } })
  if (!auction) throw new Error("Auction not found")

  return prisma.auction.update({
    where: { id: auctionId },
    data: { status: "LIVE" }
  })
}
