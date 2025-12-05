import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts'
import Card from '../common/Card'
import { formatNumber } from '../../utils/format'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const budget = payload.find(p => p.dataKey === 'budget')?.value || 0
    const expense = payload.find(p => p.dataKey === 'expense')?.value || 0
    const rate = budget > 0 ? ((expense / budget) * 100).toFixed(1) : 0
    const diff = budget - expense
    
    return (
      <div className="bg-white p-4 rounded-card shadow-lg border border-slate-100 max-w-xs">
        <p className="font-semibold text-slate-800 mb-3">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-4 text-sm py-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-600">{entry.name}</span>
            </div>
            <span className="font-medium text-slate-800">
              {formatNumber(entry.value)}원
            </span>
          </div>
        ))}
        <div className="border-t border-slate-100 mt-2 pt-2 space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">달성률</span>
            <span className={`font-medium ${rate > 100 ? 'text-accent' : rate > 80 ? 'text-warning' : 'text-success'}`}>
              {rate}%
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">차이</span>
            <span className={`font-medium ${diff >= 0 ? 'text-success' : 'text-accent'}`}>
              {diff >= 0 ? '+' : ''}{formatNumber(diff)}원
            </span>
          </div>
        </div>
      </div>
    )
  }
  return null
}

export default function MonthlyTrendChart({ data, loading }) {
  if (loading) {
    return (
      <Card title="월별 추이">
        <div className="h-72 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      </Card>
    )
  }

  // 평균 계획금액 계산
  const validData = data.filter(d => d.budget > 0)
  const avgBudget = validData.length > 0 
    ? validData.reduce((sum, d) => sum + d.budget, 0) / validData.length 
    : 0

  return (
    <Card title="월별 추이" subtitle="계획 vs 실적">
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis 
              dataKey="month" 
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={{ stroke: '#E2E8F0' }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={{ stroke: '#E2E8F0' }}
              tickLine={false}
              tickFormatter={(value) => `${(value / 10000000).toFixed(0)}천만`}
              width={60}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ paddingTop: 10 }}
              formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
            />
            {avgBudget > 0 && (
              <ReferenceLine 
                y={avgBudget} 
                stroke="#F59E0B" 
                strokeDasharray="5 5"
                label={{ value: '평균', fill: '#F59E0B', fontSize: 10, position: 'right' }}
              />
            )}
            <Line 
              type="monotone" 
              dataKey="budget" 
              name="계획"
              stroke="#3B82F6" 
              strokeWidth={2}
              dot={{ fill: '#3B82F6', strokeWidth: 2, r: 3 }}
              activeDot={{ r: 5, stroke: '#3B82F6', strokeWidth: 2, fill: 'white' }}
            />
            <Line 
              type="monotone" 
              dataKey="expense" 
              name="실적"
              stroke="#10B981" 
              strokeWidth={2}
              dot={{ fill: '#10B981', strokeWidth: 2, r: 3 }}
              activeDot={{ r: 5, stroke: '#10B981', strokeWidth: 2, fill: 'white' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
