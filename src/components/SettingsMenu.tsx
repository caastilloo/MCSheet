import { DropdownMenu } from 'radix-ui'
import { Check, GraduationCap, Keyboard, Power, Settings } from 'lucide-react'
import ItemIcon from '@/components/ItemIcon'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import BarButton from '@/components/BarButton'
import { useState } from 'react'
import { setAutostart, setZoom, useAutostart, useZoom, ZOOMS } from '@/lib/desktop'
import { HOTKEY_LABEL, setHotkey, useHotkey } from '@/lib/hotkey'
import { pathIcon } from '@/lib/textures'
import { cn } from '@/lib/utils'
import { setLang, tr, useLang, type Lang } from '@/lib/i18n'
import { setVersion, useVersion, VERSIONS } from '@/lib/version'

// Pide al componente Onboarding que vuelva a lanzar el recorrido.
export const TOUR_EVENT = 'mcsheet:tour'

const GRASS = pathIcon('block/grass_block_side.png')

const LANGS: { id: Lang; label: string }[] = [
  { id: 'es', label: 'Español' },
  { id: 'en', label: 'English' },
]

const panel =
  'glass-strong z-50 !bg-[#0a0d13]/95 rounded-2xl p-1.5 duration-150 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95'
const item = 'flex cursor-default items-center gap-3 rounded-xl px-2.5 py-2 text-sm outline-none select-none transition-colors'
const label = 'px-2.5 pt-1.5 pb-2 text-xs text-muted-foreground'

function Tick({ on }: { on: boolean }) {
  return (
    <span className={cn('grid size-5 shrink-0 place-items-center rounded-full bg-white text-black transition-opacity', on ? 'opacity-100' : 'opacity-0')}>
      <Check className="size-3" strokeWidth={3} />
    </span>
  )
}

// Interruptor pequeño (solo dibujo; el estado lo lleva el CheckboxItem que lo contiene).
function Switch({ on }: { on: boolean }) {
  return (
    <span className={cn('relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors', on ? 'bg-white' : 'bg-white/15')}>
      <span className={cn('absolute top-0.5 left-0.5 size-4 rounded-full transition-[translate,background-color] duration-200', on ? 'translate-x-4 bg-black' : 'bg-white/70')} />
    </span>
  )
}

function Sep() {
  return <DropdownMenu.Separator className="mx-1 my-1.5 h-px bg-white/[0.07]" />
}

