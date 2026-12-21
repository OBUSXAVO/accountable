import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { MonthFigures } from '../api/types'
import { AXIS_TICK, ChartTooltip, GRID, monthLabel, monthLong } from './common'

export const WON_COLOR = '#06D6A0'
export const LOST_COLOR = '#F78C6B'

export function ClosedDealsBars({ months }: { months: MonthFigures[] }) {
  return (
    <div className="chart" role="img" aria-label="Acuerdos ganados y perdidos por mes, últimos 12 meses">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={months} margin={{ top: 8, right: 4, bottom: 0, left: -18 }} barGap={2} barCategoryGap="22%">
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis
            dataKey="month"
            tickFormatter={monthLabel}
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            interval={0}
            dy={4}
          />
          <YAxis allowDecimals={false} tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: 'rgba(7, 59, 76, 0.05)' }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <ChartTooltip
                  title={monthLong(String(payload[0].payload.month))}
                  rows={[
                    { label: 'Ganados', value: String(payload[0].payload.won_count), color: WON_COLOR },
                    { label: 'Perdidos', value: String(payload[0].payload.lost_count), color: LOST_COLOR },
                  ]}
                />
              ) : null
            }
          />
          <Bar dataKey="won_count" name="Ganados" fill={WON_COLOR} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="lost_count" name="Perdidos" fill={LOST_COLOR} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
