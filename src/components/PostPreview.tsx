import { forwardRef, useState } from 'react'
import type { PostData } from '../App'

interface PostPreviewProps {
  data: PostData
}

const themeClassMap: Record<PostData['theme'], string> = {
  light: 'bg-[#f9eef3] text-slate-900',
  dark: 'bg-[#f0e9ff] text-slate-900',
  news: 'bg-[#fff1df] text-slate-900',
}

const headingToneMap: Record<PostData['theme'], string> = {
  light: 'text-white',
  dark: 'text-white',
  news: 'text-white',
}

const contentToneMap: Record<PostData['theme'], string> = {
  light: 'text-white',
  dark: 'text-white',
  news: 'text-white',
}

const footerToneMap: Record<PostData['theme'], string> = {
  light: 'text-slate-900',
  dark: 'text-slate-900',
  news: 'text-slate-900',
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-white">
      <path d="M13.135 22v-8.828h2.966l.444-3.444h-3.41V7.53c0-.997.277-1.676 1.707-1.676h1.823V2.773c-.315-.043-1.394-.136-2.651-.136-2.624 0-4.42 1.602-4.42 4.543v2.548H6.626v3.444h2.968V22h3.541z" />
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-white">
      <path d="M7.75 2C4.57 2 2 4.57 2 7.75v8.5C2 19.43 4.57 22 7.75 22h8.5C19.43 22 22 19.43 22 16.25v-8.5C22 4.57 19.43 2 16.25 2h-8.5zm0 1.8h8.5c2.18 0 3.95 1.77 3.95 3.95v8.5c0 2.18-1.77 3.95-3.95 3.95h-8.5A3.95 3.95 0 0 1 3.8 16.25v-8.5c0-2.18 1.77-3.95 3.95-3.95zm9.75 1.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 6.86A5.14 5.14 0 1 0 12 17.14 5.14 5.14 0 0 0 12 6.86zm0 1.8A3.34 3.34 0 1 1 12 15.34 3.34 3.34 0 0 1 12 8.66z" />
    </svg>
  )
}

