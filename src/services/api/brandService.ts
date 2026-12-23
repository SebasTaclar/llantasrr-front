import { apiClient, type ApiResponse } from './apiConfig'
import type {
  Brand,
  CreateBrandRequest,
  CreateBrandResponse,
  GetBrandsResponse,
} from '@/types/BrandType'

class BrandService {
  /**
   * Obtiene todas las marcas (público)
   */
  async getBrands(): Promise<ApiResponse<GetBrandsResponse>> {
    try {
      console.log('🌐 [brandService] Llamando GET /brands')
      const result = await apiClient.get<GetBrandsResponse>('/brands')
      console.log('📥 [brandService] Respuesta recibida:', result)
      return result
    } catch (error) {
      console.error('❌ [brandService] Error fetching brands:', error)
      throw error
    }
  }

  /**
   * Obtiene una marca por ID (público)
   */
  async getBrandById(id: number): Promise<ApiResponse<Brand>> {
    try {
      const result = await apiClient.get<Brand>(`/brands/${id}`)
      return result
    } catch (error) {
      console.error('❌ [brandService] Error fetching brand by ID:', error)
      throw error
    }
  }

  /**
   * Crea una marca (requiere JWT)
   */
  async createBrand(brandData: CreateBrandRequest): Promise<ApiResponse<CreateBrandResponse>> {
    try {
      const result = await apiClient.post<CreateBrandResponse>('/brands', brandData)
      return result
    } catch (error) {
      console.error('❌ [brandService] Error creating brand:', error)
      throw error
    }
  }

  /**
   * Actualiza una marca (requiere JWT)
   */
  async updateBrand(
    id: number,
    brandData: Partial<CreateBrandRequest>,
  ): Promise<ApiResponse<Brand>> {
    try {
      const result = await apiClient.put<Brand>(`/brands/${id}`, brandData)
      return result
    } catch (error) {
      console.error('❌ [brandService] Error updating brand:', error)
      throw error
    }
  }

  /**
   * Elimina una marca (requiere JWT)
   */
  async deleteBrand(id: number): Promise<ApiResponse<{ message: string }>> {
    try {
      const result = await apiClient.delete<{ message: string }>(`/brands/${id}`)
      return result
    } catch (error) {
      console.error('❌ [brandService] Error deleting brand:', error)
      throw error
    }
  }
}

// Instancia singleton del servicio de marcas
export const brandService = new BrandService()
