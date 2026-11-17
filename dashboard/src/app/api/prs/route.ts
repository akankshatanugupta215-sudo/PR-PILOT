import { NextResponse } from "next/server";
import { MOCK_PULL_REQUESTS } from "@/lib/mock-data";

export async function GET() {
  return NextResponse.json({
    total: MOCK_PULL_REQUESTS.length,
    pullRequests: MOCK_PULL_REQUESTS,
  });
}
