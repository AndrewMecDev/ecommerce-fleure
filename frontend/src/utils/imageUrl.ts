/**
 * Construye la URL completa de una imagen del backend
 * @param imagePath - Ruta relativa de la imagen (ej: /media/products/image.jpg)
 * @returns URL completa de la imagen
 */
export const getImageUrl = (imagePath: string | null | undefined): string => {
  if (!imagePath) {
    return 'https://images.unsplash.com/photo-1522040806052-af6e13d3889f?auto=format&fit=crop&w=800&q=80'
  }

  // Si ya es una URL completa, retornarla tal cual
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }

  // Construir URL completa usando la base URL del API
  const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
  
  // Si la ruta ya empieza con /media, solo agregar el baseURL
  if (imagePath.startsWith('/media/')) {
    return `${baseURL}${imagePath}`
  }

  // Si no empieza con /, agregarlo
  const normalizedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`
  return `${baseURL}${normalizedPath}`
}

