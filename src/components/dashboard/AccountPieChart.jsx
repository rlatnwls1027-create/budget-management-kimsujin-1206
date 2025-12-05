import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import Card from '../common/Card'
import { formatNumber, formatAmountShort } from '../../utils/format'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4']

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0]
    return (
      <div className="bg-white p-3 rounded-card shadow-lg border border-slate-100">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: data.payload.fill }} />
          <span className="font-semibold text-slate-800">{data.name}</span>
        </div>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">금액</span>
            <span className="font-medium text-slate-800">{formatNumber(data.value)}원</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">비율</span>
            <span className="font-medium text-primary">{data.payload.percent?.toFixed(1) || 0}%</span>
          </div>
        </div>
      </div>
    )
  }
  return null
}

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null
  
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)

  return (
    <text 
      x={x} 
      y={y} 
      fill="white" 
      textAnchor="middle" 
      dominantBaseline="central"
      className="text-xs font-medium"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

export default function AccountPieChart({ data, loading, totalAmount }) {
  if (loading) {
    return (
      <Card title="계정과목별 분포">
        <div className="h-72 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      </Card>
    )
  }

  // 퍼센트 계산 추가
  const total = data.reduce((sum, d) => sum + d.value, 0)
  const dataWithPercent = data.map(d => ({
    ...d,
    percent: total > 0 ? (d.value / total) * 100 : 0
  }))

  return (
    <Card title="계정과목별 분포" subtitle="지출 기준">
      <div className="h-72 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={dataWithPercent}
              cx="50%"
              cy="45%"
              labelLine={false}
              label={renderCustomLabel}
              innerRadius={50}
              outerRadius={85}
              paddingAngle={2}
              dataKey="value"
            >
              {dataWithPercent.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]}
                  stroke="white"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              layout="horizontal"
              verticalAlign="bottom"
              align="center"
              wrapperStyle={{ paddingTop: 10 }}
              formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
        
        {/* 중앙 총액 표시 */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -mt-4 text-center pointer-events-none">
          <p className="text-xs text-slate-500">총 지출</p>
          <p className="text-base font-bold text-slate-800">
            {formatAmountShort(totalAmount || total)}
          </p>
        </div>
      </div>
    </Card>
  )
}
