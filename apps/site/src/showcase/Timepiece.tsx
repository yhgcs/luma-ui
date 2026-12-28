import { AnalogClock, ExplodedView } from 'luma-kit-react'
import type { CSSProperties } from 'react'
import { colors, standard, type Build } from './caliber'
import './timepiece.css'

function Case() {
  return (
    <div className="at-back">
      <div className="at-belt">
        <i />
        <i />
      </div>
      <div className="at-lugs">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} />
        ))}
      </div>
      <div className="at-winder">
        <i />
      </div>
      <div className="at-body">
        <div />
        <span>
          ATELIER
          <br />
          38 / 01
        </span>
      </div>
    </div>
  )
}
function Bezel() {
  return (
    <div className="at-bezel">
      <div />
      <i />
    </div>
  )
}

export function Timepiece({
  build = standard,
  value = 0,
  change,
  label = 'Atelier',
  live = false,
}: {
  build?: Build
  value?: number
  change?: (n: number) => void
  label?: string
  live?: boolean
}) {
  const [metal, dial, strap] = colors(build)
  const ink = build.dial === 1 ? '#292623' : '#fff0cc'
  const parts = [
    <Case key="base" />,
    <div key="dial" className="at-dial">
      <AnalogClock
        size={900}
        dial={dial}
        ink={ink}
        accent={build.dial === 1 ? '#9b3828' : '#ff995d'}
        label={label}
        signature="ATELIER"
        seconds={live ? undefined : 36640}
      />
      <span style={{ color: ink }}>A U T O M A T I C</span>
      <i>01</i>
    </div>,
    <Bezel key="rim" />,
    <div key="crystal" className="at-crystal" />,
  ]
  return (
    <div className="at-watch" style={{ '--at-metal': metal, '--at-band': strap } as CSSProperties}>
      {change ? (
        <ExplodedView
          label={label}
          layers={parts}
          value={value}
          onValueChange={change}
          tilt={58}
          spread={112}
          className="at-layer"
        />
      ) : (
        <div className="at-flat">{parts}</div>
      )}
    </div>
  )
}
