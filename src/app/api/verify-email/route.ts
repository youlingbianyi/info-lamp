import { NextResponse } from "next/server";
import { verifyEmailByToken } from "@/lib/store";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!token) {
    return NextResponse.redirect(new URL("/verify?ok=0", request.url));
  }
  const entry = await verifyEmailByToken(token);
  if (!entry) {
    return NextResponse.redirect(new URL("/verify?ok=0", request.url));
  }
  return NextResponse.redirect(
    new URL(`/verify?ok=1&title=${encodeURIComponent(entry.title)}`, request.url),
  );
}
