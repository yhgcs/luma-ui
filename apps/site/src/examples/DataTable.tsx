import { useT } from '../i18n'
import { DataTable } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function DataTableExample(settings: Settings<'DataTable'>) {
  const t = useT()
  const rows = [
    { name: t('照明'), usage: 32 },
    { name: t('温控'), usage: 18 },
    { name: t('储能'), usage: 24 },
  ]
  return (
    <DataTable
      label={t('用电明细')}
      rows={rows}
      rowKey={(r) => r.name}
      defaultSort={{ key: 'usage', direction: settings.descending ? 'desc' : 'asc' }}
      columns={[
        { key: 'name', label: t('设备'), value: (r) => r.name, sortable: settings.sortable },
        { key: 'usage', label: 'kWh', value: (r) => r.usage, align: 'end', sortable: settings.sortable },
      ]}
    />
  )
}
