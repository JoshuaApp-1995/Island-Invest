import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  return NextResponse.json({ message: "Moved to Express /api/v1/auth/register" }, { status: 410 })
}
