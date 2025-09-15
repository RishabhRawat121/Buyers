import { NextRequest, NextResponse } from "next/server";
import { supabase } from "../../../../../lib/supabase";
import prisma from "../../../../../lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";

const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = signupSchema.parse(body);

    // ✅ Check if user already exists in Prisma
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 400 }
      );
    }

    // ✅ Check if user already exists in Supabase Auth
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) {
      console.error("Supabase list error:", listError);
      return NextResponse.json({ error: listError.message }, { status: 400 });
    }

    const alreadyInSupabase = users.users.find((u) => u.email === data.email);
    if (alreadyInSupabase) {
      return NextResponse.json(
        { error: "User already exists in Supabase" },
        { status: 400 }
      );
    }

    // ✅ Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // ✅ Create user in Supabase Auth WITHOUT confirmation email
    const { data: supabaseData, error: supabaseError } =
      await supabase.auth.admin.createUser({
        email: data.email,
        password: data.password,
        email_confirm: true, // ✅ immediately confirmed, no email sent
        user_metadata: { name: data.name },
      });

    if (supabaseError) {
      console.error("Supabase error:", supabaseError);
      return NextResponse.json({ error: supabaseError.message }, { status: 400 });
    }

    // ✅ Create user in Prisma
    const user = await prisma.user.create({
      data: {
        id: supabaseData.user?.id!,
        name: data.name,
        email: data.email,
        password: hashedPassword,
        emailVerified: true, // ✅ now verified immediately
      },
    });

    return NextResponse.json({
      message: "User registered successfully!",
      userId: user.id,
      supabaseUserId: supabaseData.user?.id,
      emailSent: false, // no confirmation email
    });

  } catch (err: any) {
    console.error("Signup error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
