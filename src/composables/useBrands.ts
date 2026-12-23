import { ref, computed } from 'vue'
import { brandService } from '@/services/api'
import type { Brand, CreateBrandRequest } from '@/types/BrandType'

// Estado global de marcas (cargado desde el backend)
const brands = ref<Brand[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

// Normaliza cualquier forma entrante de marca al tipo Brand
function normalizeBrand(input: unknown): Brand {
  if (typeof input === 'object' && input !== null) {
    const anyBrand = input as Record<string, unknown>
    const id = anyBrand.id !== undefined ? String(anyBrand.id) : crypto.randomUUID()
    const name = String(anyBrand.name || '')
    const description =
      anyBrand.description !== null && anyBrand.description !== undefined
        ? String(anyBrand.description)
        : undefined
    const logoUrl =
      anyBrand.logoUrl !== null && anyBrand.logoUrl !== undefined
        ? String(anyBrand.logoUrl)
        : undefined
    const createdAtRaw = anyBrand.createdAt
    const updatedAtRaw = anyBrand.updatedAt
    return {
      id,
      name,
      description,
      logoUrl,
      createdAt: createdAtRaw ? new Date(String(createdAtRaw)) : undefined,
      updatedAt: updatedAtRaw ? new Date(String(updatedAtRaw)) : undefined,
    }
  }
  return {
    id: crypto.randomUUID(),
    name: '',
  }
}

export function useBrands() {
  // Cargar todas las marcas
  const loadBrands = async () => {
    loading.value = true
    error.value = null

    try {
      console.log('🔄 [loadBrands] Iniciando carga de marcas...')
      const response = await brandService.getBrands()

      if (response.success) {
        const raw = response.data as unknown
        let brandsToNormalize: unknown[] = []

        if (Array.isArray(raw)) {
          brandsToNormalize = raw
        } else if (raw && typeof raw === 'object' && 'brands' in raw) {
          const dataObj = raw as { brands?: unknown[] }
          if (Array.isArray(dataObj.brands)) {
            brandsToNormalize = dataObj.brands
          }
        }

        brands.value = brandsToNormalize.map(normalizeBrand)
        console.log('✅ [loadBrands] Marcas cargadas:', brands.value.length)
        return { success: true, data: response.data }
      } else {
        error.value = response.message
        console.error('❌ [loadBrands] Error del backend:', response.message)
        return { success: false, message: response.message }
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar marcas'
      error.value = errorMessage
      console.error('❌ [loadBrands] Excepción:', err)
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  // Crear una marca (requiere JWT)
  const createBrand = async (brandData: CreateBrandRequest) => {
    loading.value = true
    error.value = null

    try {
      const response = await brandService.createBrand(brandData)

      if (response.success) {
        const normalized = normalizeBrand(response.data)
        brands.value.push(normalized)
        return { success: true, data: normalized, message: response.message }
      } else {
        error.value = response.message
        return { success: false, message: response.message }
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear marca'
      error.value = errorMessage
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  // Actualizar una marca (requiere JWT)
  const updateBrand = async (id: number, brandData: Partial<CreateBrandRequest>) => {
    loading.value = true
    error.value = null

    try {
      const response = await brandService.updateBrand(id, brandData)

      if (response.success) {
        const normalized = normalizeBrand(response.data)
        const index = brands.value.findIndex((brand) => brand.id === String(id))
        if (index !== -1) brands.value[index] = normalized
        return { success: true, data: normalized, message: response.message }
      } else {
        error.value = response.message
        return { success: false, message: response.message }
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar marca'
      error.value = errorMessage
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  // Eliminar una marca (requiere JWT)
  const deleteBrand = async (id: number) => {
    loading.value = true
    error.value = null

    try {
      const response = await brandService.deleteBrand(id)

      if (response.success) {
        brands.value = brands.value.filter((brand) => brand.id !== String(id))
        return { success: true, message: response.message }
      } else {
        error.value = response.message
        return { success: false, message: response.message }
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar marca'
      error.value = errorMessage
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  // Obtener marca por ID
  const getBrandById = (id: number | string): Brand | undefined => {
    return brands.value.find((brand) => brand.id === String(id))
  }

  // Resolver nombre de marca a partir de brandId (o brandName directo)
  const resolveBrandName = (brandId?: number | null, brandName?: string | null): string => {
    if (brandName) return brandName
    if (brandId === undefined || brandId === null) return ''
    return brands.value.find((brand) => brand.id === String(brandId))?.name || ''
  }

  return {
    brands,
    loading,
    error,

    brandsCount: computed(() => brands.value.length),

    loadBrands,
    createBrand,
    updateBrand,
    deleteBrand,
    getBrandById,
    resolveBrandName,
  }
}
