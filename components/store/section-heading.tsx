export function SectionHeading({ id, title, subtitle }: { id: string; title: string; subtitle?: string }) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <h2 id={id} className="text-balance text-2xl font-extrabold tracking-tight md:text-3xl">
        {title}
      </h2>
      {subtitle && <p className="text-pretty leading-relaxed text-muted-foreground">{subtitle}</p>}
    </div>
  )
}
