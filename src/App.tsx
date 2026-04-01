import html2canvas from 'html2canvas'
import { useRef, useState } from 'react'
import { PostPreview } from './components/PostPreview'
import { UploadForm } from './components/UploadForm'

export type ThemeName = 'light' | 'dark' | 'news'
export type VariantName = 'standard' | 'noSubheading'

export interface PostData {
  pageName: string
  signature: string
  heading: string
  caption: string
  fontSize: number
  theme: ThemeName
  variant: VariantName
  backgroundImage?: string
  profileImage?: string
}

interface FormErrors {
  heading?: string
  backgroundImage?: string
  caption?: string
}

const FIXED_PAGE_NAME = 'NEPALI REALITY CHECK'
const FIXED_SIGNATURE = 'Truth. Fact. Awareness.'
const FIXED_PROFILE_IMAGE = '/page-profile.png'

const DEFAULT_POST: PostData = {
  pageName: FIXED_PAGE_NAME,
  signature: FIXED_SIGNATURE,
  heading: '',
  caption: '',
  fontSize: 34,
  theme: 'light',
  variant: 'standard',
  profileImage: FIXED_PROFILE_IMAGE,
}

const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']

const isValidImageUrl = (value: string) => {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

const waitForPreviewAssets = async (container: HTMLElement) => {
  // Ensure web fonts are ready before rasterizing to avoid text layout shifts.
  if ('fonts' in document) {
    await (document as Document & { fonts: FontFaceSet }).fonts.ready
  }

  const imageElements = Array.from(container.querySelectorAll('img'))
  await Promise.all(
    imageElements.map(async (img) => {
      if (img.complete) {
        return
      }

      if ('decode' in img) {
        try {
          await img.decode()
          return
        } catch {
          // Fall back to load/error events.
        }
      }

      await new Promise<void>((resolve) => {
        const finish = () => resolve()
        img.addEventListener('load', finish, { once: true })
        img.addEventListener('error', finish, { once: true })
      })
    }),
  )
}

function App() {
  const [postData, setPostData] = useState<PostData>(DEFAULT_POST)
  const [errors, setErrors] = useState<FormErrors>({})
  const [downloadError, setDownloadError] = useState('')
  const [isDownloading, setIsDownloading] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)

  const updateField = <K extends keyof PostData>(key: K, value: PostData[K]) => {
    if (key === 'pageName' || key === 'signature' || key === 'profileImage') {
      return
    }

    setPostData((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
    setDownloadError('')
  }

  const handleImageUpload = (field: 'backgroundImage', file: File | null) => {
    if (!file) {
      updateField(field, undefined)
      return
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, [field]: 'Upload PNG, JPG, or WEBP only.' }))
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      updateField(field, String(reader.result || ''))
    }
    reader.readAsDataURL(file)
  }

  const handleImageUrlUpload = (field: 'backgroundImage', imageUrl: string) => {
    const trimmedUrl = imageUrl.trim()

    if (!trimmedUrl) {
      updateField(field, undefined)
      return
    }

    if (!isValidImageUrl(trimmedUrl)) {
      setErrors((prev) => ({ ...prev, [field]: 'Provide a valid image URL (http/https).' }))
      return
    }

    updateField(field, trimmedUrl)
  }

  const validateForDownload = (): boolean => {
    const nextErrors: FormErrors = {}
    const captionWords = postData.caption.trim().split(/\s+/).filter(Boolean)

    if (!postData.heading.trim()) {
      nextErrors.heading = 'News Heading is required.'
    }
    if (!postData.backgroundImage) {
      nextErrors.backgroundImage = 'Background image is required.'
    }

    if (postData.variant === 'standard') {
      if (captionWords.length === 0) {
        nextErrors.caption = 'News content is required (subheading template).'
      } else if (captionWords.length > 30) {
        nextErrors.caption = 'News content must be 30 words or fewer.'
      }
    } else if (captionWords.length > 30) {
      nextErrors.caption = 'News content must be 30 words or fewer.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const downloadAsImage = async () => {
    if (!previewRef.current || !validateForDownload()) {
      setDownloadError('Please fix validation errors before download.')
      return
    }

    try {
      setIsDownloading(true)
      await waitForPreviewAssets(previewRef.current)
      const rect = previewRef.current.getBoundingClientRect()

      const canvas = await html2canvas(previewRef.current, {
        backgroundColor: null,
        scale: window.devicePixelRatio || 1,
        useCORS: true,
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        windowWidth: Math.round(window.innerWidth),
        windowHeight: Math.round(window.innerHeight),
        scrollX: -window.scrollX,
        scrollY: -window.scrollY,
      })

      const link = document.createElement('a')
      link.download = `${postData.pageName.trim() || 'facebook'}-post-image.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch {
      setDownloadError('Failed to export image. Try another image file and retry.')
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <main className="min-h-screen bg-app-gradient px-4 py-8 sm:px-8">
      <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[420px_1fr]">
        <UploadForm
          data={postData}
          errors={errors}
          onFieldChange={updateField}
          onImageUpload={handleImageUpload}
          onImageUrlUpload={handleImageUrlUpload}
          onDownload={downloadAsImage}
          isDownloading={isDownloading}
          downloadError={downloadError}
        />

        <section aria-label="Post preview" className="flex items-start justify-center lg:justify-end">
          <PostPreview ref={previewRef} data={postData} />
        </section>
      </div>
    </main>
  )
}

export default App
