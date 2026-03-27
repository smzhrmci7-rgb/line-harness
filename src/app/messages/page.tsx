"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import MessageForm from "@/components/MessageForm";

interface MessageLog {
  id: string;
  type: string;
  content: string;
  target: string;
  sentAt: string;
  status: string;
}

export default function MessagesPage() {
  const { status } = useSession();
  const router = useRouter();
  const [messages, setMessages] = useState<MessageLog[]>([]);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchMessages = () => {
    fetch("/api/messages")
      .then((r) => r.json())
      .then((data) => setMessages(data.messages || []))
      .catch(() => {});
  };

  useEffect(() => {
    if (status === "authenticated") fetchMessages();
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
        <Header title="メッセージ配信" />
        <main className="p-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <MessageForm />
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">送信履歴</h3>
                <button
                  onClick={fetchMessages}
                  className="text-sm text-[#06C755] hover:text-[#05b34c]"
                >
                  更新
                </button>
              </div>
              <div className="space-y-3">
                {messages.length > 0 ? (
                  messages.map((msg) => {
                    let preview = "";
                    try {
                      const parsed = JSON.parse(msg.content);
                      preview =
                        parsed.text || parsed.originalContentUrl || "メッセージ";
                    } catch {
                      preview = msg.content;
                    }
                    return (
                      <div
                        key={msg.id}
                        className="p-4 border border-gray-100 rounded-lg"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                msg.status === "sent"
                                  ? "bg-green-500"
                                  : "bg-red-500"
                              }`}
                            />
                            <span className="text-sm font-medium text-gray-700">
                              {msg.type === "text" ? "テキスト" : "画像"}
                            </span>
                            <span className="text-xs text-gray-400">
                              →{" "}
                              {msg.target === "broadcast" ? "全員" : "個別送信"}
                            </span>
                          </div>
                          <span className="text-xs text-gray-400">
                            {new Date(msg.sentAt).toLocaleString("ja-JP")}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 truncate">
                          {preview}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-gray-500 py-8 text-center">
                    送信履歴がありません
                  </p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
