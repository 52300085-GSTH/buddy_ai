import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET() {
  try {
    const gaps = await prisma.gap.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(gaps);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch gaps" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // body might be an array of gaps
    if (Array.isArray(body)) {
      const gaps = await Promise.all(
        body.map((gap) =>
          prisma.gap.create({
            data: {
              title: gap.title,
              module: gap.module,
              desc: gap.desc,
            },
          })
        )
      );
      return NextResponse.json(gaps);
    } else {
      const gap = await prisma.gap.create({
        data: {
          title: body.title,
          module: body.module,
          desc: body.desc,
        },
      });
      return NextResponse.json(gap);
    }
  } catch (error) {
    return NextResponse.json({ error: "Failed to create gap(s)" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await prisma.gap.deleteMany();
    return NextResponse.json({ message: "All gaps deleted" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete gaps" }, { status: 500 });
  }
}
