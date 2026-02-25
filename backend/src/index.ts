import "express-async-errors"
import express from "express"
import cors from "cors"
import morgan from "morgan"
import http from "http"
import swaggerUi from "swagger-ui-express"
import { env } from "./config/env"
import { swaggerSpec } from "./config/swagger"
import { authRouter } from "./routes/authRoutes"
import { auctionRouter } from "./routes/auctionRoutes"
import { bidRouter } from "./routes/bidRoutes"
import { createSocketServer } from "./sockets"

const app = express()

app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }))
app.use(express.json())
app.use(morgan("dev"))

app.use("/api/auth", authRouter)
app.use("/api/auctions", auctionRouter)
app.use("/api/bids", bidRouter)
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec))

const server = http.createServer(app)

createSocketServer(server, env.CORS_ORIGIN)

server.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on port ${env.PORT}`)
})
