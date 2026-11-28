import { NextResponse } from "next/server";
import { clearStore, getDashboardData } from "@/lib/store";

export async function GET() {
  const data = await getDashboardData();
  return NextResponse.json(data);
}

export async function DELETE() {
  await clearStore();
  const data = await getDashboardData();
  return NextResponse.json({ success: true, ...data });
}
