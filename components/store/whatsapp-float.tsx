import { MessageCircle } from 'lucide-react'
import { whatsappLink } from '@/lib/format'

export function WhatsappFloat({ number, label, text }: { number: string; label: string; text: string }) {
  return (
    <a
      href={whatsappLink(number, text)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="fixed bottom-5 end-5 z-50 flex size-14 items-center justify-center rounded-full bg-success text-success-foreground shadow-lg transition-transform hover:scale-105 focus-visible:ring-4 focus-visible:ring-ring/50 print:hidden"
    >
      <MessageCircle className="size-7" aria-hidden="true" />
    </a>
  )
}
