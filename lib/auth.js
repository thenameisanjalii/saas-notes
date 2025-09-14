import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key-for-development";

export function authenticateJWT(request) {
  const authHeader = request.headers.get("authorization");
  
  if (!authHeader) {
    return { error: "Missing token", status: 401 };
  }

  const token = authHeader.split(" ")[1];
  
  try {
    const user = jwt.verify(token, JWT_SECRET);
    return { user };
  } catch (error) {
    return { error: "Invalid token", status: 403 };
  }
}

export function withAuth(handler) {
  return async (request, context) => {
    const auth = authenticateJWT(request);
    
    if (auth.error) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    // Add user to request context
    request.user = auth.user;
    
    return handler(request, context);
  };
}