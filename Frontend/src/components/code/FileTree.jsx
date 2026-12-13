import { useMemo, useState } from 'react'
import { ChevronDown, ChevronRight, File, Folder } from 'lucide-react'
import { buildTree } from '../../lib/paths'

function Node({ node, depth, active, onOpen }) {
  const [open, setOpen] = useState(depth < 1)
  const pad = { paddingLeft: 8 + depth * 12 }
  if (node.children) {
    return (
      <div>
        <button onClick={() => setOpen(!open)} style={pad} className="flex w-full items-center gap-1 py-1 text-left text-xs text-zinc-300 hover:bg-zinc-800/70">
          {open ? <ChevronDown className="size-3.5 shrink-0" /> : <ChevronRight className="size-3.5 shrink-0" />}
          <Folder className="size-3.5 shrink-0 text-gold-400/80" />
          <span className="truncate">{node.name}</span>
        </button>
        {open && node.children.map((c) => <Node key={c.path} node={c} depth={depth + 1} active={active} onOpen={onOpen} />)}
      </div>
    )
  }
  return (
    <button onClick={() => onOpen(node.path)} style={{ paddingLeft: 8 + depth * 12 + 14 }}
      className={`flex w-full items-center gap-1.5 py-1 text-left text-xs hover:bg-zinc-800/70 ${active === node.path ? 'bg-gold-300/10 text-gold-200 shadow-[inset_2px_0_0_var(--color-gold-400)]' : 'text-zinc-400'}`}>
      <File className="size-3.5 shrink-0" />
      <span className="truncate">{node.name}</span>
    </button>
  )
}

export default function FileTree({ files, active, onOpen }) {
  const tree = useMemo(() => buildTree(files), [files])
  return <div className="py-1">{tree.map((n) => <Node key={n.path} node={n} depth={0} active={active} onOpen={onOpen} />)}</div>
}
