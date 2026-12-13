const variants = {
  primary: 'bg-gradient-to-b from-gold-200 to-gold-400 text-zinc-950 shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_8px_24px_-12px_rgb(226_178_95/0.8)] hover:brightness-110 disabled:opacity-35 disabled:hover:brightness-100',
  ghost: 'text-zinc-300 hover:bg-white/5 hover:text-zinc-100 disabled:text-zinc-600',
  outline: 'border border-white/10 bg-white/[0.02] text-zinc-200 hover:border-gold-300/40 hover:bg-white/5 disabled:text-zinc-600',
  danger: 'bg-red-600/90 text-white hover:bg-red-500',
}
const sizes = { sm: 'px-2.5 py-1 text-xs gap-1.5', md: 'px-4 py-2 text-sm gap-2', lg: 'px-6 py-3 text-base gap-2' }

export default function Button({ variant = 'primary', size = 'md', className = '', ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-full font-medium transition active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100 ${variants[variant]} ${sizes[size]} ${className}`}
    />
  )
}
