// Decorative "first light" sky behind the start and boot screens.
export default function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute -top-1/3 left-[8%] size-[46rem] animate-aurora rounded-full bg-indigo-600/20 blur-[130px]" />
      <div className="absolute -right-[12%] top-[10%] size-[34rem] animate-aurora rounded-full bg-fuchsia-700/10 blur-[120px] [animation-delay:-9s]" />
      <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.09)_1px,transparent_1px)] bg-size-[28px_28px] [mask-image:radial-gradient(ellipse_at_50%_30%,black,transparent_70%)]" />
      {/* horizon: the rim of a huge dark sphere catching light */}
      <div className="absolute left-1/2 top-[82%] aspect-square w-[220vmax] -translate-x-1/2 rounded-full border-t border-gold-200/50 bg-zinc-950 shadow-[0_-20px_90px_-10px_rgb(226_178_95/0.35),inset_0_30px_90px_-30px_rgb(226_178_95/0.25)]" />
    </div>
  )
}
