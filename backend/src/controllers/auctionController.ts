import { Response } from "express"
import { z } from "zod"
import { listAuctions, createAuction, startAuction } from "../services/auctionService"
import { AuthRequest } from "../middleware/auth"
import { StatusCodes } from "http-status-codes"

export async function listAuctionsHandler(_req: AuthRequest, res: Response) {
  const auctions = await listAuctions()
  return res.json(auctions)
}

const createAuctionSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  imageUrl: z.string().min(1),
  tyreSize: z.string().min(1),
  tyreType: z.string().min(1),
  quantity: z.number().int().positive(),
  startingPrice: z.number().int().nonnegative(),
  endsAt: z.string().datetime()
})

export async function createAuctionHandler(req: AuthRequest, res: Response) {
  if (!req.user) {
    return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Unauthorized" })
  }
  const parsed = createAuctionSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid data", errors: parsed.error.flatten() })
  }
  const auction = await createAuction(req.user.sub, req.user.role, {
    ...parsed.data,
    endsAt: new Date(parsed.data.endsAt)
  })
  return res.status(StatusCodes.CREATED).json(auction)
}

const startAuctionSchema = z.object({
  auctionId: z.string().cuid()
})

export async function startAuctionHandler(req: AuthRequest, res: Response) {
  if (!req.user) {
    return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Unauthorized" })
  }
  const parsed = startAuctionSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid data", errors: parsed.error.flatten() })
  }
  const auction = await startAuction(parsed.data.auctionId, req.user.sub, req.user.role)
  return res.json(auction)
}
