import { Link } from 'react-router'
import { useDashboard } from '../api/queries'
import type { Activity } from '../api/types'
import { ClosedDealsBars, LOST_COLOR, WON_COLOR } from '../charts/ClosedDealsBars'
import { MONTH_NAMES, monthShort } from '../charts/common'
import { FunnelBlocks } from '../charts/FunnelBlocks'
import { WonRevenueLine } from '../charts/WonRevenueLine'
import { Icon } from '../components/Icon'
import { LoadError, Loading } from '../components/Layout'
import { Panel } from '../components/Panel'
import { DoneBox } from '../components/Timeline'
import { dm, money, relativeDay } from '../lib/format'
import { summarySentence } from '../lib/summary'
import { MONEY_BLOCKS } from '../sections'

function ActivityLink({ activity }: { activity: Activity }) {
  if (activity.deal_id) return <Link to={`/acuerdos/${activity.deal_id}`}>{activity.deal_name}</Link>
  if (activity.contact_id) return <Link to={`/contactos/${activity.contact_id}`}>{activity.contact_name}</Link>
  return null
}

export function DashboardPage() {
  const query = useDashboard()
  if (query.isPending) return <Loading />
  if (query.isError) return <LoadError />
  const data = query.data
  const month = MONTH_NAMES[Number(data.today.slice(5, 7)) - 1]
  const first = data.months[0].month
  const last = data.months[data.months.length - 1].month

  return (
    <div className="dashboard">
      <h1 className="visually-hidden">Dashboard</h1>
      <section className="panel hero" aria-label="Resumen">
        <div>
          <h2>Ingresos esperados del pipeline</h2>
          <div className="hero-number num" data-testid="open-expected">
            {money(data.open_expected)}
          </div>
          <div className="sub">
            De <span className="num">{money(data.open_value)}</span> en {data.open_count} acuerdos abiertos
          </div>
          <p className="hero-quote">{summarySentence(data)}</p>
          <div className="minis">
            <div className="sub">
              Ganado en {month}
              <b className="num" data-testid="won-this-month">
                {money(data.won_this_month)}
              </b>
            </div>
            <div className="sub">
              Tasa de éxito, 12 meses
              <b className="num">{data.win_rate === null ? 'Sin cierres' : `${data.win_rate} %`}</b>
            </div>
            <div className="sub">
              Seguimientos vencidos
              <b className={data.overdue_followups ? 'num late' : 'num'} data-testid="overdue-followups">
                {data.overdue_followups}
              </b>
            </div>
            <div className="sub">
              Acuerdos retrasados
              <b className={data.late_deals ? 'num late' : 'num'}>{data.late_deals}</b>
            </div>
          </div>
        </div>
        <div>
          <div className="panel-head">
            <h2>Ingresos ganados por mes</h2>
            <span className="sub">
              De {monthShort(first)} a {monthShort(last)}
            </span>
          </div>
          <WonRevenueLine months={data.months} />
        </div>
      </section>

      <Panel title="Embudo de ventas" aside="Valor que llega a cada etapa, acuerdos creados en los últimos 12 meses">
        <FunnelBlocks funnel={data.funnel} />
      </Panel>

      <div className="dash-row">
        <Panel
          title="Acuerdos cerrados por mes"
          aside={
            <span className="legend">
              <span className="dot" style={{ background: WON_COLOR }} />
              Ganados
              <span className="dot" style={{ background: LOST_COLOR }} />
              Perdidos
            </span>
          }
        >
          <ClosedDealsBars months={data.months} />
        </Panel>

        <Panel title="Seguimientos" aria-label="Seguimientos">
          {data.followups.length === 0 ? (
            <p className="muted empty-note">No hay seguimientos vencidos ni para los próximos 7 días.</p>
          ) : (
            <ul className="followups" data-testid="followups">
              {data.followups.map((f) => (
                <li key={f.id} className="fu">
                  <DoneBox activity={f} label="" />
                  <div>
                    {f.description}
                    <div className="meta">
                      <ActivityLink activity={f} />
                    </div>
                  </div>
                  <span className={f.follow_up_status === 'overdue' ? 'num fu-date late' : 'num fu-date muted'}>
                    {f.follow_up_status === 'overdue' ? 'Vencido ' : ''}
                    {dm(f.follow_up_date!)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Actividad reciente">
          {data.recent_activity.length === 0 ? (
            <p className="muted empty-note">Todavía no hay actividad.</p>
          ) : (
            <ul className="recent" data-testid="recent-activity">
              {data.recent_activity.map((a) => (
                <li key={a.id} className="act">
                  <span className={`act-icon ${a.type}`}>
                    <Icon name={a.type} size={18} />
                  </span>
                  <div>
                    {a.description}
                    <div className="meta">
                      <ActivityLink activity={a} />, {relativeDay(a.occurred_at, data.today)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {MONEY_BLOCKS.length > 0 && (
        <section className="money" aria-labelledby="money-title">
          <h2 id="money-title">Dinero</h2>
          {MONEY_BLOCKS.map((MoneyBlock, index) => (
            <MoneyBlock key={index} />
          ))}
        </section>
      )}
    </div>
  )
}
