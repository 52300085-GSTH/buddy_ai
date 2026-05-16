import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET() {
  try {
    const logs = await prisma.resolvedLog.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(logs);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const log = await prisma.resolvedLog.create({
      data: {
        issue: body.issue,
        method: body.method,
        date: body.date,
        confidence: body.confidence,
      },
    });
    return NextResponse.json(log);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create log" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await prisma.resolvedLog.deleteMany();
    return NextResponse.json({ message: "All logs deleted" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete logs" }, { status: 500 });
  }
}
