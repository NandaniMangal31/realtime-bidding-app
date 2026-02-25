import { Server } from "socket.io"
import type { Server as HttpServer } from "http"
import { verifyJwt } from "../utils/jwt"
import { redis } from "../config/redis"

export function createSocketServer(httpServer: HttpServer, allowedOrigin: string) {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigin,
      methods: ["GET", "POST"]
    }
  })

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined
    if (!token) {
      return next(new Error("Unauthorized"))
    }
    try {
      const payload = verifyJwt(token)
      ;(socket as any).user = payload
      return next()
    } catch {
      return next(new Error("Unauthorized"))
    }
  })

  io.on("connection", (socket) => {
    socket.on("ping", () => {
      socket.emit("bid_update", {
        auctionId: "",
        amount: 0,
        bidderId: ""
      })
    })
  })

  const sub = redis.duplicate()
  sub.subscribe("bids", (err) => {
    if (err) {
      // eslint-disable-next-line no-console
      console.error("Failed to subscribe to bids channel", err)
    }
  })
  sub.on("message", (_channel, message) => {
    try {
      const parsed = JSON.parse(message) as {
        type: string
        payload: {
          auctionId: string
          amount: number
          bidderId: string
          bidderName: string
          bidId: string
          createdAt: string
        }
      }
      if (parsed.type === "NEW_BID") {
        ;(io as any).emit("bid_update", parsed.payload)
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error("Invalid pub/sub message", e)
    }
  })

  return io
}
