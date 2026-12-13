import { Check, FilePen, FilePlus, FileSearch, ListTree } from 'lucide-react'
import Spinner from '../ui/Spinner'

const META = {
  list: { icon: ListTree, label: 'Listing project files' },
  read: { icon: FileSearch, label: 'Reading' },
  update: { icon: FilePen, label: 'Updating' },
  create: { icon: FilePlus, label: 'Creating' },
}

export default function ActivityStep({ step }) {
  const { icon: Icon, label } = META[step.type] || META.list
  return (
    <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-zinc-300">
      <Icon className="mt-0.5 size-3.5 shrink-0 text-gold-300" />
      <div className="min-w-0 flex-1">
        <span>{label}</span>
        {step.files.length > 0 && <span className="ml-1 break-all font-mono text-zinc-500">{step.files.join(', ')}</span>}
      </div>
      {step.done ? <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-400" /> : <Spinner className="mt-0.5 size-3.5 shrink-0 text-gold-300" />}
    </div>
  )
}
