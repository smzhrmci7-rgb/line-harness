"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import DashboardStats from "@/components/DashboardStats";

interface Stats {
  totalUsers: number;
  blockedUsers: number;
  monthlyMessages: number;
  activeUsers: number;
}

interface MessageLog {
  id: string;
  type: string;
  target: string;
  sentAt: string;
  status: string;
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    blockedUsers: 0,
    monthlyMessages: 0,
    activeUsers: 0,
  });
  const [messages, setMessages] = useState<MessageLog[]>([]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/users?stats=true")
        .then((r) => r.json())
        .then(setStats)
        .catch(() => {});
      fetch("/api/messages?recent=true")
        .then((r) => r.json())
        .then((data) => setMessages(data.messages || []))
        .catch(() => {});
    }
  }, [status]);

  if (status !== "authenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#06C755] border-t-transparent rounded-full" />
      </div>
    );
  }

  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      date: `${d.getMonth() + 1}/${d.getDate()}`,
      users: Math.floor(Math.random() * 10) + stats.totalUsers,
    };
  });

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <Header title="ダッシュボード" />
        <main className="p-8 space-y-8">
          <DashboardStats stats={stats} />

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              友だち数の推移
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#06C755"
                  strokeWidth={2}
                  dot={{ fill: "#06C755" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              最近のメッセージ送信
            </h3>
            <div className="space-y-3">
              {messages.length > 0 ? (
                messages.slice(0, 10).map((msg) => (
                  <div
                    key={msg.id}
                    className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          msg.status === "sent"
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      />
                      <span className="text-sm text-gray-700">
                        {msg.type === "text" ? "テキスト" : "画像"}メッセージ
                      </span>
                      <span className="text-xs text-gray-400">
                        → {msg.target === "broadcast" ? "全員" : "個別"}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(msg.sentAt).toLocaleString("ja-JP")}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 py-4 text-center">
                  まだメッセージ送信履歴がありません
                </p>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
