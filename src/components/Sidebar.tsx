"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "ダッシュボード", icon: "📊" },
  { href: "/messages", label: "メッセージ配信", icon: "✉️" },
  { href: "/users", label: "ユーザー管理", icon: "👥" },
  { href: "/richmenu", label: "リッチメニュー", icon: "📱" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#06C755] rounded-xl flex items-center justify-center text-white font-bold text-lg">
            H
          </div>
          <div>
            <h1 className="font-bold text-gray-900">LINE Harness</h1>
            <p className="text-xs text-gray-500">管理画面</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#06C755]/10 text-[#06C755]"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => {
            fetch("/api/auth/signout", { method: "POST" }).then(() => {
              window.location.href = "/login";
            });
          }}
          className="w-full px-4 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          ログアウト
        </button>
      </div>
    </aside>
  );
}
