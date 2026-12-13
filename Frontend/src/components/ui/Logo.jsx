export default function Logo({ className = 'size-7' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lumora-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbf0d6" />
          <stop offset="1" stopColor="#c99442" />
        </linearGradient>
      </defs>
      <path d="M16 2c1.4 8.200 5.8 12.600 14 14-8.200 1.400-12.600 5.800-14 14-1.400-8.200-5.800-12.600-14-14C10.200 14.600 14.600 10.200 16 2Z" fill="url(#lumora-mark)" />
    </svg>
  )
}
