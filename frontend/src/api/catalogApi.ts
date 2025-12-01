import type { AxiosRequestConfig } from 'axios'
import httpClient from './httpClient'
import type {
  Cart,
  Category,
  Order,
  OrderPayload,
  Product,
  SiteConfig,
} from '../types/catalog'


// Tipo genérico para respuestas paginadas de DRF
type PaginatedResponse<T> = {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

interface ApplyCouponResponse {
  code: string
  type: 'PERCENT' | 'FIXED'
  value: string
  min_order_amount: string
  discount: string
  subtotal: string
}

// Helper para usar tanto respuestas paginadas como listas simples
const unwrapPaginated = <T>(data: PaginatedResponse<T> | T[]): T[] => {
  if (Array.isArray(data)) return data
  return data.results ?? []
}

// =======================
// SITE CONFIG
// =======================

export const getSiteConfig = async (): Promise<SiteConfig> => {
  const { data } = await httpClient.get<SiteConfig>('/site-config/')
  return data
}

// =======================
// CATEGORÍAS
// =======================

export const getCategories = async (): Promise<Category[]> => {
  const { data } = await httpClient.get<PaginatedResponse<Category> | Category[]>('/categories/')
  return unwrapPaginated(data)
}

export const getCategoryBySlug = async (slug: string): Promise<Category> => {
  const { data } = await httpClient.get<Category>(`/categories/${slug}/`)
  return data
}

export const getCategoryProducts = async (
  slug: string,
  config?: AxiosRequestConfig,
): Promise<Product[]> => {
  const { data } = await httpClient.get<PaginatedResponse<Product> | Product[]>(
    `/categories/${slug}/products/`,
    config,
  )
  return unwrapPaginated(data)
}

// =======================
// PRODUCTOS
// =======================

export const getProducts = async (
  config?: AxiosRequestConfig,
): Promise<Product[]> => {
  const { data } = await httpClient.get<PaginatedResponse<Product> | Product[]>(
    '/products/',
    config,
  )
  return unwrapPaginated(data)
}

export const getProductBySlug = async (slug: string): Promise<Product> => {
  const { data } = await httpClient.get<Product>(`/products/${slug}/`)
  return data
}

// =======================
// CONTACT REQUEST
// =======================

interface ContactPayload {
  name: string
  email?: string | null
  phone: string
  message: string
}

export const createContactRequest = async (payload: ContactPayload) => {
  const { data } = await httpClient.post('/contact-requests/', payload)
  return data
}

// =======================
// CARRITO
// =======================

interface CartItemPayload {
  id?: number
  product: number
  quantity: number
  unit_price_snapshot: string
}

export interface CartPayload {
  session_id: string | null
  status: 'OPEN' | 'CONVERTED' | 'ABANDONED'
  items?: CartItemPayload[]
}

export const createCart = async (payload: CartPayload): Promise<Cart> => {
  const { data } = await httpClient.post<Cart>('/carts/', payload)
  return data
}

export const getCart = async (cartId: number): Promise<Cart> => {
  const { data } = await httpClient.get<Cart>(`/carts/${cartId}/`)
  return data
}

export const updateCart = async (
  cartId: number,
  payload: CartPayload,
): Promise<Cart> => {
  const { data } = await httpClient.patch<Cart>(`/carts/${cartId}/`, payload)
  return data
}

// =======================
// ORDERS
// =======================

export const createOrder = async (payload: OrderPayload): Promise<Order> => {
  const { data } = await httpClient.post<Order>('/orders/', payload)
  return data
}

// =======================
// CUPONES
// =======================

export const applyCoupon = async (
  code: string,
  subtotal: number,
): Promise<ApplyCouponResponse> => {
  const { data } = await httpClient.post<ApplyCouponResponse>('/coupons/apply/', {
    code,
    subtotal: subtotal.toFixed(2),
  })
  return data
}

// =======================
// CARRITO USUARIO
// =======================

export const getCurrentUserCart = async (): Promise<Cart> => {
  const { data } = await httpClient.get<Cart>('/carts/current/')
  return data
}

export const mergeGuestCart = async (guestCartId: number): Promise<Cart> => {
  const { data } = await httpClient.post<Cart>('/carts/merge/', {
    guest_cart_id: guestCartId,
  })
  return data
}

// =======================
// CHAT BOT (GEMINI)
// =======================

interface ChatBotResponse {
  message: string
  success: boolean
  error?: string
}

export const askChatBot = async (message: string): Promise<string> => {
  try {
    const { data } = await httpClient.post<ChatBotResponse>('/chat/', {
      message,
    })
    // Si hay error en la respuesta pero status es 200
    if (data.error) {
      throw new Error(data.error)
    }
    return data.message || 'No pude generar una respuesta. Por favor, intenta nuevamente.'
  } catch (error: any) {
    console.error('Error en askChatBot:', error)
    
    // Mejorar el manejo de errores de red
    if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
      throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:8000')
    }
    
    // Si el error tiene un mensaje, usarlo
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message)
    }
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error)
    }
    
    // Si es un error de respuesta pero sin datos
    if (error.response) {
      throw new Error(`Error del servidor: ${error.response.status} ${error.response.statusText}`)
    }
    
    throw new Error('No se pudo conectar con el servidor. Verifica tu conexión.')
  }
}

// =======================
// CHAT BOT INTERPRET (GEMINI para actividades)
// =======================

export interface ChatInterpretation {
  action: 'search_products' | 'show_categories' | 'show_cart' | 'show_info' | 'none'
  search_query: string
  response_text: string
}

export const interpretChatAction = async (message: string): Promise<ChatInterpretation> => {
  try {
    const { data } = await httpClient.post<ChatInterpretation>('/chat/interpret/', {
      message,
    })
    return data
  } catch (error: any) {
    console.error('Error en interpretChatAction:', error)
    
    // Mejorar el manejo de errores de red
    if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
      throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté corriendo.')
    }
    
    // Si hay un error del servidor, lanzarlo para que se maneje arriba
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error)
    }
    
    // Fallback a acción por defecto solo si es un error menor
    return {
      action: 'none',
      search_query: '',
      response_text: 'No pude entender tu solicitud. ¿Podrías reformularla?'
    }
  }
}