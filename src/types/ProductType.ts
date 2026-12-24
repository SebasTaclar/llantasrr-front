// Datos técnicos adicionales de la llanta (extraData del backend)
export interface ProductExtraData {
  propiedad?: string
  rin?: string
  diseno?: string
  ancho?: number
  diametro?: number
  profundidad?: number
  indiceCv?: string
  lonas?: number
  subcategoria?: string
  cargaSencilla?: string
  cargaDual?: string | null
}

// Tipo de producto interno del frontend
export type Product = {
  id: string
  name: string
  description: string
  codigo?: string
  stock?: number
  precioIvaIncluido: number
  precioPromocionalIvaIncluido?: number
  precioVenta?: number
  images: string[]
  category: string // categoryId como string para consistencia interna
  categoryName?: string
  status: 'available' | 'out-of-stock' | 'coming-soon'
  colors?: string[]
  tireMeasure?: string
  tireRim?: string
  extraData?: ProductExtraData
  brandId?: number
  brandName?: string
  isShowcase?: boolean
  showcaseImage?: string
  createdAt: Date
  updatedAt?: Date
}

// Helpers de precio: promocional > precioVenta > precioIvaIncluido
type PriceFields = Pick<
  Product,
  'precioIvaIncluido' | 'precioPromocionalIvaIncluido' | 'precioVenta'
>

export const precioActual = (product: PriceFields): number => {
  const promo = product.precioPromocionalIvaIncluido
  if (promo && promo > 0) return promo
  const venta = product.precioVenta
  if (venta && venta > 0) return venta
  return product.precioIvaIncluido
}

export const precioAnterior = (product: PriceFields): number | undefined => {
  const base = Math.max(product.precioIvaIncluido, product.precioVenta || 0)
  const actual = precioActual(product)
  return base > actual ? base : undefined
}

export const descuentoPercent = (product: PriceFields): number => {
  const antes = precioAnterior(product)
  if (!antes) return 0
  return Math.round(((antes - precioActual(product)) / antes) * 100)
}

type TireFields = Pick<Product, 'name' | 'description'> & {
  extraData?: ProductExtraData | string | null
}

const normalizeText = (value: string): string =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const NON_TIRE_PROPIEDADES = [
  'filtros',
  'aceites',
  'accesorios',
  'reencauche',
  'servicios tecnicentro',
]

export const isTireProduct = (product: TireFields): boolean => {
  let ed = product.extraData
  if (typeof ed === 'string') {
    try {
      ed = JSON.parse(ed) as ProductExtraData
    } catch {
      ed = undefined
    }
  }
  if (!ed) return false

  const propiedad = normalizeText(String(ed.propiedad || ''))
  if (propiedad && !NON_TIRE_PROPIEDADES.includes(propiedad)) return true

  const hasTireSize =
    Number(ed.ancho) > 0 &&
    Boolean(ed.indiceCv) &&
    (Boolean(ed.rin) || Boolean(ed.diseno))
  return hasTireSize
}

export const sortTiresFirst = <T extends TireFields>(items: T[]): T[] => {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const aIsTire = isTireProduct(a.item) ? 0 : 1
      const bIsTire = isTireProduct(b.item) ? 0 : 1
      return aIsTire - bIsTire || a.index - b.index
    })
    .map(({ item }) => item)
}

// Request para crear producto (lo que enviamos al backend)
export interface CreateProductRequest {
  name: string
  description: string
  codigo?: string
  stock?: number
  precioIvaIncluido: number
  precioPromocionalIvaIncluido?: number
  precioVenta?: number
  images: string[]
  categoryId: number // Backend espera number
  brandId?: number
  status?: 'available' | 'out-of-stock' | 'coming-soon'
  colors?: string[]
  tireMeasure?: string
  tireRim?: string
  extraData?: ProductExtraData
  isShowcase?: boolean
  showcaseImage?: string
}

// Request para actualizar producto (todos los campos opcionales)
export interface UpdateProductRequest {
  name?: string
  description?: string
  codigo?: string
  stock?: number
  precioIvaIncluido?: number
  precioPromocionalIvaIncluido?: number | null
  precioVenta?: number | null
  images?: string[]
  categoryId?: number
  brandId?: number | null
  status?: 'available' | 'out-of-stock' | 'coming-soon'
  colors?: string[]
  tireMeasure?: string
  tireRim?: string
  extraData?: ProductExtraData
  isShowcase?: boolean
  showcaseImage?: string
}

// Response del backend al crear/obtener un producto
export interface CreateProductResponse {
  id: number
  name: string
  description: string
  codigo?: string
  stock?: number
  precioIvaIncluido: number // Backend puede devolver string si es Decimal
  precioPromocionalIvaIncluido?: number | null
  precioVenta?: number | null
  images: string // JSON string del backend
  categoryId: number
  category?: { id: number; name: string; description?: string } | null
  brandId?: number | null
  brandName?: string | null
  brand?: { id: number; name: string; description?: string; logoUrl?: string } | null
  status: string
  colors?: string // JSON string del backend
  tireMeasure?: string
  tireRim?: string
  extraData?: ProductExtraData | string // Puede venir como JSON string
  isShowcase: boolean
  showcaseImage?: string
  createdAt: string // ISO 8601
  updatedAt: string // ISO 8601
}

// Tipo para la respuesta de getProducts que puede venir en dos formatos:
// 1. Array directo: Product[]
// 2. Objeto con metadata: { count: number, products: Product[] }
export type GetProductsResponse =
  | Array<CreateProductResponse>
  | { count: number; products: Array<CreateProductResponse> }
