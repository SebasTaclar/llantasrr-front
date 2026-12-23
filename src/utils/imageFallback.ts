export const FALLBACK_PRODUCT_IMAGE = '/images/logo.jpeg'

export const productImageSrc = (src?: string | null): string => {
  return src && src.trim().length > 0 ? src : FALLBACK_PRODUCT_IMAGE
}

export const onProductImageError = (event: Event): void => {
  const img = event.target as HTMLImageElement | null
  if (!img || img.dataset.fallbackApplied === '1') return
  img.dataset.fallbackApplied = '1'
  img.src = FALLBACK_PRODUCT_IMAGE
  img.classList.add('product-image-fallback')
}
