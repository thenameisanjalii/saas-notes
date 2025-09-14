import { prisma } from "../../../../../lib/prisma";
import { NextResponse } from "next/server";
import { withAuth } from "../../../../../lib/auth";

async function handleUpgradeTenant(request, { params }) {
  try {
    const { slug } = params;
    
    // Check if user is an admin
    if (request.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only admins can upgrade subscriptions" },
        { status: 403 }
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

    // Check if already on PRO plan
    if (tenant.plan === "PRO") {
      return NextResponse.json(
        { error: "Tenant is already on PRO plan" },
        { status: 400 }
      );
    }

    // Upgrade to PRO plan
    const updatedTenant = await prisma.tenant.update({
      where: { id: tenant.id },
      data: { plan: "PRO" },
    });

    return NextResponse.json({
      message: "Tenant upgraded to PRO plan successfully",
      tenant: {
        id: updatedTenant.id,
        name: updatedTenant.name,
        slug: updatedTenant.slug,
        plan: updatedTenant.plan,
      },
    });
  } catch (err) {
    console.error("Upgrade tenant error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export const POST = withAuth(handleUpgradeTenant);