import { motion } from 'motion/react'
import ItemIcon from '@/components/ItemIcon'
import { ChunkCalc, ComparatorCalc, NetherCalc, TickCalc } from '@/components/Calculators'
import PageHeader from '@/components/PageHeader'
import { useState } from 'react'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { PillTabs } from '@/components/Controls'
import { itemIconPath, itemName } from '@/data/economy'
import { COMPONENTS, CONCEPTS, KEYS, MOB_CAP, MOB_CAP_ICONS, TILE_GROUPS, type Tile } from '@/data/reference'
import { CHEATSHEET } from '@/data/villagerGuide'
import villagerData from '@/data/villagers.json'
import VillagerFace from '@/components/VillagerFace'
import { pathIcon } from '@/lib/textures'
import { cgrid } from '@/lib/utils'
import { tr } from '@/lib/i18n'

// Ficha de dato: icono, valor grande y etiqueta.
function FactTile({ t, i }: { t: Tile; i: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(i, 12) * 0.03 }}
      className="card card-hover flex items-start gap-3 p-4"
    >
      <span className="hop grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.05] ring-1 ring-white/10">
        <ItemIcon spec={pathIcon(t.icon)} size={22} />
      </span>
      <div className="min-w-0">
        <div className="text-xl font-semibold tabular">{t.value}</div>
        <div className="text-sm">{t.label}</div>
        {t.note && <div className="text-xs text-muted-foreground">{t.note}</div>}
      </div>
    </motion.div>
  )
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <h2 className="mb-3 text-sm font-medium text-muted-foreground">{title}</h2>
    {children}
  </section>
)

export default function Reference() {
  const [tab, setTab] = useState('mech')
  return (
    <Tabs value={tab} onValueChange={setTab}>
      <PageHeader title={tr('Referencia', 'Reference')} subtitle={tr('Los datos que se olvidan', 'The numbers you always forget')}>
        <PillTabs
          layoutId="tabs-reference"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'mech', label: tr('Mecánicas', 'Mechanics') },
            { value: 'redstone', label: 'Redstone' },
            { value: 'villagers', label: tr('Aldeanos', 'Villagers') },
            { value: 'calc', label: tr('Calculadoras', 'Calculators') },
          ]}
        />
      </PageHeader>

      <TabsContent value="mech" className="space-y-8">
        <Section title="Mob cap">
          <div className="card grid grid-cols-3 divide-x divide-white/[0.06] sm:grid-cols-6">
            {MOB_CAP.map(([k, v], i) => (
              <div key={k} className="group flex flex-col items-center gap-1.5 py-4">
                <span className="hop"><ItemIcon spec={pathIcon(MOB_CAP_ICONS[k])} size={22} /></span>
                <span className={`text-2xl font-semibold tabular ${i === 0 ? 'text-redstone' : i === 1 ? 'text-emerald-mc' : ''}`}>{v}</span>
                <span className="text-xs text-muted-foreground">{k}</span>
              </div>
            ))}
          </div>
        </Section>
        {TILE_GROUPS.map((g) => (
          <Section key={g.title} title={g.title}>
            <div {...cgrid({ sm: 2, lg: g.tiles.length % 4 === 0 ? 4 : 3 }, '0.75rem')}>
              {g.tiles.map((t, i) => <FactTile key={t.label + t.value} t={t} i={i} />)}
            </div>
          </Section>
        ))}
        <Section title={tr('Teclas', 'Keys')}>
          <div className="flex flex-wrap gap-2">
            {KEYS.map(([k, v]) => (
              <div key={k} className="card flex items-center gap-2.5 py-2 pr-4 pl-2">
                <kbd className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium">{k}</kbd>
                <span className="text-sm text-muted-foreground">{v}</span>
              </div>
            ))}
          </div>
        </Section>
      </TabsContent>

      <TabsContent value="redstone" className="space-y-8">
        <Section title={tr('Componentes (1 tick de redstone = 2 ticks de juego = 0,1 s)', 'Components (1 redstone tick = 2 game ticks = 0.1 s)')}>
          <div {...cgrid({ sm: 2, lg: 3 }, '0.75rem')}>
            {COMPONENTS.map((c, i) => {
              const p = itemIconPath(c.id)
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(i, 12) * 0.02 }}
                  className="card card-hover flex items-center gap-3 p-4"
                >
                  <span className="hop grid size-11 shrink-0 place-items-center rounded-full bg-white/[0.05] ring-1 ring-white/10">
                    {p && <ItemIcon spec={pathIcon(p)} size={26} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-medium">{itemName(c.id)}</span>
                      <span className="shrink-0 text-sm font-semibold text-redstone">{c.delay}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">{c.what}</div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </Section>
        <Section title={tr('Conceptos', 'Concepts')}>
          <div {...cgrid({ sm: 2 }, '0.75rem')}>
            {CONCEPTS.map(([k, v]) => (
              <div key={k} className="card p-4">
                <div className="text-sm font-medium">{k}</div>
                <div className="text-sm text-muted-foreground">{v}</div>
              </div>
            ))}
          </div>
        </Section>
      </TabsContent>

      <TabsContent value="villagers" className="space-y-8">
        <Section title={tr('Claves', 'Key facts')}>
          <div {...cgrid({ sm: 2, lg: 4 }, '0.75rem')}>
            {CHEATSHEET.map((c, i) => (
              <motion.div
                key={c.k}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(i, 12) * 0.03 }}
                className="card card-hover p-4"
              >
                <span className="hop grid size-10 place-items-center rounded-full bg-white/[0.05] ring-1 ring-white/10">
                  <ItemIcon spec={pathIcon(c.icon)} size={22} />
                </span>
                <div className="mt-3 text-sm font-medium">{c.k}</div>
                <div className="text-sm text-muted-foreground">{c.v}</div>
              </motion.div>
            ))}
          </div>
        </Section>
        <Section title={tr('Bloques de trabajo', 'Job blocks')}>
          <div {...cgrid({ sm: 2, lg: 4 }, '0.75rem')}>
            {villagerData.professions.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.1 + Math.min(i, 12) * 0.02 }}
                className="card card-hover flex items-center gap-3 p-3"
              >
                <span className="hop grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.05] ring-1 ring-white/10">
                  <VillagerFace profession={p.id} size={28} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{p.name}</div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ItemIcon spec={pathIcon(p.job.icon)} size={14} />{p.job.name}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </Section>
      </TabsContent>

      <TabsContent value="calc">
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <NetherCalc />
          <ChunkCalc />
          <TickCalc />
          <ComparatorCalc />
        </div>
      </TabsContent>
    </Tabs>
  )
}
