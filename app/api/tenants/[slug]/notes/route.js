import { prisma } from "../../../../../lib/prisma";
import { NextResponse } from "next/server";
import { withAuth } from "../../../../../lib/auth";

async function handleGetNotes(request, { params }) {
  try {
    const { slug } = params;
    
    // Verify tenant slug matches user's tenant
    const tenant = await prisma.tenant.findUnique({
      where: { slug },
    });

    if (!tenant || tenant.id !== request.user.tenantId) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // Get notes for the current user's tenant only
    const notes = await prisma.note.findMany({
      where: { tenantId: request.user.tenantId },
    });
    
    return NextResponse.json(notes);
  } catch (err) {
    console.error("Get notes error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function handleCreateNote(request, { params }) {
  try {
    const { slug } = params;
    const body = await request.json();
    const { title, content } = body;

    // Validate required fields
    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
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

    // Check subscription limits for FREE plan - ADMIN users bypass limits
    if (tenant.plan === "FREE" && request.user.role !== "ADMIN") {
      const noteCount = await prisma.note.count({
        where: { tenantId: request.user.tenantId },
      });

      if (noteCount >= 3) {
        return NextResponse.json(
          { error: "Note limit reached, upgrade to Pro" },
          { status: 403 }
        );
      }
    }

    const note = await prisma.note.create({
      data: {
        title,
        content,
        userId: request.user.userId,
        tenantId: request.user.tenantId,
      },
    });

    return NextResponse.json(note, { status: 201 });
  } catch (err) {
    console.error("Create note error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handleGetNotes);
export const POST = withAuth(handleCreateNote);