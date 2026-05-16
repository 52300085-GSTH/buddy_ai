import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET() {
  try {
    const materials = await prisma.material.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(materials);
  } catch (error) {
    console.error("GET Materials error:", error);
    return NextResponse.json({ error: "Failed to fetch materials" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const material = await prisma.material.create({
      data: {
        name: body.name,
        size: body.size,
        status: body.status,
        type: body.type,
        added: body.added,
        desc: body.desc,
        imgSrc: body.imgSrc,
        content: body.content,
      },
    });
    return NextResponse.json(material);
  } catch (error) {
    console.error("POST Material error:", error);
    return NextResponse.json({ error: "Failed to create material" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await prisma.material.deleteMany();
    return NextResponse.json({ message: "All materials deleted" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete materials" }, { status: 500 });
  }
}
