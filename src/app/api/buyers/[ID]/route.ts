// src/app/api/buyers/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";
import { z } from "zod";

// Schema for updating a buyer
const buyerUpdateSchema = z.object({
  fullName: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(10).max(15).optional(),
  city: z.enum(["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"]).optional(),
  propertyType: z.enum(["Apartment", "Villa", "Plot", "Office", "Retail"]).optional(),
  bhk: z.enum(["1", "2", "3", "4", "Studio"]).optional(),
  purpose: z.enum(["Buy", "Rent"]).optional(),
  budgetMin: z.number().optional(),
  budgetMax: z.number().optional(),
  timeline: z.enum(["0-3m", "3-6m", ">6m", "Exploring"]).optional(),
  source: z.enum(["Website", "Referral", "Walk-in", "Call", "Other"]).optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(["New","Qualified","Contacted","Visited","Negotiation","Converted","Dropped"]).optional(),
});

// Utility to get ID from URL
function getBuyerId(req: NextRequest) {
  const segments = req.nextUrl.pathname.split("/");
  return segments[segments.length - 1]; // last segment is the ID
}

// GET buyer by ID
export async function GET(req: NextRequest) {
  const id = getBuyerId(req);
  if (!id) return NextResponse.json({ error: "Buyer ID is required" }, { status: 400 });

  try {
    const buyer = await prisma.buyer.findUnique({
      where: { id },
      include: { owner: { select: { name: true, email: true } } },
    });

    if (!buyer) return NextResponse.json({ error: "Buyer not found" }, { status: 404 });

    return NextResponse.json({ buyer });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PUT update buyer by ID
export async function PUT(req: NextRequest) {
  const id = getBuyerId(req);
  if (!id) return NextResponse.json({ error: "Buyer ID is required" }, { status: 400 });

  try {
    const body = await req.json();
    const data = buyerUpdateSchema.parse(body);

    const updatedBuyer = await prisma.buyer.update({
      where: { id },
      data,
      include: { owner: { select: { name: true, email: true } } },
    });

    return NextResponse.json({ buyer: updatedBuyer });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

// DELETE buyer by ID
export async function DELETE(req: NextRequest) {
  const id = getBuyerId(req);
  if (!id) return NextResponse.json({ error: "Buyer ID is required" }, { status: 400 });

  try {
    await prisma.buyer.delete({ where: { id } });
    return NextResponse.json({ message: "Buyer deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
