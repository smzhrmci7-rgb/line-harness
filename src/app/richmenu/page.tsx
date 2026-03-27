"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import RichMenuEditor from "@/components/RichMenuEditor";

export default function RichMenuPage() {
  const { status } = useSession();
  const router = useRouter();
  const [menus, setMenus] = useState([]);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchMenus = () => {
    fetch("/api/richmenu")
      .then((r) => r.json())
      .then((data) => setMenus(data.menus || []))
      .catch(() => {});
  };

  useEffect(() => {
    if (status === "authenticated") fetchMenus();
  }, [status]);

  if (status !== "authenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#06C755] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <Header title="リッチメニュー管理" />
        <main className="p-8">
          <RichMenuEditor menus={menus} onRefresh={fetchMenus} />
        </main>
      </div>
    </div>
  );
}
