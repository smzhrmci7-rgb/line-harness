import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const stats = searchParams.get("stats");

  if (stats) {
    const totalUsers = await prisma.user.count();
    const blockedUsers = await prisma.user.count({ where: { blocked: true } });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const monthlyMessages = await prisma.message.count({
      where: { sentAt: { gte: startOfMonth } },
    });

    return NextResponse.json({
      totalUsers,
      blockedUsers,
      monthlyMessages,
      activeUsers: totalUsers - blockedUsers,
    });
  }

  const users = await prisma.user.findMany({
    include: { tags: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ users });
}

export async function PATCH(req: NextRequest) {
  try {
    const { userId, tagName } = await req.json();

    await prisma.tag.upsert({
      where: { name: tagName },
      update: { users: { connect: { id: userId } } },
      create: { name: tagName, users: { connect: { id: userId } } },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Failed to add tag:", e);
    return NextResponse.json(
      { error: "タグの追加に失敗しました" },
      { status: 500 }
    );
  }
}
