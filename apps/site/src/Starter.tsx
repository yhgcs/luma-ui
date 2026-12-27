'use client'

import { useState } from 'react'
import { Switch } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function Starter() {
  const [enabled, setEnabled] = useState(true)
  return <Switch label="接收通知" checked={enabled} onCheckedChange={setEnabled} tone="success" />
}
