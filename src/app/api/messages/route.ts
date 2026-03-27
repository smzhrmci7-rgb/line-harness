import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { lineClient } from "@/lib/line";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const recent = searchParams.get("recent");

  const messages = await prisma.message.findMany({
    orderBy: { sentAt: "desc" },
    take: recent ? 10 : 50,
  });

  return NextResponse.json({ messages });
}

export async function POST(req: NextRequest) {
  try {
    const { type, content, target } = await req.json();
    const parsed = JSON.parse(content);

    if (target === "broadcast") {
      await lineClient.broadcast({ messages: [parsed] });
    } else {
      await lineClient.pushMessage({
        to: target,
        messages: [parsed],
      });
    }

    const message = await prisma.message.create({
      data: { type, content, target, status: "sent" },
    });

    return NextResponse.json({ message });
  } catch (e) {
    console.error("Failed to send message:", e);
    return NextResponse.json(
      { error: "メッセージの送信に失敗しました" },
      { status: 500 }
    );
  }
}
