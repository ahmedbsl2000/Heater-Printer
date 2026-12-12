import { cn } from '@/lib/utils'

const corners = [
  'top-0 start-0 border-t-2 border-s-2',
  'top-0 end-0 border-t-2 border-e-2',
  'bottom-0 start-0 border-b-2 border-s-2',
  'bottom-0 end-0 border-b-2 border-e-2',
]

export function CropFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('relative p-3', className)}>
      {corners.map((c) => (
        <span key={c} aria-hidden="true" className={cn('pointer-events-none absolute size-5 border-primary', c)} />
      ))}
      {children}
    </div>
  )
}
