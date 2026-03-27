import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { lineClient, lineConfig } from "@/lib/line";

function validateSignature(body: string, signature: string): boolean {
  const hash = crypto
    .createHmac("SHA256", lineConfig.channelSecret)
    .update(body)
    .digest("base64");
  return hash === signature;
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-line-signature") || "";

  if (!validateSignature(body, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const data = JSON.parse(body);
  const events = data.events || [];

  for (const event of events) {
    if (event.type === "follow") {
      try {
        const profile = await lineClient.getProfile(event.source.userId);
        await prisma.user.upsert({
          where: { lineUserId: event.source.userId },
          update: {
            displayName: profile.displayName,
            pictureUrl: profile.pictureUrl,
            statusMessage: profile.statusMessage,
            blocked: false,
          },
          create: {
            lineUserId: event.source.userId,
            displayName: profile.displayName,
            pictureUrl: profile.pictureUrl,
            statusMessage: profile.statusMessage,
          },
        });
      } catch (e) {
        console.error("Failed to process follow event:", e);
      }
    }

    if (event.type === "unfollow") {
      try {
        await prisma.user.update({
          where: { lineUserId: event.source.userId },
          data: { blocked: true },
        });
      } catch (e) {
        console.error("Failed to process unfollow event:", e);
      }
    }
  }

  return NextResponse.json({ ok: true });
}
