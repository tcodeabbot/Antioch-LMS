import { type NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";
import { client as adminClient } from "@/sanity/lib/adminClient";

export async function POST(request: NextRequest) {
  const admin = await isAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { action, documentType, id, data } = await request.json();

  try {
    switch (action) {
      case "create": {
        const doc = await adminClient.create({ _type: documentType, ...data });
        return NextResponse.json(doc);
      }
      case "update": {
        const doc = await adminClient.patch(id).set(data).commit();
        return NextResponse.json(doc);
      }
      case "delete": {
        const result = await adminClient.delete(id);
        return NextResponse.json(result);
      }
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Mutation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
