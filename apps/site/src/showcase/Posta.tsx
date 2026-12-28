import { useRef, useState } from 'react'
import {
  CardFan,
  Envelope,
  SignaturePad,
  InkStamp,
  Button,
  Input,
  Textarea,
  Dialog,
  type SignatureStroke,
} from 'luma-kit-react'
import { Send, MailOpen, Download, PenTool, Stamp } from 'lucide-react'
import { useEnglish, useNotice } from '../shared'
import { destinations, Postcard, Print } from './Postcard'
import { downloadCard, linesForCard } from './postcardExport'
import './posta.css'

export default function Posta() {
  const en = useEnglish(),
    k = Number(en),
    notice = useNotice()
  const [index, select] = useState(0),
    [to, write] = useState('Nina')
  const [note, compose] = useState<string | null>(null)
  const [stamped, stamp] = useState(true)
  const [strokes, sign] = useState<readonly SignatureStroke[]>([])
  const [preview, show] = useState(false)
  const [open, unfold] = useState(false),
    [busy, setBusy] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const message =
    note ??
    (en
      ? 'The sea is a different shade of blue every morning. Wish you were here!'
      : '每天清晨，大海都是不同的蓝色。\n真想和你一起看。')
  const overflow = linesForCard(message).length > 4
  const valid = !!message.trim() && !!to.trim() && !overflow
  const card = <Postcard {...{ index, to, message, strokes, stamped }} />
  const download = en ? 'Save PNG' : '保存 PNG'
  const inspect = en ? 'Preview envelope' : '预览信封'
  const autograph = en ? 'Signature' : '签名'
  const greeting = en ? 'Message' : '寄语'
  async function save() {
    const svg = stage.current?.querySelector('svg')
    if (!svg || busy || !valid) return
    setBusy(true)
    try {
      await downloadCard(svg)
      notice(en ? 'Postcard ready' : '明信片已生成')
    } catch {
      notice(en ? 'Could not render the card. Please try again.' : '明信片生成失败，请重试。')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="po-app">
      <header>
        <h1>
          <Send size={26} /> Posta
        </h1>
        <span>
          AIR MAIL　<span>✳</span>　PAR AVION
        </span>
        <Button variant="solid" pill onClick={save} disabled={!valid} loading={busy}>
          <Download size={16} />
          {download}
        </Button>
      </header>
      <div className="po-layout">
        <section className="po-desk">
          <div className="po-composition">
            <div
              className="po-stock"
              key={index}
              ref={stage}
              role="img"
              aria-label={destinations[index].label[k] + ' · ' + to + ' · ' + message}
            >
              {card}
            </div>
            <div className="po-meta">
              <span>POSTA　/　Nº {destinations[index].code}</span>
              <b>{destinations[index].label[k]}</b>
            </div>
          </div>
        </section>
        <section className="po-studio">
          <div className="po-choice">
            <div>
              <span>{destinations[index].code}　/　03</span>
              <h2>{en ? 'Pick a view' : '选一处风景'}</h2>
              <p>{en ? 'Slide or tap a print.' : '滑动或点选卡片'}</p>
            </div>
            <CardFan
              label={en ? 'Choose a postcard' : '选择明信片'}
              angle={15}
              items={destinations.map((item, i) => ({
                value: String(i),
                label: item.label[k],
                content: <Print index={i} />,
              }))}
              value={String(index)}
              onValueChange={(n) => select(Number(n))}
            />
          </div>
          <div className="po-writing">
            <Input
              label={en ? 'Recipient' : '收件人'}
              value={to}
              maxLength={20}
              onChange={(e) => write(e.target.value)}
            />
            <Textarea
              label={greeting}
              rows={3}
              maxLength={96}
              value={message}
              error={
                overflow
                  ? en
                    ? 'Shorten the message to fit four lines.'
                    : '请缩短寄语，卡面最多显示四行。'
                  : undefined
              }
              onChange={(e) => compose(e.target.value)}
            />
          </div>
          <div className="po-ink">
            <div>
              <h3>
                <PenTool size={15} />
                {autograph}
              </h3>
              <SignaturePad
                label={en ? 'Sign your postcard' : '手写签名'}
                value={strokes}
                onValueChange={sign}
                undoLabel={en ? 'Undo' : '撤销'}
                clearLabel={en ? 'Clear' : '清空'}
                ink="#133d62"
                weight={3.6}
              />
            </div>
            <div>
              <h3>
                <Stamp size={15} />
                {en ? 'Postmark' : '邮戳'}
              </h3>
              <InkStamp
                label={en ? 'Apply postmark' : '加盖邮戳'}
                pressed={stamped}
                onPressedChange={stamp}
                ink="#b43024"
              >
                POSTA
              </InkStamp>
            </div>
          </div>
          <Button
            variant="primary"
            size="lg"
            pill
            disabled={!valid}
            onClick={() => {
              unfold(false)
              show(true)
            }}
          >
            <MailOpen size={17} />
            {inspect}
          </Button>
          <p className="po-note">
            {en
              ? 'Local only. Reloading clears your note and signature.'
              : '仅在本页编辑，刷新后清除寄语和签名。'}
          </p>
        </section>
      </div>
      <Dialog
        open={preview}
        onOpenChange={show}
        title={en ? 'A little mail for ' + to : '寄给 ' + to + ' 的信'}
        closeLabel={en ? 'Close' : '关闭'}
        className="po-modal"
      >
        <div className="po-packed">
          <Envelope
            label={en ? 'Open envelope' : '打开信封'}
            open={open}
            onOpenChange={unfold}
            color="#a8c1d5"
            seal="P"
          >
            {card}
          </Envelope>
          <p>
            {open
              ? en
                ? 'Click to tuck the card away.'
                : '点按卡片收回信封。'
              : en
                ? 'Tap the seal to open.'
                : '点按蜡封打开信封。'}
          </p>
          <Button variant="solid" pill onClick={save} loading={busy}>
            <Download size={16} />
            {download}
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
