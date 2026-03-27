"use client";

import { useSession } from "next-auth/react";

export default function Header({ title }: { title: string }) {
  const { data: session } = useSession();

  return (
    <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500">{session?.user?.email}</span>
        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium text-gray-600">
          A
        </div>
      </div>
    </header>
  );
}