export const PostPreview = forwardRef<HTMLDivElement, PostPreviewProps>(({ data }, ref) => {
  const wordList = data.caption.trim().split(/\s+/).filter(Boolean)
  const limitedContent = wordList.slice(0, 30).join(' ')
  const [failedImageUrl, setFailedImageUrl] = useState('')
  const [failedProfileUrl, setFailedProfileUrl] = useState('')
  const imageLoadFailed = Boolean(data.backgroundImage && failedImageUrl === data.backgroundImage)
  const profileLoadFailed = Boolean(data.profileImage && failedProfileUrl === data.profileImage)
  const headingText = data.heading.trim() || 'News heading will appear here'
  const contentText = limitedContent || 'News content will appear here'
  const signatureText = data.signature.trim() || 'Truth. Fact. Awareness.'
  const avatarFallback = (data.pageName.trim().charAt(0) || 'N').toUpperCase()
  const headingFontSize = Math.min(Math.max(24, data.fontSize), 46)

  // Photo-only variant: image with footer (same size as standard template)
  if (data.variant === 'photoOnly') {
    return (
      <article ref={ref} className="w-full max-w-[560px] rounded-2xl bg-transparent p-2 shadow-[0_24px_56px_-24px_rgba(11,16,31,0.45)] sm:p-3">
        <div className={`relative aspect-[4/5] overflow-hidden rounded-2xl border border-slate-200/70 ${themeClassMap[data.theme]}`}>
          <div className="absolute inset-0 bg-[linear-gradient(145deg,#fde7ef_0%,#fcefdc_52%,#ece8ff_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_84%_8%,rgba(255,255,255,0.5),transparent_36%)]" />
          <div className="relative flex h-full min-h-0 flex-col">
            <div className="min-h-0 flex-1 overflow-hidden">
              {data.backgroundImage && !imageLoadFailed ? (
                <img
                  src={data.backgroundImage}
                  alt="Photo"
                  className="h-full w-full object-cover"
                  onLoad={() => setFailedImageUrl('')}
                  onError={() => setFailedImageUrl(data.backgroundImage || '')}
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center bg-slate-100 px-4 text-center text-sm font-medium text-slate-600">
                  <p>{imageLoadFailed ? 'Image could not be loaded from this web source.' : 'Upload photo'}</p>
                  <p className="mt-1 text-xs text-slate-500">Try another URL or upload file directly.</p>
                </div>
              )}
            </div>

            <footer className="mt-auto shrink-0 px-5 pb-6 sm:px-6 sm:pb-7">
              <div className="flex items-end justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-white/80 bg-slate-300 shadow-md">
                    {data.profileImage && !profileLoadFailed ? (
                      <img
                        src={data.profileImage}
                        alt="Page profile"
                        className="h-full w-full object-cover"
                        onLoad={() => setFailedProfileUrl('')}
                        onError={() => setFailedProfileUrl(data.profileImage || '')}
                      />
                    ) : (
                      <span className="text-sm font-bold text-slate-700">{avatarFallback}</span>
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className={`rounded-full border border-rose-300/70 bg-white/90 px-3 py-1 text-sm font-semibold uppercase tracking-wide shadow-md ${footerToneMap[data.theme]}`}>
                      {data.pageName}
                    </p>
                    <p className="mt-1 text-xs font-semibold italic leading-snug text-slate-700/90">{signatureText}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1877F2] shadow-sm">
                    <FacebookIcon />
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[linear-gradient(135deg,#f58529,#dd2a7b,#8134af,#515bd4)] shadow-sm">
                    <InstagramIcon />
                  </span>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article ref={ref} className="w-full max-w-[560px] rounded-2xl bg-transparent p-2 shadow-[0_24px_56px_-24px_rgba(11,16,31,0.45)] sm:p-3">
      <div className={`relative aspect-[4/5] overflow-hidden rounded-2xl border border-slate-200/70 ${themeClassMap[data.theme]}`}>
        <div className="absolute inset-0 bg-[linear-gradient(145deg,#fde7ef_0%,#fcefdc_52%,#ece8ff_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_84%_8%,rgba(255,255,255,0.5),transparent_36%)]" />
        <div className="relative flex h-full min-h-0 flex-col">
          <header className="relative border-b border-rose-200/80 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
            <div className="mb-2 inline-flex items-center overflow-hidden rounded-md border border-[#8f0d18]/60 text-[11px] font-bold uppercase tracking-[0.08em]">
              <span className="bg-[#8f0d18] px-2.5 py-1 text-white">Breaking</span>
              <span className="bg-[#f4cad0] px-2.5 py-1 text-[#8f0d18]">News</span>
            </div>
            <div className="rounded-xl border border-rose-300/70 bg-[#e24a5a] px-4 py-3 shadow-[0_12px_24px_-18px_rgba(130,20,35,0.8)]">
              <h2
                className={`whitespace-pre-line break-words font-display font-extrabold leading-[1.2] tracking-tight ${headingToneMap[data.theme]}`}
                style={{ fontSize: `${headingFontSize}px` }}
              >
                {headingText}
              </h2>
            </div>
          </header>

          <div className="min-h-0 flex-1 px-5 pb-3 pt-4 sm:px-6">
            <div className="h-full min-h-[210px] overflow-hidden rounded-xl border border-rose-100/90 bg-slate-100 shadow-[0_14px_28px_-16px_rgba(85,50,60,0.45)]">
              {data.backgroundImage && !imageLoadFailed ? (
                <img
                  src={data.backgroundImage}
                  alt="News"
                  className="h-full w-full object-cover"
                  onLoad={() => setFailedImageUrl('')}
                  onError={() => setFailedImageUrl(data.backgroundImage || '')}
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center px-4 text-center text-sm font-medium text-slate-600">
                  <p>{imageLoadFailed ? 'Image could not be loaded from this web source.' : 'Upload main photo'}</p>
                  <p className="mt-1 text-xs text-slate-500">Try another URL or upload file directly.</p>
                </div>
              )}
            </div>
          </div>

          {data.variant === 'noSubheading' ? null : null}

          <footer className="mt-auto shrink-0 px-5 pb-6 sm:px-6 sm:pb-7">
            <div className="flex items-end justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-white/80 bg-slate-300 shadow-md">
                  {data.profileImage && !profileLoadFailed ? (
                    <img
                      src={data.profileImage}
                      alt="Page profile"
                      className="h-full w-full object-cover"
                      onLoad={() => setFailedProfileUrl('')}
                      onError={() => setFailedProfileUrl(data.profileImage || '')}
                    />
                  ) : (
                    <span className="text-sm font-bold text-slate-700">{avatarFallback}</span>
                  )}
                </span>
                <div className="min-w-0">
                  <p className={`rounded-full border border-rose-300/70 bg-white/90 px-3 py-1 text-sm font-semibold uppercase tracking-wide shadow-md ${footerToneMap[data.theme]}`}>
                    {data.pageName}
                  </p>
                  <p className="mt-1 text-xs font-semibold italic leading-snug text-slate-700/90">{signatureText}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1877F2] shadow-sm">
                <FacebookIcon />
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[linear-gradient(135deg,#f58529,#dd2a7b,#8134af,#515bd4)] shadow-sm">
                <InstagramIcon />
              </span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </article>
  )
})

PostPreview.displayName = 'PostPreview'
