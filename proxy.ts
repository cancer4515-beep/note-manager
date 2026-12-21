
import { NextRequest, NextResponse } from "next/server";

function getAllowedOrigins() {
  const configuredOrigins =
    process.env.FRONTEND_URLS ?? process.env.FRONTEND_URL ?? "";

  return configuredOrigins
    .split(",")
    .map((value) => {
      try {
        return new URL(value.trim()).origin;
      } catch {
        return null;
      }
    })
    .filter((origin): origin is string => origin !== null);
}

export function proxy(request: NextRequest) {
  const origin = request.headers.get("origin");
  let allowedOrigin: string | null = null;

  if (origin) {
    try {
      const normalizedOrigin = new URL(origin).origin;

      if (getAllowedOrigins().includes(normalizedOrigin)) {
        allowedOrigin = normalizedOrigin;
      }
    } catch {
      allowedOrigin = null;
    }
  }

  if (request.method === "OPTIONS") {
    if (!allowedOrigin) {
      return new NextResponse(null, { status: 403 });
    }

    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": allowedOrigin,
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Vary": "Origin",
      },
    });
  }

  const response = NextResponse.next();

  if (allowedOrigin) {
    response.headers.set("Access-Control-Allow-Origin", allowedOrigin);
    response.headers.set("Access-Control-Allow-Credentials", "true");
    response.headers.set(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, DELETE, OPTIONS",
    );
    response.headers.set("Access-Control-Allow-Headers", "Content-Type");
    response.headers.set("Vary", "Origin");
  }

  return response;
}

export const config = {
  matcher: "/api/:path*",
};
