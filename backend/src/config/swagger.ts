import swaggerJsdoc from "swagger-jsdoc"
import { env } from "./env"

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Regrip Real-Time Bidding API",
      version: "1.0.0"
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}/api`
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    },
    security: [{ bearerAuth: [] }]
  },
  apis: []
})
