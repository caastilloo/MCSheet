// Arranca Vite para `npm run app` (beforeDevCommand de Tauri).
// En Windows, al cerrar `tauri dev` a veces se queda vivo el Vite de la vez anterior en el puerto 5173,
// y el siguiente arranque falla con "Found another Vite dev process". Aquí se cierra ese Vite viejo
// (solo si es un Vite de este proyecto) y se arranca uno nuevo.
import { execSync, spawn } from 'node:child_process'

const PORT = 5173
const root = import.meta.dirname.replace(/[\\/]scripts$/, '')

function staleVitePids() {
  try {
    const out = execSync(
      `powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort ${PORT} -State Listen -ErrorAction SilentlyContinue | ForEach-Object { $p = Get-CimInstance Win32_Process -Filter ('ProcessId=' + $_.OwningProcess); $_.OwningProcess.ToString() + '|' + $p.CommandLine }"`,
      { encoding: 'utf8' },
    )
    return out.split(/\r?\n/).filter(Boolean)
      .map((l) => l.split('|'))
      .filter(([, cmd]) => cmd && cmd.toLowerCase().includes('vite') && cmd.toLowerCase().includes(root.toLowerCase()))
      .map(([pid]) => pid)
  } catch {
    return []
  }
}

if (process.platform === 'win32') {
  for (const pid of new Set(staleVitePids())) {
    console.log(`Cerrando un Vite anterior que se había quedado abierto (PID ${pid})`)
    try { execSync(`taskkill /PID ${pid} /T /F`, { stdio: 'ignore' }) } catch { /* ya no existe */ }
  }
}

const vite = spawn('npx', ['vite'], { cwd: root, stdio: 'inherit', shell: true })
const stop = () => { vite.kill(); process.exit(0) }
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
vite.on('exit', (code) => process.exit(code ?? 0))
