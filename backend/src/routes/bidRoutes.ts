import { Router } from "express"
import { authenticate, requireRole } from "../middleware/auth"
import { placeBidHandler } from "../controllers/bidController"

export const bidRouter = Router()

bidRouter.post("/", authenticate, requireRole("DEALER"), placeBidHandler)
