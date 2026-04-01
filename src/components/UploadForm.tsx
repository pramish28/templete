import { useRef, useState } from 'react'
import type { PostData, ThemeName } from '../App'

interface FormErrors {
  heading?: string
  backgroundImage?: string
  caption?: string
}

interface UploadFormProps {
  data: PostData
  errors: FormErrors
  isDownloading: boolean
  downloadError: string
  onFieldChange: <K extends keyof PostData>(key: K, value: PostData[K]) => void
  onImageUpload: (field: 'backgroundImage', file: File | null) => void
  onImageUrlUpload: (field: 'backgroundImage', imageUrl: string) => void
  onDownload: () => void
}

interface UploadDropzoneProps {
  field: 'backgroundImage'
  title: string
  placeholder: string
  previewClassName: string
  imageSrc?: string
  error?: string
  onUpload: (field: 'backgroundImage', file: File | null) => void
  onUploadUrl: (field: 'backgroundImage', imageUrl: string) => void
}

const themes: { label: string; value: ThemeName }[] = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
  { label: 'News', value: 'news' },
]

function UploadDropzone({
  field,
  title,
  placeholder,
  previewClassName,
  imageSrc,
  error,
  onUpload,
  onUploadUrl,
}: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [imageUrl, setImageUrl] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const processFiles = (files: FileList | null) => {
    const file = files?.[0] ?? null
    onUpload(field, file)
  }

  const extractImageUrlFromHtml = (html: string): string => {
    const match = html.match(/<img[^>]+src=["']([^"']+)["']/i)
    return match?.[1] ?? ''
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setIsDragging(false)

          if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
            processFiles(event.dataTransfer.files)
            return
          }

          const uri = event.dataTransfer.getData('text/uri-list').trim()
          const plainText = event.dataTransfer.getData('text/plain').trim()
          const html = event.dataTransfer.getData('text/html')
          const htmlImage = extractImageUrlFromHtml(html)
          const droppedUrl = uri || htmlImage || plainText

          if (droppedUrl) {
            onUploadUrl(field, droppedUrl)
          }
        }}
        className={`w-full overflow-hidden rounded-xl border-2 border-dashed bg-white p-4 text-left transition ${
          isDragging ? 'border-blue-500 shadow-md' : 'border-slate-300 hover:border-blue-400'
        } ${error ? 'border-red-500' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="hidden"
          onChange={(event) => processFiles(event.target.files)}
        />

        {imageSrc ? (
          <img src={imageSrc} alt={`${title} preview`} className={previewClassName} />
        ) : (
          <div className="flex h-24 flex-col items-center justify-center gap-1 text-center text-sm text-slate-500 sm:h-28">
            <span className="font-medium text-slate-700">{placeholder}</span>
            <span>or click to browse</span>
          </div>
        )}
      </button>

      <div className="flex gap-2">
        <input
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
          placeholder="Paste image URL from web"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={() => {
            onUploadUrl(field, imageUrl)
            setImageUrl('')
          }}
          className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700"
        >
          Use URL
        </button>
      </div>

      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  )
}

export function UploadForm({
  data,
  errors,
  isDownloading,
  downloadError,
  onFieldChange,
  onImageUpload,
  onImageUrlUpload,
  onDownload,
}: UploadFormProps) {
  const captionWordCount = data.caption.trim().split(/\s+/).filter(Boolean).length

  return (
    <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-[0_22px_42px_-26px_rgba(15,23,42,0.55)] backdrop-blur sm:p-6">
      <h1 className="font-display text-2xl font-bold text-slate-900">Facebook Post Image Generator</h1>
      <p className="mt-1 text-sm text-slate-600">Facebook size layout: heading top, photo middle, subheading below.</p>
      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-blue-700">News content limit: 30 words</p>
      <p className="mt-1 text-xs text-slate-500">You can drag an image directly from a website or paste an image URL. Download is optional.</p>

      <div className="mt-6 space-y-4">
        <UploadDropzone
          field="backgroundImage"
          title="Main Photo (Middle Section)"
          placeholder="Drag and drop main photo here"
          previewClassName="h-36 w-full rounded-lg object-cover"
          imageSrc={data.backgroundImage}
          error={errors.backgroundImage}
          onUpload={onImageUpload}
          onUploadUrl={onImageUrlUpload}
        />

        <label className="block space-y-1">
          <span className="text-sm font-semibold text-slate-700">Template Style</span>
          <select
            value={data.variant}
            onChange={(event) => onFieldChange('variant', event.target.value as any)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none transition focus:ring-2 focus:ring-blue-500"
          >
            <option value="standard">Standard (heading + subheading)</option>
            <option value="noSubheading">No subheading (below photo removed)</option>
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-semibold text-slate-700">News Heading (Top)</span>
          <textarea
            value={data.heading}
            onChange={(event) => onFieldChange('heading', event.target.value)}
            rows={3}
            className={`w-full resize-none rounded-lg border px-3 py-2 outline-none transition focus:ring-2 focus:ring-blue-500 ${
              errors.heading ? 'border-red-500' : 'border-slate-300'
            }`}
            placeholder="Write your news heading"
          />
          {errors.heading ? <p className="text-xs font-medium text-red-600">{errors.heading}</p> : null}
        </label>

        {data.variant === 'standard' ? (
          <label className="block space-y-1">
            <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
              <span>Subheading (Below Photo)</span>
              <span className={`${captionWordCount > 30 ? 'text-red-600' : 'text-slate-500'}`}>{captionWordCount}/30 words</span>
            </div>
            <textarea
              value={data.caption}
              onChange={(event) => onFieldChange('caption', event.target.value)}
              rows={2}
              className={`w-full resize-none rounded-lg border px-3 py-2 outline-none transition focus:ring-2 focus:ring-blue-500 ${
                errors.caption ? 'border-red-500' : 'border-slate-300'
              }`}
              placeholder="Write up to 30 words"
            />
            {errors.caption ? <p className="text-xs font-medium text-red-600">{errors.caption}</p> : null}
          </label>
        ) : (
          <p className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-600">
            No subheading mode: caption is hidden from preview.
          </p>
        )}

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
          <p className="font-semibold text-slate-800">Fixed Page Identity</p>
          <p className="mt-1">Profile name: <span className="font-semibold">{data.pageName}</span></p>
          <p>Signature: <span className="font-semibold">{data.signature}</span></p>
          <p className="text-xs text-slate-500">Profile logo is fixed to the configured template image.</p>
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-semibold text-slate-700">Theme</span>
          <select
            value={data.theme}
            onChange={(event) => onFieldChange('theme', event.target.value as ThemeName)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none transition focus:ring-2 focus:ring-blue-500"
          >
            {themes.map((theme) => (
              <option key={theme.value} value={theme.value}>
                {theme.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
            <span>Heading Font Size</span>
            <span>{data.fontSize}px</span>
          </div>
          <input
            type="range"
            min={24}
            max={58}
            value={data.fontSize}
            onChange={(event) => onFieldChange('fontSize', Number(event.target.value))}
            className="w-full accent-blue-600"
          />
        </label>

        <button
          type="button"
          onClick={onDownload}
          disabled={isDownloading}
          className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
        >
          {isDownloading ? 'Generating PNG...' : 'Download as Image'}
        </button>

        {downloadError ? <p className="text-sm font-medium text-red-600">{downloadError}</p> : null}
      </div>
    </section>
  )
}
