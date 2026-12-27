import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth, authDb, ensureAuthDbConnection } from "@/lib/auth";

export async function POST(request) {
  try {
    await ensureAuthDbConnection();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        { message: "Authentication required." },
        { status: 401 },
      );
    }

    const callerRole = String(session.user.role || "").trim().toLowerCase();
    if (callerRole !== "admin") {
      return NextResponse.json(
        { message: "Only administrators can create operator accounts." },
        { status: 403 },
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 },
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (name.length < 2) {
      return NextResponse.json(
        { message: "Full name must be at least 2 characters." },
        { status: 400 },
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Enter a valid email address." },
        { status: 400 },
      );
    }
    if (!phone || phone.replace(/\D/g, "").length < 7) {
      return NextResponse.json(
        { message: "Enter a valid phone number." },
        { status: 400 },
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { message: "Temporary password must be at least 8 characters." },
        { status: 400 },
      );
    }

    // Create user via Better Auth without trusting any client-supplied role.
    const created = await auth.api.signUpEmail({
      body: {
        name,
        email,
        phone,
        password,
      },
    });

    const createdUserId = String(created?.user?.id || "");
    if (!createdUserId || !ObjectId.isValid(createdUserId)) {
      return NextResponse.json(
        { message: "Operator account could not be created." },
        { status: 500 },
      );
    }

    await ensureAuthDbConnection();
    await authDb.collection("user").updateOne(
      { _id: new ObjectId(createdUserId) },
      { $set: { role: "operator", isActive: true, updatedAt: new Date() } },
    );

    return NextResponse.json(
      {
        message: "Operator account created successfully.",
        data: {
          _id: createdUserId,
          name,
          email,
          phone,
          role: "operator",
          isActive: true,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error?.body?.message || error?.message || "Could not create operator account.";
    const status = error?.statusCode || (String(message).toLowerCase().includes("exist") ? 409 : 400);
    return NextResponse.json({ message }, { status });
  }
}
