// src/app/api/buyers/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../lib/prisma";
import { z } from "zod";

// Schema for creating a buyer
const buyerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email().optional(),
  phone: z.string().min(10).max(15),
  city: z.enum(["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"]),
  propertyType: z.enum(["Apartment", "Villa", "Plot", "Office", "Retail"]),
  bhk: z.enum(["1", "2", "3", "4", "Studio"]).optional(),
  purpose: z.enum(["Buy", "Rent"]),
  budgetMin: z.number().optional(),
  budgetMax: z.number().optional(),
  timeline: z.enum(["0-3m", "3-6m", ">6m", "Exploring"]),
  source: z.enum(["Website", "Referral", "Walk-in", "Call", "Other"]),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
});

// GET buyers list
export async function GET(req: NextRequest) {
  try {
    const buyers = await prisma.buyer.findMany({
      orderBy: { updatedAt: "desc" },
      take: 10, // example pagination
      include: {
        owner: { select: { name: true, email: true } }, // include owner info
      },
    });
    return NextResponse.json({ buyers });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST create new buyer
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = buyerSchema.parse(body);

    // ✅ Pick a real user for the ownerId
    const firstUser = await prisma.user.findFirst();
    if (!firstUser) {
      return NextResponse.json(
        { error: "No users exist yet. Create a user first." },
        { status: 400 }
      );
    }

    // ✅ Create the new buyer
    const newBuyer = await prisma.buyer.create({
      data: {
        ...data,
        ownerId: firstUser.id,
      },
    });

    // ✅ Create buyer_history entry
    await prisma.buyerHistory.create({
      data: {
        buyerId: newBuyer.id,
        changedBy: firstUser.name, // name of the user who created
        diff: { created: true, ...data },
      },
    });

    return NextResponse.json({ buyer: newBuyer });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
