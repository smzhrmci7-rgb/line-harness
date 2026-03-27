import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { lineClient } from "@/lib/line";

export async function GET() {
  const menus = await prisma.richMenu.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ menus });
}

export async function POST(req: NextRequest) {
  try {
    const { name, chatBarText, areas } = await req.json();
    const parsedAreas = JSON.parse(areas);

    let lineMenuId: string | null = null;

    try {
      const result = await lineClient.createRichMenu({
        size: { width: 2500, height: 843 },
        selected: false,
        name,
        chatBarText,
        areas: parsedAreas,
      });
      lineMenuId = result.richMenuId;
    } catch (e) {
      console.error("Failed to create LINE rich menu:", e);
    }

    const menu = await prisma.richMenu.create({
      data: { name, chatBarText, areas, lineMenuId },
    });

    return NextResponse.json({ menu });
  } catch (e) {
    console.error("Failed to create rich menu:", e);
    return NextResponse.json(
      { error: "リッチメニューの作成に失敗しました" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, isDefault } = await req.json();

    if (isDefault) {
      await prisma.richMenu.updateMany({ data: { isDefault: false } });

      const menu = await prisma.richMenu.update({
        where: { id },
        data: { isDefault: true },
      });

      if (menu.lineMenuId) {
        try {
          await lineClient.setDefaultRichMenu(menu.lineMenuId);
        } catch (e) {
          console.error("Failed to set default rich menu on LINE:", e);
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Failed to update rich menu:", e);
    return NextResponse.json(
      { error: "更新に失敗しました" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "IDが必要です" }, { status: 400 });
    }

    const menu = await prisma.richMenu.findUnique({ where: { id } });

    if (menu?.lineMenuId) {
      try {
        await lineClient.deleteRichMenu(menu.lineMenuId);
      } catch (e) {
        console.error("Failed to delete LINE rich menu:", e);
      }
    }

    await prisma.richMenu.delete({ where: { id } });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Failed to delete rich menu:", e);
    return NextResponse.json(
      { error: "削除に失敗しました" },
      { status: 500 }
    );
  }
}
