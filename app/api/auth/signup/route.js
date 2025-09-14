import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { prisma } from "../../../../lib/prisma";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key-for-development";

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password, tenantName, tenantId, role = "MEMBER" } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 409 });
    }

    let tenant;

    // If tenantId is provided, use existing tenant (for invitations)
    if (tenantId) {
      tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
      if (!tenant) {
        return NextResponse.json({ error: "Invalid tenant" }, { status: 400 });
      }
    } 
    // If tenantName is provided, create new tenant (for new signups)
    else if (tenantName) {
      const slug = tenantName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
      
      // Check if tenant with this slug already exists
      const existingTenant = await prisma.tenant.findUnique({ where: { slug } });
      if (existingTenant) {
        return NextResponse.json({ error: "Company name already taken" }, { status: 409 });
      }

      // Create tenant with FREE plan by default (schema default)
      tenant = await prisma.tenant.create({
        data: {
          name: tenantName,
          slug: slug,
          // plan: "FREE" is the default from schema, no need to specify
        },
      });
    } else {
      return NextResponse.json(
        { error: "Either tenantName or tenantId is required" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user - do NOT auto-upgrade tenant plan
    // Only explicit upgrade action should change plan to PRO
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role,
        tenantId: tenant.id,
      },
      include: { tenant: true },
    });

    // JWT payload
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        tenant: {
          id: user.tenant.id,
          name: user.tenant.name,
          slug: user.tenant.slug,
          plan: user.tenant.plan,
        },
      },
    }, { status: 201 });
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}