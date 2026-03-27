"use client";

import { useState } from "react";

interface RichMenuData {
  id: string;
  lineMenuId: string | null;
  name: string;
  chatBarText: string;
  areas: string;
  isDefault: boolean;
  createdAt: string;
}

interface RichMenuEditorProps {
  menus: RichMenuData[];
  onRefresh: () => void;
}

export default function RichMenuEditor({
  menus,
  onRefresh,
}: RichMenuEditorProps) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [chatBarText, setChatBarText] = useState("");
  const [loading, setLoading] = useState(false);

  const defaultAreas = JSON.stringify([
    {
      bounds: { x: 0, y: 0, width: 833, height: 843 },
      action: { type: "message", text: "メニュー1" },
    },
    {
      bounds: { x: 833, y: 0, width: 833, height: 843 },
      action: { type: "message", text: "メニュー2" },
    },
    {
      bounds: { x: 1666, y: 0, width: 834, height: 843 },
      action: { type: "message", text: "メニュー3" },
    },
  ]);

  const createMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/richmenu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, chatBarText, areas: defaultAreas }),
      });
      if (res.ok) {
        setName("");
        setChatBarText("");
        setShowForm(false);
        onRefresh();
      }
    } catch {
      alert("作成に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  const setDefault = async (id: string) => {
    try {
      await fetch("/api/richmenu", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isDefault: true }),
      });
      onRefresh();
    } catch {
      alert("設定に失敗しました");
    }
  };

  const deleteMenu = async (id: string) => {
    if (!confirm("このリッチメニューを削除しますか？")) return;
    try {
      await fetch(`/api/richmenu?id=${id}`, { method: "DELETE" });
      onRefresh();
    } catch {
      alert("削除に失敗しました");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900">リッチメニュー一覧</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-[#06C755] text-white rounded-lg text-sm font-medium hover:bg-[#05b34c] transition-colors"
        >
          {showForm ? "キャンセル" : "+ 新規作成"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={createMenu}
          className="bg-white rounded-xl border border-gray-200 p-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              メニュー名
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#06C755] focus:border-transparent"
              placeholder="メインメニュー"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              チャットバーテキスト
            </label>
            <input
              type="text"
              value={chatBarText}
              onChange={(e) => setChatBarText(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#06C755] focus:border-transparent"
              placeholder="メニューを開く"
              required
            />
          </div>
          <p className="text-xs text-gray-500">
            ※ デフォルトの3分割テンプレートで作成されます。LINE
            Developersコンソールで画像を設定してください。
          </p>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-[#06C755] text-white rounded-lg text-sm font-medium hover:bg-[#05b34c] transition-colors disabled:opacity-50"
          >
            {loading ? "作成中..." : "作成"}
          </button>
        </form>
      )}

      <div className="grid gap-4">
        {menus.map((menu) => (
          <div
            key={menu.id}
            className="bg-white rounded-xl border border-gray-200 p-6 flex items-center justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-medium text-gray-900">{menu.name}</h4>
                {menu.isDefault && (
                  <span className="px-2 py-0.5 bg-[#06C755]/10 text-[#06C755] text-xs rounded-full font-medium">
                    デフォルト
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 mt-1">
                チャットバー: {menu.chatBarText}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                作成日: {new Date(menu.createdAt).toLocaleDateString("ja-JP")}
              </p>
              {menu.lineMenuId && (
                <p className="text-xs text-gray-400">
                  LINE Menu ID: {menu.lineMenuId}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              {!menu.isDefault && (
                <button
                  onClick={() => setDefault(menu.id)}
                  className="px-3 py-1.5 text-sm text-[#06C755] border border-[#06C755] rounded-lg hover:bg-[#06C755]/5 transition-colors"
                >
                  デフォルトに設定
                </button>
              )}
              <button
                onClick={() => deleteMenu(menu.id)}
                className="px-3 py-1.5 text-sm text-red-500 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
              >
                削除
              </button>
            </div>
          </div>
        ))}
        {menus.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
            リッチメニューがまだありません
          </div>
        )}
      </div>
    </div>
  );
}
