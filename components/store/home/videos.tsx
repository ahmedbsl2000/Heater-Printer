'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Play } from 'lucide-react'
import { SmartImage } from '@/components/store/smart-image'
import { useLang } from '@/components/providers/lang-provider'
import type { Video } from '@/lib/types'

function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)
  return m?.[1] ?? null
}

function embedUrl(video: Video) {
  if (video.platform === 'youtube') {
    const id = youtubeId(video.video_url)
    return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : null
  }
  if (video.platform === 'tiktok') {
    const id = video.video_url.match(/video\/(\d+)/)?.[1]
    return id ? `https://www.tiktok.com/embed/v2/${id}` : null
  }
  if (video.platform === 'instagram') {
    const base = video.video_url.split('?')[0].replace(/\/$/, '')
    return `${base}/embed`
  }
  return null
}

function thumbnailFor(video: Video) {
  if (video.thumbnail_url) return video.thumbnail_url
  if (video.platform === 'youtube') {
    const id = youtubeId(video.video_url)
    if (id) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
  }
  return null
}

function VideoCard({ video }: { video: Video }) {
  const { t, lang } = useLang()
  const [playing, setPlaying] = useState(false)
  const title = lang === 'ar' ? video.title_ar : video.title_fr
  const vertical = video.platform === 'tiktok' || video.platform === 'instagram'
  const src = embedUrl(video)
  const thumb = thumbnailFor(video)

  return (
    <li className="flex flex-col gap-3">
      <div className={`relative overflow-hidden rounded-xl bg-foreground ${vertical ? 'aspect-[9/16]' : 'aspect-video'}`}>
        {playing ? (
          video.platform === 'mp4' ? (
            <video src={video.video_url} controls autoPlay playsInline className="absolute inset-0 size-full object-contain">
              <track kind="captions" />
            </video>
          ) : src ? (
            <iframe
              src={src}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              loading="lazy"
              className="absolute inset-0 size-full border-0"
            />
          ) : (
            <a href={video.video_url} target="_blank" rel="noopener noreferrer" className="absolute inset-0 flex items-center justify-center text-background underline">
              {title}
            </a>
          )
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label={`${t.videos.play}: ${title}`}>
            {thumb ? (
              <SmartImage src={thumb} alt="" sizes="(min-width: 768px) 33vw, 100vw" className="opacity-90" />
            ) : (
              <Image src="/images/workshop.png" alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover opacity-80" />
            )}
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
                <Play className="size-7 fill-current" aria-hidden="true" />
              </span>
            </span>
          </button>
        )}
      </div>
      <h3 className="font-bold leading-snug">{title}</h3>
    </li>
  )
}

export function Videos({ videos }: { videos: Video[] }) {
  const { t } = useLang()
  return (
    <section id="videos" aria-labelledby="videos-title" className="scroll-mt-20 border-y border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id="videos-title" className="text-balance text-2xl font-extrabold tracking-tight md:text-3xl">
            {t.videos.title}
          </h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">{t.videos.subtitle}</p>
        </div>
        {videos.length === 0 ? (
          <div className="flex flex-col items-center gap-5 overflow-hidden rounded-xl border border-border bg-background md:flex-row">
            <div className="relative aspect-video w-full md:w-1/2">
              <Image src="/images/workshop.png" alt="ورشة الطباعة الحرارية — Atelier d'impression" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <p className="p-6 leading-relaxed text-muted-foreground md:w-1/2">{t.videos.empty}</p>
          </div>
        ) : (
          <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
