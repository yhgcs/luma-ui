import { ActivityRings, DonutChart, Planet, Sky, SpritePlayer, Starfield } from 'luma-kit-react'
import { FileInput, CopyMinus, FileOutput, ChevronsLeftRight, Footprints } from 'lucide-react'
import { useT } from '../i18n'
import { sceneImage } from '../asset'
import type { CaseStudy } from './cases'
import { Bread } from './Bread'
import { Playbill } from './Playbill'
import { starter as picoFrames } from './sprites'
import { Print } from './Postcard'
import { Timepiece } from './Timepiece'
import { Terrain } from './Terrain'
import { plates } from './plates'
import { Glass } from './Glass'
import { Lamp } from './Lamp'
import { Panorama } from './Panorama'
import { OrbitArt } from './OrbitArt'
import { PosterArt } from './PosterArt'
import { designs } from './poster'

export default function Cover({ id }: { id: CaseStudy['id'] }) {
  const t = useT()
  switch (id) {
    case 'atelier':
      return (
        <div className="cs-caliber">
          <Timepiece />
        </div>
      )
    case 'cirrus':
      return <Sky hour={17} paused />
    case 'posta':
      return (
        <div className="cs-postcards">
          {[1, 2, 0].map((n) => (
            <div key={n}>
              <Print index={n} />
            </div>
          ))}
        </div>
      )
    case 'pico':
      return (
        <div className="cs-pixel">
          <SpritePlayer label="Pico" columns={16} frames={picoFrames.frames} paused startFrame={2} />
        </div>
      )
    case 'kino':
      return (
        <div className="cs-bill">
          <Playbill film={0} mini />
        </div>
      )
    case 'grid':
      return (
        <div className="cs-power" inert={true}>
          <DonutChart
            label="Energy"
            disabled
            data={[
              { id: 'a', value: 66, color: '#9bffcc', label: 'A' },
              { id: 'b', value: 19, color: '#76a4ff', label: 'B' },
              { id: 'c', value: 15, color: '#ebc988', label: 'C' },
            ]}
            center="66%"
          />
        </div>
      )
    case 'crumb':
      return (
        <div className="cs-bread">
          <Bread />
        </div>
      )
    case 'astra':
      return (
        <>
          <Starfield count={310} paused />
          <div className="cs-world">
            <Planet disabled size={920} label="Vesper" defaultValue={18} />
          </div>
        </>
      )
    case 'fizz':
      return <Glass still />
    case 'folio':
      return (
        <div className="cs-plate">
          <span>FL. 01 &nbsp; / &nbsp; Nocturne</span>
          <img alt="" src={plates[0].src} />
          <i>Folio</i>
        </div>
      )
    case 'relay':
      return (
        <div className="cs-network">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path d="M68 16C68 40 24 18 24 50S72 60 72 85" />
          </svg>
          <i>
            <FileInput />
          </i>
          <i>
            <CopyMinus />
          </i>
          <i>
            <FileOutput />
          </i>
        </div>
      )
    case 'ridge':
      return (
        <div className="cs-contours">
          <Terrain />
          <svg aria-hidden="true" viewBox="0 0 100 69" fill="none">
            <path
              d="M14 53L26 41L39 43L32 29L47 27L55 12L62 26L75 31L84 46"
              stroke="#fcf9ed"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M14 53L26 41L39 43L32 29L47 27L55 12L62 26L75 31L84 46"
              stroke="#d44312"
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            <circle cx="55" cy="12" r="2.4" fill="#d44312" stroke="white" />
          </svg>
        </div>
      )
    case 'halo':
      return <Lamp light={{ tone: [29, 98], level: 87, aim: [43, 46] }} />
    case 'alto':
      return <Panorama />
    case 'forma':
      return (
        <div className="cs-posters">
          {[2, 1, 0].map((i) => (
            <div key={i}>
              <PosterArt design={designs[i]} progress={0.08} mini />
              <b>{designs[i].title}</b>
            </div>
          ))}
        </div>
      )
    case 'orbit':
      return <OrbitArt />
    case 'shop':
      return (
        <div className="cs-product">
          <img alt="" src={sceneImage('pearl')} draggable={false} />
        </div>
      )
    case 'studio':
      return (
        <div className="cs-landscape">
          <img alt="" src={sceneImage('lofoten')} />
          <img alt="" src={sceneImage('lofoten')} />
          <span>
            <ChevronsLeftRight size={24} />
          </span>
        </div>
      )
    case 'pulse':
      return (
        <div className="cs-watch">
          <ActivityRings
            label={t('运动进度')}
            size={384}
            thickness={19}
            rings={[
              { label: t('消耗'), color: '#6040ed', endColor: '#a586ff', value: 82 },
              { label: t('训练'), color: '#ff5d47', endColor: '#ff989a', value: 67 },
              { label: t('步行'), color: '#00a281', endColor: '#40d5ac', value: 91 },
            ]}
          >
            <Footprints strokeWidth={1.8} />
          </ActivityRings>
        </div>
      )
    case 'focus':
      return (
        <div className="cs-sleeve">
          <div className="cs-disc">
            <img alt="" src={sceneImage('first')} />
          </div>
          <div className="cs-album">
            <img src={sceneImage('first')} alt="" />
            <strong>First Light</strong>
            <small>STILL　01</small>
          </div>
        </div>
      )
  }
}
