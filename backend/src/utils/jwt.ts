import jwt from "jsonwebtoken"
import { env } from "../config/env"
import type { Role } from "../types/domain"

export interface JwtPayload {
  sub: string
  role: Role
}

export function signJwt(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "8h" })
}

export function verifyJwt(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload
}
