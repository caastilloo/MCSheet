import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Download, ExternalLink, Loader2, X } from 'lucide-react'
import ItemIcon from '@/components/ItemIcon'
import PageHeader from '@/components/PageHeader'
import { PillTabs } from '@/components/Controls'
import { Tag } from '@/components/Panel'
import { Button } from '@/components/ui/button'
import { MOD_CATEGORIES, MODS, type Mod, type ModCategory } from '@/data/mods'
import { openUrl } from '@/lib/links'
import { fetchLatest, fetchProjects, formatDownloads, modrinthPage, type LatestVersion, type ProjectInfo } from '@/lib/modrinth'
import { icon } from '@/lib/textures'
import { cgrid, cn } from '@/lib/utils'
import { useVersion } from '@/lib/version'
import { tr } from '@/lib/i18n'

type Availability = { state: 'loading' } | { state: 'ok'; v: LatestVersion } | { state: 'none' } | { state: 'error' }

const sideLabel = (p?: ProjectInfo) => {
  if (!p) return null
  const client = p.client_side !== 'unsupported'
  const server = p.server_side !== 'unsupported'
  if (client && server) return tr('Cliente y servidor', 'Client and server')
  return server ? tr('Servidor', 'Server') : tr('Cliente', 'Client')
}

export default function Mods() {
  const version = useVersion()
  const [cat, setCat] = useState<ModCategory | 'all'>('all')
  const [projects, setProjects] = useState<Record<string, ProjectInfo>>({})
  const [avail, setAvail] = useState<Record<string, Availability>>({})

  useEffect(() => {
    fetchProjects(MODS.map((m) => m.slug)).then(setProjects).catch(() => {})
  }, [])

  // Para la versión elegida, mira qué mods tienen versión de Fabric.
  const [loadedFor, setLoadedFor] = useState('')
  if (loadedFor !== version.id) {
    setLoadedFor(version.id)
    setAvail(Object.fromEntries(MODS.map((m) => [m.slug, { state: 'loading' }])))
  }
  useEffect(() => {
    let alive = true
    for (const m of MODS) {
      fetchLatest(m.slug, version.modrinth)
        .then((v) => alive && setAvail((a) => ({ ...a, [m.slug]: v ? { state: 'ok', v } : { state: 'none' } })))
        .catch(() => alive && setAvail((a) => ({ ...a, [m.slug]: { state: 'error' } })))
    }
    return () => { alive = false }
  }, [version])

  const list = MODS.filter((m) => cat === 'all' || m.category === cat)
  const okCount = MODS.filter((m) => avail[m.slug]?.state === 'ok').length
  const loading = MODS.some((m) => avail[m.slug]?.state === 'loading')

  return (
    <>
      <PageHeader title="Mods" subtitle={tr('Mods de Fabric para Minecraft técnico, con su versión para la tuya', 'Fabric mods for technical Minecraft, with the build for your version')}>
        <PillTabs
          layoutId="tabs-mods"
          value={cat}
          onChange={setCat}
          options={[{ value: 'all' as const, label: tr('Todos', 'All') }, ...MOD_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))]}
        />
      </PageHeader>

      <p className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
        {loading ? <Loader2 className="size-4 animate-spin" /> : <ItemIcon spec={icon('knowledge_book')} size={16} />}
        {loading ? tr('Comprobando versiones en Modrinth...', 'Checking versions on Modrinth...') : tr(`${okCount} de ${MODS.length} tienen versión para Java ${version.label}`, `${okCount} of ${MODS.length} have a build for Java ${version.label}`)}
      </p>

      <div {...cgrid({ md: 2, xl: 3 })}>
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((m, i) => (
            <motion.div
              key={m.slug}
              layout
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25, delay: Math.min(i, 12) * 0.02 }}
              className="flex"
            >
              <ModCard m={m} p={projects[m.slug]} a={avail[m.slug]} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}

function ModCard({ m, p, a }: { m: Mod; p?: ProjectInfo; a?: Availability }) {
  const cat = MOD_CATEGORIES.find((c) => c.id === m.category)!
  return (
    <div className="card card-hover flex w-full flex-col p-5">
      <div className="flex items-start gap-3">
        <div className="hop size-12 shrink-0 overflow-hidden rounded-xl bg-white/[0.05] ring-1 ring-white/10">
          {p?.icon_url && <img src={p.icon_url} alt="" className="size-full object-cover" loading="lazy" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-medium">{m.name}</h3>
            <Tag>{cat.label}</Tag>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
            {sideLabel(p)}
            {p && <span className="flex items-center gap-1"><Download className="size-3" />{formatDownloads(p.downloads)}</span>}
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">{m.desc}</p>

      <div className="mt-auto flex items-center gap-2 pt-4">
        <span
          className={cn(
            'flex min-w-0 flex-1 items-center gap-1.5 truncate text-xs',
            a?.state === 'ok' ? 'text-emerald-mc' : a?.state === 'none' ? 'text-muted-foreground' : 'text-muted-foreground/60',
          )}
        >
          {a?.state === 'ok' && <><Check className="size-3.5 shrink-0" /><span className="truncate">{a.v.version_number}</span></>}
          {a?.state === 'none' && <><X className="size-3.5 shrink-0" />{tr('Sin versión para la tuya', 'No build for yours')}</>}
          {a?.state === 'loading' && <><Loader2 className="size-3.5 shrink-0 animate-spin" />{tr('Comprobando...', 'Checking...')}</>}
          {a?.state === 'error' && tr('Sin conexión con Modrinth', 'No connection to Modrinth')}
        </span>
        <Button size="sm" variant={a?.state === 'ok' ? 'default' : 'secondary'} onClick={() => openUrl(modrinthPage(m.slug))}>
          Modrinth <ExternalLink />
        </Button>
      </div>
    </div>
  )
}
