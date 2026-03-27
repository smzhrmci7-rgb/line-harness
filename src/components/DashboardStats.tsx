"use client";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  change?: string;
}

function StatCard({ label, value, icon, change }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-2xl">{icon}</span>
        {change && (
          <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
            {change}
          </span>
        )}
      </div>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
}

interface DashboardStatsProps {
  stats: {
    totalUsers: number;
    blockedUsers: number;
    monthlyMessages: number;
    activeUsers: number;
  };
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        icon="👥"
        label="友だち数"
        value={stats.totalUsers.toLocaleString()}
        change="+12%"
      />
      <StatCard
        icon="🚫"
        label="ブロック数"
        value={stats.blockedUsers.toLocaleString()}
      />
      <StatCard
        icon="✉️"
        label="今月のメッセージ"
        value={stats.monthlyMessages.toLocaleString()}
      />
      <StatCard
        icon="⚡"
        label="アクティブユーザー"
        value={stats.activeUsers.toLocaleString()}
      />
    </div>
  );
}
