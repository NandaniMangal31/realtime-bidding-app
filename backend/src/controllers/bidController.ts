import { Response } from "express"
import { z } from "zod"
import { placeBidTransactional } from "../services/bidService"
import { AuthRequest } from "../middleware/auth"
import { StatusCodes } from "http-status-codes"
import { randomUUID } from "crypto"

const bidSchema = z.object({
  auctionId: z.string().cuid(),
  amount: z.number().int().positive(),
  requestId: z.string().optional()
})

export async function placeBidHandler(req: AuthRequest, res: Response) {
  if (!req.user) {
    return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Unauthorized" })
  }

  const parsed = bidSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid data", errors: parsed.error.flatten() })
  }

  const { auctionId, amount } = parsed.data
  const requestId = parsed.data.requestId ?? randomUUID()

  try {
    const { auction, bid } = await placeBidTransactional({
      auctionId,
      bidderId: req.user.sub,
      role: req.user.role,
      amount,
      requestId
    })

    return res.status(StatusCodes.CREATED).json({
      auction,
      bid,
      requestId
    })
  } catch (err: any) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: err.message ?? "Bid failed" })
  }
}
