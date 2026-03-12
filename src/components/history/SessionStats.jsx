import useHistoryStore from '../../stores/historyStore';
import { formatSignedCurrency } from '../../utils/format';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

function StatCard({ label, value, color = 'text-white' }) {
  return (
    <div className="bg-white/[0.03] border border-white/5 rounded-xl px-4 py-3">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-lg font-bold ${color}`}>{value}</p>
    </div>
  );
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1E2328] border border-white/10 rounded-lg px-3 py-2 text-xs shadow-xl">
      <span className="text-gray-400">Hand {payload[0].payload.hand}:</span>{' '}
      <span className="text-white font-semibold">{formatSignedCurrency(payload[0].value)}</span>
    </div>
  );
}

export default function SessionStats() {
  const getStats = useHistoryStore((s) => s.getStats);
  const stats = getStats();

  const plColor =
    stats.totalPL > 0 ? 'text-emerald-400' : stats.totalPL < 0 ? 'text-red-400' : 'text-white';

  return (
    <div className="space-y-4">
      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <StatCard label="Hands Saved" value={stats.handsPlayed} />
        <StatCard label="Total P/L" value={formatSignedCurrency(stats.totalPL)} color={plColor} />
        <StatCard label="Avg EV" value={formatSignedCurrency(stats.avgEV)} />
        <StatCard
          label="Biggest Win"
          value={formatSignedCurrency(stats.biggestWin)}
          color="text-emerald-400"
        />
        <StatCard
          label="Biggest Loss"
          value={formatSignedCurrency(stats.biggestLoss)}
          color="text-red-400"
        />
      </div>

      {/* Cumulative P/L chart */}
      {stats.plHistory && stats.plHistory.length > 1 && (
        <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4">
          <p className="text-xs text-gray-500 mb-3">Cumulative P/L</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={stats.plHistory}>
              <XAxis
                dataKey="hand"
                tick={{ fill: '#6b7280', fontSize: 11 }}
                axisLine={{ stroke: '#ffffff0d' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 11 }}
                axisLine={{ stroke: '#ffffff0d' }}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#10B981"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#10B981' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
