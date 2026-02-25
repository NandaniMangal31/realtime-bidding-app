import { Request, Response } from "express"
import { z } from "zod"
import { login, registerDealer } from "../services/authService"
import { StatusCodes } from "http-status-codes"

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6)
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
})

export async function registerHandler(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid data", errors: parsed.error.flatten() })
  }
  const { name, email, password } = parsed.data
  const result = await registerDealer(name, email, password)
  return res.status(StatusCodes.CREATED).json(result)
}

export async function loginHandler(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid data", errors: parsed.error.flatten() })
  }
  const { email, password } = parsed.data
  const result = await login(email, password)
  if (!result) {
    return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid credentials" })
  }
  return res.json(result)
}