// Menú pequeño del engranaje de la barra de arriba.
export default function SettingsMenu() {
  const version = useVersion()
  const hotkey = useHotkey()
  const lang = useLang()
  const zoom = useZoom()
  const autostart = useAutostart()
  const [open, setOpen] = useState(false)

  return (
    <DropdownMenu.Root modal={false} open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenu.Trigger asChild>
            <BarButton
              state={open ? 'open' : 'rest'}
              custom={open}
              // Gira un poco al pasar el ratón y da media vuelta al abrir el menú.
              icon={{ rest: { rotate: 0 }, open: { rotate: 180 }, hover: (o: boolean) => ({ rotate: o ? 180 : 45 }) }}
              className="text-muted-foreground hover:bg-white/10 hover:text-foreground aria-expanded:bg-white/10 aria-expanded:text-foreground"
            >
              <Settings className="size-4" />
            </BarButton>
          </DropdownMenu.Trigger>
        </TooltipTrigger>
        <TooltipContent>{tr('Ajustes', 'Settings')}</TooltipContent>
      </Tooltip>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={10} className={cn(panel, 'w-64 origin-(--radix-dropdown-menu-content-transform-origin)')}>
          <DropdownMenu.Label className={label}>{tr('Versión de Java', 'Java version')}</DropdownMenu.Label>
          <DropdownMenu.RadioGroup value={version.id} onValueChange={setVersion} className="grid grid-cols-2 gap-1">
            {[...VERSIONS].reverse().map((v) => (
              <DropdownMenu.RadioItem
                key={v.id}
                value={v.id}
                onSelect={(e) => e.preventDefault()}
                className={cn(
                  'flex cursor-default items-center gap-2 rounded-xl px-2.5 py-2 text-xs outline-none select-none transition-colors',
                  v.id === version.id ? 'bg-white/[0.1] font-medium text-foreground' : 'text-muted-foreground data-highlighted:bg-white/[0.05] data-highlighted:text-foreground',
                )}
              >
                <ItemIcon spec={GRASS} size={14} />
                <span className="truncate">{v.label}</span>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>

          <Sep />

          <DropdownMenu.Label className={label}>{tr('Idioma', 'Language')}</DropdownMenu.Label>
          <DropdownMenu.RadioGroup value={lang} onValueChange={(l) => setLang(l as Lang)} className="space-y-1">
            {LANGS.map((l) => (
              <DropdownMenu.RadioItem
                key={l.id}
                value={l.id}
                className={cn(item, l.id === lang ? 'bg-white/[0.08]' : 'data-highlighted:bg-white/[0.05]')}
              >
                <span className="flex-1">{l.label}</span>
                <Tick on={l.id === lang} />
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>

          <Sep />
          <DropdownMenu.Label className={label}>{tr('Tamaño', 'Size')}</DropdownMenu.Label>
          <DropdownMenu.RadioGroup value={String(zoom)} onValueChange={(z) => setZoom(Number(z))} className="grid grid-cols-3 gap-1">
            {ZOOMS.map((z) => (
              <DropdownMenu.RadioItem
                key={z.value}
                value={String(z.value)}
                onSelect={(e) => e.preventDefault()}
                className={cn(
                  'cursor-default rounded-xl py-2 text-center text-xs outline-none select-none transition-colors',
                  z.value === zoom ? 'bg-white/[0.1] font-medium text-foreground' : 'text-muted-foreground data-highlighted:bg-white/[0.05] data-highlighted:text-foreground',
                )}
              >
                {tr(...z.label)}
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>

          <Sep />
          <DropdownMenu.CheckboxItem
            checked={hotkey}
            onCheckedChange={setHotkey}
            onSelect={(e) => e.preventDefault()}
            className={cn(item, 'items-start data-highlighted:bg-white/[0.05]')}
          >
            <Keyboard className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span className="flex flex-1 flex-col gap-1">
              <span>{tr('Mostrar u ocultar desde el juego', 'Show or hide from the game')}</span>
              <span className="flex gap-1">
                {HOTKEY_LABEL.map((k) => (
                  <kbd key={k} className="rounded-md bg-white/[0.08] px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">{k}</kbd>
                ))}
              </span>
            </span>
            <Switch on={hotkey} />
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.CheckboxItem
            checked={autostart}
            onCheckedChange={setAutostart}
            onSelect={(e) => e.preventDefault()}
            className={cn(item, 'mt-1 data-highlighted:bg-white/[0.05]')}
          >
            <Power className="size-4 shrink-0 text-muted-foreground" />
            <span className="flex-1">{tr('Abrir al iniciar Windows', 'Open when Windows starts')}</span>
            <Switch on={autostart} />
          </DropdownMenu.CheckboxItem>

          <Sep />

          <DropdownMenu.Item onSelect={() => window.dispatchEvent(new Event(TOUR_EVENT))} className={cn(item, 'data-highlighted:bg-white/[0.05]')}>
            <GraduationCap className="size-4 text-muted-foreground" />
            {tr('Ver el tutorial otra vez', 'Watch the tutorial again')}
          </DropdownMenu.Item>

          <div className="space-y-0.5 px-2.5 pt-2 pb-1 text-xs text-muted-foreground/70">
            <div>MCSheet v{__APP_VERSION__}</div>
            <div className="text-[11px]">{tr('No es un producto oficial de Minecraft. No está aprobado por Mojang ni Microsoft, ni asociado a ellos.', 'Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.')}</div>
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
