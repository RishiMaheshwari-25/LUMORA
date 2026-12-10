const variants = {
  primary: 'bg-violet-600 text-white hover:bg-violet-500 disabled:bg-violet-600/40',
  ghost: 'text-zinc-300 hover:bg-zinc-800 disabled:text-zinc-600',
  outline: 'border border-zinc-700 text-zinc-200 hover:bg-zinc-800 disabled:text-zinc-600',
  danger: 'bg-red-600/90 text-white hover:bg-red-500',
}
const sizes = { sm: 'px-2.5 py-1 text-xs gap-1.5', md: 'px-3.5 py-2 text-sm gap-2', lg: 'px-6 py-3 text-base gap-2' }

export default function Button({ variant = 'primary', size = 'md', className = '', ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-lg font-medium transition disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
    />
  )
}
