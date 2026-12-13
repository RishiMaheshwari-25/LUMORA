const variants = {
  primary: 'bg-ink text-canvas hover:bg-white disabled:bg-raised disabled:text-faint',
  ghost: 'text-muted hover:bg-hover hover:text-ink disabled:text-faint disabled:hover:bg-transparent',
  outline: 'border border-line text-ink hover:bg-hover disabled:text-faint',
}
const sizes = { sm: 'h-7 px-2.5 text-xs gap-1.5', md: 'h-9 px-4 text-sm gap-2', icon: 'size-7' }

export default function Button({ variant = 'primary', size = 'md', className = '', ...props }) {
  return (
    <button type="button" {...props}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg font-medium transition-colors disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`} />
  )
}
