import { prisma } from "../../../../lib/prisma";
import { NextResponse } from "next/server";
import { withAuth } from "../../../../lib/auth";

async function handleGetNote(request, { params }) {
  try {
    const { id } = params;
    
    const note = await prisma.note.findFirst({
      where: {
        id,
        tenantId: request.user.tenantId, // Ensure tenant isolation
      },
    });

    if (!note) {
      return NextResponse.json(
        { error: "Note not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(note);
  } catch (err) {
    console.error("Get note error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function handleUpdateNote(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { title, content } = body;

    // Validate required fields
    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    const note = await prisma.note.updateMany({
      where: {
        id,
        tenantId: request.user.tenantId, // Ensure tenant isolation
      },
      data: { title, content },
    });

    if (note.count === 0) {
      return NextResponse.json(
        { error: "Note not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Note updated successfully" });
  } catch (err) {
    console.error("Update note error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function handleDeleteNote(request, { params }) {
  try {
    const { id } = params;
    
    const note = await prisma.note.deleteMany({
      where: {
        id,
        tenantId: request.user.tenantId, // Ensure tenant isolation
      },
    });

    if (note.count === 0) {
      return NextResponse.json(
        { error: "Note not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Note deleted successfully" });
  } catch (err) {
    console.error("Delete note error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handleGetNote);
export const PUT = withAuth(handleUpdateNote);
export const DELETE = withAuth(handleDeleteNote);