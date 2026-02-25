import { Router } from "express"
import { authenticate, requireRole } from "../middleware/auth"
import { listAuctionsHandler, createAuctionHandler, startAuctionHandler } from "../controllers/auctionController"

export const auctionRouter = Router()

auctionRouter.get("/", authenticate, listAuctionsHandler)
auctionRouter.post("/", authenticate, requireRole("ADMIN"), createAuctionHandler)
auctionRouter.post("/start", authenticate, requireRole("ADMIN"), startAuctionHandler)
