"use client";

import { useState } from "react";

export default function MessageForm() {
  const [type, setType] = useState<"text" | "image">("text");
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [target, setTarget] = useState("broadcast");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    const content =
      type === "text"
        ? JSON.stringify({ type: "text", text })
        : JSON.stringify({
            type: "image",
            originalContentUrl: imageUrl,
            previewImageUrl: imageUrl,
          });

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, content, target }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult({ ok: true, message: "メッセージを送信しました" });
        setText("");
        setImageUrl("");
      } else {
        setResult({ ok: false, message: data.error || "送信に失敗しました" });
      }
    } catch {
      setResult({ ok: false, message: "送信に失敗しました" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-6">新規メッセージ作成</h3>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            メッセージタイプ
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setType("text")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                type === "text"
                  ? "bg-[#06C755] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              テキスト
            </button>
            <button
              type="button"
              onClick={() => setType("image")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                type === "image"
                  ? "bg-[#06C755] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              画像
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            配信先
          </label>
          <select
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#06C755] focus:border-transparent"
          >
            <option value="broadcast">全員に配信（ブロードキャスト）</option>
          </select>
        </div>

        {type === "text" ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              メッセージ内容
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#06C755] focus:border-transparent resize-none"
              placeholder="メッセージを入力..."
              required
            />
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              画像URL
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#06C755] focus:border-transparent"
              placeholder="https://example.com/image.jpg"
              required
            />
          </div>
        )}

        {result && (
          <div
            className={`p-3 rounded-lg text-sm ${
              result.ok
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {result.message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#06C755] text-white py-3 rounded-lg text-sm font-medium hover:bg-[#05b34c] transition-colors disabled:opacity-50"
        >
          {loading ? "送信中..." : "メッセージを送信"}
        </button>
      </div>
    </form>
  );
}
