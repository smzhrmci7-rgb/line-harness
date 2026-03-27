"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import UserTable from "@/components/UserTable";

export default function UsersPage() {
  const { status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchUsers = () => {
    fetch("/api/users")
      .then((r) => r.json())
      .then((data) => setUsers(data.users || []))
      .catch(() => {});
  };

  useEffect(() => {
    if (status === "authenticated") fetchUsers();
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
        <Header title="ユーザー管理" />
        <main className="p-8 space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              {users.length}人のユーザー
            </p>
            <button
              onClick={fetchUsers}
              className="text-sm text-[#06C755] hover:text-[#05b34c] font-medium"
            >
              更新
            </button>
          </div>
          <UserTable users={users} onRefresh={fetchUsers} />
        </main>
      </div>
    </div>
  );
}
