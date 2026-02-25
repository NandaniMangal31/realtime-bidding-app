import { prisma } from "../config/prisma"
import bcrypt from "bcryptjs"
import { signJwt } from "../utils/jwt"
import type { Role } from "../types/domain"

const DEALER_ROLE: Role = "DEALER"

export async function registerDealer(name: string, email: string, password: string) {
  const hashed = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: { name, email, password: hashed, role: DEALER_ROLE }
  })
  const token = signJwt({ sub: user.id, role: user.role as Role })
  return { user: { id: user.id, name: user.name, email: user.email, role: user.role as Role }, token }
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return null
  const ok = await bcrypt.compare(password, user.password)
  if (!ok) return null
  const token = signJwt({ sub: user.id, role: user.role as Role })
  return { user: { id: user.id, name: user.name, email: user.email, role: user.role as Role }, token }
}
