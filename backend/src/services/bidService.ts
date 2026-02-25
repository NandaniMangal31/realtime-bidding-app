import { prisma } from "../config/prisma"
import type { AuctionStatus, Role } from "../types/domain"
import { redis } from "../config/redis"

export async function placeBidTransactional(params: {
  auctionId: string
  bidderId: string
  role: Role
  amount: number
  requestId: string
}) {
  const { auctionId, bidderId, role, amount, requestId } = params

  if (role !== "DEALER") {
    throw new Error("Only DEALER can place bids")
  }
  if (amount <= 0) {
    throw new Error("Bid amount must be positive")
  }

  const result = await prisma.$transaction(
    async (tx: any) => {
      const existing = await tx.bid.findUnique({ where: { requestId } })
      if (existing) {
        return { bid: existing, auction: await tx.auction.findUniqueOrThrow({ where: { id: existing.auctionId } }) }
      }

      const auction = (await tx.$queryRawUnsafe(
        "SELECT * FROM \"Auction\" WHERE id = $1 FOR UPDATE",
        auctionId
      )) as any

      if (!auction || !auction[0]) {
        throw new Error("Auction not found")
      }
      const a = auction[0] as {
        id: string
        status: AuctionStatus
        currentMaxBid: number
        endsAt: Date
      }

      if (a.status !== "LIVE") {
        throw new Error("Cannot bid on non-live auction")
      }

      if (a.endsAt && new Date(a.endsAt) <= new Date()) {
        throw new Error("Auction has ended")
      }

      if (amount <= a.currentMaxBid) {
        throw new Error("Bid must be higher than current max")
      }

      const bid = await tx.bid.create({
        data: {
          amount,
          auctionId,
          bidderId,
          requestId
        },
        include: {
          bidder: true
        }
      })

      const updatedAuction = await tx.auction.update({
        where: { id: auctionId },
        data: {
          currentMaxBid: amount,
          leadingBidderId: bidderId
        }
      })

      return { bid, auction: updatedAuction }
    },
    { isolationLevel: "Serializable" }
  )

  await redis.publish(
    "bids",
    JSON.stringify({
      type: "NEW_BID",
      payload: {
        auctionId: result.auction.id,
        amount: result.bid.amount,
        bidderId: result.bid.bidderId,
        bidderName: result.bid.bidder?.name ?? "Dealer",
        bidId: result.bid.id,
        createdAt: result.bid.createdAt
      }
    })
  )

  return result
}
