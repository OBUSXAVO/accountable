import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { MonthFigures } from '../api/types'
import { money, moneyShort } from '../lib/format'
import { AXIS_TICK, ChartTooltip, GRID, monthLabel, monthLong } from './common'

const COLOR = '#118AB2'

export function WonRevenueLine({ months }: { months: MonthFigures[] }) {
  return (
    <div className="chart" role="img" aria-label="Ingresos ganados por mes, últimos 12 meses">
      <ResponsiveContainer width="100%" height={290}>
        <AreaChart data={months} margin={{ top: 10, right: 12, bottom: 0, left: 8 }}>
          <defs>
            <linearGradient id="wonFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={COLOR} stopOpacity={0.22} />
              <stop offset="100%" stopColor={COLOR} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="month" tickFormatter={monthLabel} tick={AXIS_TICK} axisLine={false} tickLine={false} dy={6} />
          <YAxis tickFormatter={moneyShort} tick={AXIS_TICK} axisLine={false} tickLine={false} width={74} />
          <Tooltip
            cursor={{ stroke: '#8A9BA1', strokeDasharray: '3 3' }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <ChartTooltip
                  title={monthLong(String(payload[0].payload.month))}
                  rows={[
                    { label: 'Ganado', value: money(Number(payload[0].payload.won_value)), color: COLOR },
                    { label: 'Acuerdos', value: String(payload[0].payload.won_count), color: 'transparent' },
                  ]}
                />
              ) : null
            }
          />
          <Area
            type="monotone"
            dataKey="won_value"
            stroke={COLOR}
            strokeWidth={2}
            fill="url(#wonFill)"
            dot={{ r: 3, fill: COLOR, stroke: '#fff', strokeWidth: 2 }}
            activeDot={{ r: 5, fill: COLOR, stroke: '#fff', strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
