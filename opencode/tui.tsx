/** @jsxImportSource @opentui/solid */
// petfile: a tiny pet on OpenCode's home screen and at the bottom of the sidebar.
// https://github.com/fly-die/petfile
// It is drawn from your pet.txt (~/.config/petfile/pet.txt), sways and blinks on its own, and does one
// of three small moves when you click it. It reads that one file and nothing else.
import { Plugin } from "@opencode/plugin/tui"
import { createSignal, onCleanup, For } from "solid-js"
import { readFileSync } from "node:fs"
import { homedir } from "node:os"

const COLOR: Record<string, string> = { c: "#ece2ce", g: "#78dc96", d: "#121211" }
// used only when pet.txt is missing
let GRID = [
  "....g..g....", "....gg.gg...", ".....ggg....", "......g.....", "...cccccc...", "..cccccccc..",
  ".cccccccccc.", ".ccdccccdcc.", ".ccdccccdcc.", ".cccccccccc.", "..cccccccc..", "...cc..cc...",
]
try {
  const file = process.env.PET_FILE || `${process.env.XDG_CONFIG_HOME || homedir() + "/.config"}/petfile/pet.txt`
  const grid: string[] = [], top: string[] = [], face: string[] = []
  const now = new Date()
  const md = (now.getMonth() + 1) * 100 + now.getDate()
  const ymd = now.getFullYear() * 10000 + md
  let take = 0, target: string[] | null = null, worn = false, hit = false
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    const line = raw.replace(/\r$/, "")
    if (take > 0) { if (target) target.push(line); take--; continue }
    if (!line || line.startsWith("#")) continue
    const [key, a, b] = line.trim().split(/\s+/)
    if (key === "color" && /^[a-z]$/.test(a) && /^[0-9a-fA-F]{6}$/.test(b)) COLOR[a] = "#" + b
    else if (key === "grid") { target = grid; take = 12 }
    else if (key === "sad") { target = null; take = 4 }
    else if (key === "top") { target = hit ? top : null; take = 4 }
    else if (key === "face") { target = hit ? face : null; take = 2 }
    else if (key === "costume" && b) {
      hit = !worn && b.split(",").some((r) => {
        const [from, to] = r.split("-").map(Number)
        return r.length > 9 ? ymd >= from && ymd <= to : from <= to ? md >= from && md <= to : md >= from || md <= to
      })
      if (hit) worn = true
    }
  }
  if (grid.length === 12) {
    if (top.length === 4) grid.splice(0, 4, ...top)
    if (face.length === 2) grid.splice(7, 2, ...face)
    GRID = grid.map((r) => r.padEnd(12, ".").slice(0, 12))
  }
} catch {
  // keep the built-in pet
}

type Kind = "idle" | "blink" | "right" | "left"
type Cell = { ch: string; fg?: string; bg?: string }

// One frame as 6 text rows of half blocks; neighbouring cells with the same colours are merged.
function rows(kind: Kind): Cell[][] {
  const g = [...GRID]
  if (kind === "right") for (let y = 0; y < 3; y++) g[y] = "." + GRID[y].slice(0, -1)
  if (kind === "left") for (let y = 0; y < 3; y++) g[y] = GRID[y].slice(1) + "."
  if (kind === "blink") g[7] = g[7].replaceAll("d", (g[7].match(/[^.d]/) || ["."])[0])
  const out: Cell[][] = []
  for (let r = 0; r < 6; r++) {
    const row: Cell[] = []
    for (let x = 0; x < 12; x++) {
      const top = COLOR[g[2 * r][x]], bot = COLOR[g[2 * r + 1][x]]
      let cell: Cell
      if (!top && !bot) cell = { ch: " " }
      else if (!bot) cell = { ch: "▀", fg: top }
      else if (!top) cell = { ch: "▄", fg: bot }
      else if (top === bot) cell = { ch: "█", fg: top }
      else cell = { ch: "▀", fg: top, bg: bot }
      const prev = row[row.length - 1]
      if (prev && prev.fg === cell.fg && prev.bg === cell.bg) prev.ch += cell.ch
      else row.push(cell)
    }
    out.push(row)
  }
  return out
}

function Pet() {
  const [kind, setKind] = createSignal<Kind>("idle")
  const [up, setUp] = createSignal(false)
  let tick = 0
  let busy = false
  const timers: ReturnType<typeof setTimeout>[] = []
  const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms))

  // idle loop, about 3 s: sway right, back, sway left, back, blink
  const idle = setInterval(() => {
    if (busy) return
    tick = (tick + 1) % 40
    setKind(tick >= 12 && tick < 18 ? "right" : tick >= 24 && tick < 30 ? "left" : tick >= 38 ? "blink" : "idle")
  }, 80)
  onCleanup(() => {
    clearInterval(idle)
    timers.forEach(clearTimeout)
  })

  let last = -1
  const poke = () => {
    if (busy) return
    busy = true
    let move = last
    while (move === last) move = Math.floor(Math.random() * 3)
    last = move
    const done = (ms: number) => later(ms, () => { setKind("idle"); setUp(false); busy = false })
    if (move === 0) {          // hop
      setUp(true); later(160, () => setUp(false)); later(320, () => setUp(true)); done(480)
    } else if (move === 1) {   // wiggle
      const seq: Kind[] = ["right", "left", "right", "left"]
      seq.forEach((k, i) => later(i * 110, () => setKind(k))); done(440)
    } else {                   // squint with a small hop
      setKind("blink"); setUp(true); later(200, () => setUp(false)); done(650)
    }
  }

  return (
    <box flexDirection="column" height={7} width={12} onMouseDown={poke}>
      {up() ? null : <text> </text>}
      <For each={rows(kind())}>
        {(row) => (
          <box flexDirection="row" height={1}>
            <For each={row}>{(cell) => <text fg={cell.fg} bg={cell.bg}>{cell.ch}</text>}</For>
          </box>
        )}
      </For>
    </box>
  )
}

export default Plugin.define({
  id: "petfile.pet",
  setup(context) {
    context.ui.slot({ append: "home.footer", render: () => <Pet /> })
    context.ui.slot({ append: "sidebar.footer", render: () => <Pet /> })
  },
})
