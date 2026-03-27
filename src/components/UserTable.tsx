"use client";

import { useState } from "react";

interface User {
  id: string;
  lineUserId: string;
  displayName: string | null;
  pictureUrl: string | null;
  blocked: boolean;
  tags: { id: string; name: string }[];
  createdAt: string;
}

interface UserTableProps {
  users: User[];
  onRefresh: () => void;
}

export default function UserTable({ users, onRefresh }: UserTableProps) {
  const [sendingTo, setSendingTo] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [taggingUser, setTaggingUser] = useState<string | null>(null);

  const sendMessage = async (lineUserId: string) => {
    if (!messageText.trim()) return;
    try {
      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "text",
          content: JSON.stringify({ type: "text", text: messageText }),
          target: lineUserId,
        }),
      });
      setMessageText("");
      setSendingTo(null);
    } catch {
      alert("送信に失敗しました");
    }
  };

  const addTag = async (userId: string) => {
    if (!tagInput.trim()) return;
    try {
      await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, tagName: tagInput }),
      });
      setTagInput("");
      setTaggingUser(null);
      onRefresh();
    } catch {
      alert("タグの追加に失敗しました");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
              ユーザー
            </th>
            <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
              タグ
            </th>
            <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
              状態
            </th>
            <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
              登録日
            </th>
            <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">
              アクション
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-gray-50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  {user.pictureUrl ? (
                    <img
                      src={user.pictureUrl}
                      alt=""
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
                      ?
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {user.displayName || "不明"}
                    </p>
                    <p className="text-xs text-gray-500">{user.lineUserId}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex flex-wrap gap-1">
                  {user.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700"
                    >
                      {tag.name}
                    </span>
                  ))}
                  {taggingUser === user.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && addTag(user.id)
                        }
                        className="w-20 px-2 py-0.5 border rounded text-xs"
                        placeholder="タグ名"
                        autoFocus
                      />
                      <button
                        onClick={() => addTag(user.id)}
                        className="text-xs text-[#06C755]"
                      >
                        追加
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setTaggingUser(user.id)}
                      className="text-xs text-gray-400 hover:text-gray-600"
                    >
                      + タグ
                    </button>
                  )}
                </div>
              </td>
              <td className="px-6 py-4">
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    user.blocked
                      ? "bg-red-50 text-red-700"
                      : "bg-green-50 text-green-700"
                  }`}
                >
                  {user.blocked ? "ブロック" : "アクティブ"}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-gray-500">
                {new Date(user.createdAt).toLocaleDateString("ja-JP")}
              </td>
              <td className="px-6 py-4 text-right">
                {sendingTo === user.lineUserId ? (
                  <div className="flex items-center gap-2 justify-end">
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && sendMessage(user.lineUserId)
                      }
                      className="w-40 px-3 py-1 border rounded-lg text-sm"
                      placeholder="メッセージ..."
                      autoFocus
                    />
                    <button
                      onClick={() => sendMessage(user.lineUserId)}
                      className="text-sm text-[#06C755] font-medium"
                    >
                      送信
                    </button>
                    <button
                      onClick={() => setSendingTo(null)}
                      className="text-sm text-gray-400"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setSendingTo(user.lineUserId)}
                    className="text-sm text-[#06C755] hover:text-[#05b34c] font-medium"
                  >
                    メッセージ
                  </button>
                )}
              </td>
            </tr>
          ))}
          {users.length === 0 && (
            <tr>
              <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                ユーザーがまだいません。Webhookを設定して友だち追加を受信してください。
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
