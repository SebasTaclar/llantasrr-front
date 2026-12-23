// Tipos para marcas
export interface Brand {
  id: string
  name: string
  description?: string
  logoUrl?: string
  createdAt?: Date
  updatedAt?: Date
}

export interface CreateBrandRequest {
  name: string
  description?: string
  logoUrl?: string
}

export interface CreateBrandResponse {
  id: number
  name: string
  description?: string | null
  logoUrl?: string | null
  createdAt?: string
  updatedAt?: string
}

// Respuesta de getBrands: array directo u objeto con metadata
export type GetBrandsResponse =
  | Array<CreateBrandResponse>
  | { count: number; brands: Array<CreateBrandResponse> }
