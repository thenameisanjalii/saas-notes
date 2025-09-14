import { prisma } from "../../../lib/prisma";
import { NextResponse } from "next/server";
import { withAuth } from "../../../lib/auth";

async function handleGetNotes(request) {
  try {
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

async function handleCreateNote(request) {
  try {
    const body = await request.json();
    const { title, content } = body;

    // Validate required fields
    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    // Get user's tenant to check subscription limits
    const tenant = await prisma.tenant.findUnique({
      where: { id: request.user.tenantId },
    });

    if (!tenant) {
      return NextResponse.json(
        { error: "Tenant not found" },
        { status: 404 }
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