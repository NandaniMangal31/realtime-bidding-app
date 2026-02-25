import { Request, Response, NextFunction } from "express"
import { verifyJwt, JwtPayload } from "../utils/jwt"
import type { Role } from "../types/domain"
import { StatusCodes } from "http-status-codes"

export interface AuthRequest extends Request {
  user?: JwtPayload
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Missing token" })
  }
  const token = authHeader.substring("Bearer ".length)
  try {
    const payload = verifyJwt(token)
    req.user = payload
    next()
  } catch {
    return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid token" })
  }
}

export function requireRole(role: Role) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== role) {
      return res.status(StatusCodes.FORBIDDEN).json({ message: "Forbidden" })
    }
    next()
  }
}
