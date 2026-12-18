import type { FunnelStep } from '../api/types'
import { money, moneyShort } from '../lib/format'
import { stageInfo } from '../lib/stages'

/** One block per stage; its height follows the value that reached the stage. */
export function FunnelBlocks({ funnel }: { funnel: FunnelStep[] }) {
  const max = Math.max(...funnel.map((f) => f.value), 1)
  return (
    <div className="funnel" data-testid="funnel">
      <div className="funnel-blocks">
        {funnel.map((step) => {
          const info = stageInfo(step.stage)
          return (
            <div
              key={step.stage}
              className="funnel-step"
              style={{ height: 70 + (step.value / max) * 90, background: info.color, color: info.ink }}
              title={`${info.name}: ${money(step.value)} en ${step.count} acuerdos`}
            >
              <span className="funnel-name">{info.name}</span>
              <span className="funnel-value num">{moneyShort(step.value)}</span>
              <span className="funnel-count">
                {step.count} {step.count === 1 ? 'acuerdo' : 'acuerdos'}
              </span>
            </div>
          )
        })}
      </div>
      <div className="funnel-rates">
        {funnel.map((step, index) => {
          const previous = funnel[index - 1]
          return (
            <div key={step.stage}>
              {!previous
                ? 'Punto de partida'
                : previous.count
                  ? `${Math.round((step.count / previous.count) * 100)} % desde ${stageInfo(previous.stage).name.toLowerCase()}`
                  : 'Sin acuerdos antes'}
            </div>
          )
        })}
      </div>
    </div>
  )
}
