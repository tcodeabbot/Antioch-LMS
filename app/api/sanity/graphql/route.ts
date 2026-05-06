import { type NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";

const GRAPHQL_URL = `https://${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}.api.sanity.io/v2023-08-01/graphql/${process.env.NEXT_PUBLIC_SANITY_DATASET}/default`;

export async function POST(request: NextRequest) {
  const admin = await isAdmin();
  if (!admin) {
    return NextResponse.json(
      { errors: [{ message: "Unauthorized" }] },
      { status: 401 }
    );
  }

  const body = await request.json();

  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
