import Image from 'next/image'
import { cn } from '@/lib/utils'

type Props = {
  src: string | null | undefined
  alt: string
  sizes: string
  className?: string
  priority?: boolean
}

function isOptimizable(src: string) {
  return src.startsWith('/') || /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(src)
}

export function SmartImage({ src, alt, sizes, className, priority }: Props) {
  if (!src) {
    return <div className={cn('absolute inset-0 bg-muted', className)} aria-hidden="true" />
  }
  if (isOptimizable(src)) {
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn('object-cover', className)} />
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} className={cn('absolute inset-0 size-full object-cover', className)} />
  )
}
