import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import Card from '../common/Card'
import { formatNumber } from '../../utils/format'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 rounded-card shadow-lg border border-slate-100 max-w-xs">
        <p className="font-semibold text-slate-800 mb-2">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-4 text-sm py-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-600">{entry.name}</span>
            </div>
            <div className="text-right">
              <span className="font-medium text-slate-800">{formatNumber(entry.value)}원</span>
              {entry.payload.percent && (
                <span className="text-slate-400 ml-1 text-xs">({entry.payload.percent}%)</span>
              )}
            </div>
          </div>
        ))}
      </div>
    )
  }
  return null
}

export default function CostTypeChart({ data, loading }) {
  if (loading) {
    return (
      <Card title="비용 유형별 분석">
        <div className="h-72 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      </Card>
    )
  }

  // 고정비/변동비 데이터 변환
  const chartData = [
    {
      name: '고정비',
      budget: data.fixed?.budget || 0,
      expense: data.fixed?.expense || 0,
      percent: data.fixed?.percent || 0
    },
    {
      name: '변동비',
      budget: data.variable?.budget || 0,
      expense: data.variable?.expense || 0,
      percent: data.variable?.percent || 0
    }
  ]

  return (
    <Card title="비용 유형별 분석" subtitle="고정비 vs 변동비">
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="85%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
            barCategoryGap="30%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis 
              dataKey="name" 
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
            <Bar 
              dataKey="budget" 
              name="예산" 
              fill="#3B82F6" 
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            />
            <Bar 
              dataKey="expense" 
              name="실적" 
              fill="#10B981" 
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            />
          </BarChart>
        </ResponsiveContainer>
        
        {/* 비용 비율 요약 */}
        <div className="flex justify-center gap-8">
          <div className="text-center">
            <p className="text-xs text-slate-500">고정비 비율</p>
            <p className="text-lg font-bold text-primary">{chartData[0].percent}%</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-500">변동비 비율</p>
            <p className="text-lg font-bold text-success">{chartData[1].percent}%</p>
          </div>
        </div>
      </div>
    </Card>
  )
}
