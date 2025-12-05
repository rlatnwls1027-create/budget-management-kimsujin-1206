import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import Card from '../common/Card'
import { formatNumber } from '../../utils/format'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const total = payload.reduce((sum, entry) => sum + entry.value, 0)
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
              <span className="text-slate-400 ml-1 text-xs">
                ({total > 0 ? ((entry.value / total) * 100).toFixed(1) : 0}%)
              </span>
            </div>
          </div>
        ))}
        <div className="border-t border-slate-100 mt-2 pt-2">
          <div className="flex justify-between text-sm font-medium">
            <span className="text-slate-600">합계</span>
            <span className="text-slate-800">{formatNumber(total)}원</span>
          </div>
        </div>
      </div>
    )
  }
  return null
}

export default function DepartmentStackChart({ data, loading, onBarClick }) {
  if (loading) {
    return (
      <Card title="부서별 예산 현황">
        <div className="h-72 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      </Card>
    )
  }

  const handleClick = (data) => {
    if (onBarClick && data && data.activePayload) {
      onBarClick(data.activePayload[0]?.payload)
    }
  }

  return (
    <Card title="부서별 예산 현황" subtitle="집행완료 / 잔여예산">
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
            onClick={handleClick}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis 
              dataKey="name" 
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={{ stroke: '#E2E8F0' }}
              tickLine={false}
              interval={0}
              angle={-20}
              textAnchor="end"
              height={50}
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
              dataKey="executed" 
              name="집행완료" 
              stackId="a"
              fill="#10B981" 
              radius={[0, 0, 0, 0]}
              cursor="pointer"
            />
            <Bar 
              dataKey="remaining" 
              name="잔여예산" 
              stackId="a"
              fill="#E2E8F0" 
              radius={[4, 4, 0, 0]}
              cursor="pointer"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
