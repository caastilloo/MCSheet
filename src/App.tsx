import { useEffect, useState } from 'react'
import { HashRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { motion } from 'motion/react'
import { Pin, Search } from 'lucide-react'
import Home from './pages/Home'
import Mods from './pages/Mods'
import Enchantments from './pages/Enchantments'
import Villagers from './pages/Villagers'
import Farms from './pages/Farms'
import SeedMap from './pages/SeedMap'
import Reference from './pages/Reference'
import ItemIcon from './components/ItemIcon'
import Logo from './components/Logo'
import BarButton from './components/BarButton'
import { SearchDialog } from './components/Search'
import WindowControls from './components/WindowControls'
import Onboarding from './components/Onboarding'
import SettingsMenu from './components/SettingsMenu'
import { MODULES } from './modules'
import { icon, texUrl } from './lib/textures'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'

// Deja la ventana por encima del juego.
function PinButton() {
  const [pinned, setPinned] = useState(false)
  const toggle = async () => {
    await getCurrentWindow().setAlwaysOnTop(!pinned)
    setPinned(!pinned)
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <BarButton
          onClick={toggle}
          data-tour="pin"
          state={pinned ? 'pinned' : 'rest'}
          // Suelto está inclinado; al fijarlo se clava recto con un pequeño rebote.
          icon={{ rest: { rotate: 45, y: 0 }, pinned: { rotate: 0, y: [-5, 0] }, hover: { scale: 1.15 } }}
          className={pinned ? 'bg-white text-black' : 'text-muted-foreground hover:bg-white/10 hover:text-foreground'}
        >
          <Pin className="size-4" />
        </BarButton>
      </TooltipTrigger>
      <TooltipContent>{pinned ? tr('Quitar siempre encima', 'Stop keeping on top') : tr('Dejar encima del juego', 'Keep on top of the game')}</TooltipContent>
    </Tooltip>
  )
}

function TopBar({ onSearch }: { onSearch: () => void }) {
  const { pathname } = useLocation()
  // Al bajar, aparece detrás de la barra un fondo difuminado para que el contenido no se vea cortado.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])
  return (
    <header data-tauri-drag-region className="sticky top-0 z-30 flex h-16 items-center gap-4 px-5 select-none">
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 -z-10 h-24 bg-[#07090d]/70 backdrop-blur-xl transition-opacity duration-300',
          '[mask-image:linear-gradient(to_bottom,black_55%,transparent)]',
          scrolled ? 'opacity-100' : 'opacity-0',
        )}
      />
      {/* En ventanas estrechas (menos de 1280 px) la barra se compacta para que quepa todo:
          el logo sin el nombre y los módulos solo con icono, salvo el que está abierto. */}
      <NavLink to="/" aria-label="MCSheet" className="flex h-11 shrink-0 items-center gap-2.5 rounded-full bg-white/[0.05] pr-4 pl-2.5 ring-1 ring-white/10 backdrop-blur-xl transition hover:bg-white/[0.08] group max-xl:pr-2.5">
        <span className="pop grid"><Logo size={22} /></span>
        <span className="text-[15px] font-semibold tracking-tight max-xl:hidden">MCSheet</span>
      </NavLink>

      <nav className="mx-auto flex h-11 items-center gap-0.5 rounded-full bg-white/[0.05] p-1 ring-1 ring-white/10 backdrop-blur-xl">
        {MODULES.map((m) => {
          const active = pathname.startsWith(m.path)
          return (
            <Tooltip key={m.path}>
              <TooltipTrigger asChild>
                <NavLink to={m.path} data-tour={`nav-${m.path}`} aria-label={m.name} className={cn('group relative rounded-full px-3.5 py-1.5 text-sm', !active && 'max-xl:px-2.5')}>
                  {active && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white shadow-lg" transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }} />
                  )}
                  <span className={cn('relative flex items-center gap-2 transition', active ? 'font-medium text-black' : 'text-muted-foreground hover:text-foreground')}>
                    <span className="pop grid"><ItemIcon spec={icon(m.icon)} size={16} glint={m.glint} /></span>
                    <span className={cn(!active && 'max-xl:hidden')}>{m.name}</span>
                  </span>
                </NavLink>
              </TooltipTrigger>
              {/* El nombre al pasar el ratón, solo cuando no se ve (ventana estrecha) */}
              {!active && <TooltipContent className="xl:hidden">{m.name}</TooltipContent>}
            </Tooltip>
          )
        })}
      </nav>

      <div className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-white/[0.05] p-1 ring-1 ring-white/10 backdrop-blur-xl">
        <Tooltip>
          <TooltipTrigger asChild>
            <BarButton
              onClick={onSearch}
              icon={{ hover: { rotate: -14, scale: 1.12 } }}
              className="text-muted-foreground hover:bg-white/10 hover:text-foreground"
            >
              <Search className="size-4" />
            </BarButton>
          </TooltipTrigger>
          <TooltipContent>{tr('Buscar', 'Search')} (Ctrl K)</TooltipContent>
        </Tooltip>
        <PinButton />
        <div data-tour="settings" className="flex"><SettingsMenu /></div>
      </div>
      <WindowControls />
    </header>
  )
}

// Cada página entra con un pequeño fundido.
// full: ocupa toda la ventana sin márgenes (mapa). fit: con márgenes pero del alto justo de la ventana, sin scroll de página.
function Page({ children, full, fit }: { children: React.ReactNode; full?: boolean; fit?: boolean }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={full ? 'h-[calc(100vh-4rem)]' : fit ? 'mx-auto flex h-[calc(100vh-4rem)] w-full max-w-6xl flex-col px-8 pt-8 pb-6' : 'mx-auto w-full max-w-6xl px-8 py-8'}
    >
      {children}
    </motion.main>
  )
}

function Layout() {
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()
  return (
    <div className="relative min-h-screen">
      {/* Fondo: panorama del juego muy desenfocado */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div
          className="absolute inset-0 scale-110 bg-cover bg-center blur-xl saturate-125"
          style={{ backgroundImage: `url(${texUrl('gui/title/background/panorama_0.png')})` }}
        />
        <div className="absolute inset-0 bg-[#07090d]/55" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07090d]/30 via-[#07090d]/50 to-[#07090d]/90" />
      </div>

      <TopBar onSearch={() => setSearchOpen(true)} />
      <Onboarding />
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Page><Home /></Page>} />
        <Route path="/aldeanos" element={<Page><Villagers /></Page>} />
        <Route path="/encantamientos" element={<Page fit><Enchantments /></Page>} />
        <Route path="/granjas" element={<Page><Farms /></Page>} />
        <Route path="/mapa" element={<Page full><SeedMap /></Page>} />
        <Route path="/mods" element={<Page><Mods /></Page>} />
        <Route path="/referencia" element={<Page><Reference /></Page>} />
      </Routes>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}

export default function App() {
  return (
    <TooltipProvider delayDuration={150}>
      <HashRouter>
        <Layout />
      </HashRouter>
    </TooltipProvider>
  )
}
