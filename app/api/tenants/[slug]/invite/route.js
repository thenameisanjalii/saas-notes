import { prisma } from "../../../../../lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { withAuth } from "../../../../../lib/auth";

async function handleInviteUser(request, { params }) {
  try {
    const { slug } = params;
    const body = await request.json();
    const { email, role = "MEMBER" } = body;

    // Check if user is an admin
    if (request.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only admins can invite users" },
        { status: 403 }
      );
    }

    // Validate input
    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    if (!["ADMIN", "MEMBER"].includes(role)) {
      return NextResponse.json(
        { error: "Invalid role. Must be ADMIN or MEMBER" },
        { status: 400 }
      );
    }

    // Verify tenant slug matches user's tenant
    const tenant = await prisma.tenant.findUnique({
      where: { slug },
    });

    if (!tenant) {
      return NextResponse.json(
        { error: "Tenant not found" },
        { status: 404 }
      );
    }

    if (tenant.id !== request.user.tenantId) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 409 }
      );
    }

    // For this implementation, we'll create the user with a default password
    // In a real app, you'd send an invitation email with a setup link
    const defaultPassword = "password"; // Should be changed on first login
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    // Create user
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role,
        tenantId: tenant.id,
      },
      include: { tenant: true },
    });

    return NextResponse.json({
      message: "User invited successfully",
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        tenantId: newUser.tenantId,
        tenant: {
          id: newUser.tenant.id,
          name: newUser.tenant.name,
          slug: newUser.tenant.slug,
          plan: newUser.tenant.plan,
        },
      },
      // In a real app, don't return the password
      temporaryPassword: defaultPassword,
    }, { status: 201 });
  } catch (err) {
    console.error("Invite user error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export const POST = withAuth(handleInviteUser);