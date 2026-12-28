'use client'

import { useState } from 'react'
import { Switch } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function Starter({ label = '接收通知' }: { label?: string }) {
  const [enabled, setEnabled] = useState(true)
  return <Switch label={label} checked={enabled} onCheckedChange={setEnabled} tone="success" />
}
