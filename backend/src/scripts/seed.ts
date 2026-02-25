import bcrypt from "bcryptjs"
import { prisma } from "../config/prisma"

async function main() {
  console.log("Seeding database...")

  const adminEmail = "admin@regrip.in"
  const dealerEmail = "dealer@regrip.in"

  const adminPasswordHash = await bcrypt.hash("Admin@123", 10)
  const dealerPasswordHash = await bcrypt.hash("Dealer@123", 10)

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Regrip Admin",
      email: adminEmail,
      password: adminPasswordHash,
      role: "ADMIN" as any
    }
  })

  const dealer = await prisma.user.upsert({
    where: { email: dealerEmail },
    update: {},
    create: {
      name: "Demo Dealer",
      email: dealerEmail,
      password: dealerPasswordHash,
      role: "DEALER" as any
    }
  })

  const auctionCount = await prisma.auction.count()

  if (auctionCount === 0) {
    console.log("Creating demo auctions...")

    const now = new Date()

    const liveAuction = await prisma.auction.create({
      data: {
        title: "Premium 295/80R22.5 Retreaded Tyres",
        description: "High-quality retreaded commercial vehicle tyres with full warranty. Batch of 20 units.",
        imageUrl: "/images/tyre-1.jpg",
        tyreSize: "295/80R22.5",
        tyreType: "Retreaded - Lug Pattern",
        quantity: 20,
        startingPrice: 8500,
        currentMaxBid: 12400,
        status: "LIVE" as any,
        endsAt: new Date(now.getTime() + 2 * 60 * 60 * 1000),
        creatorId: admin.id,
        leadingBidderId: dealer.id
      }
    })

    await prisma.bid.createMany({
      data: [
        {
          amount: 12400,
          auctionId: liveAuction.id,
          bidderId: dealer.id
        }
      ]
    })

    await prisma.auction.create({
      data: {
        title: "Economy 10.00R20 Re-Engineered Tyres",
        description: "Cost-effective re-engineered truck tyres, ideal for short-haul routes. Batch of 40 units.",
        imageUrl: "/images/tyre-2.jpg",
        tyreSize: "10.00R20",
        tyreType: "Re-Engineered - Rib Pattern",
        quantity: 40,
        startingPrice: 5200,
        currentMaxBid: 5200,
        status: "UPCOMING" as any,
        endsAt: new Date(now.getTime() + 4 * 60 * 60 * 1000),
        creatorId: admin.id
      }
    })
  }

  console.log("Seed complete.")
}

main()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

