import { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import type { Product } from '../types/catalog'
import { formatCurrency } from '../utils/money'
import { getImageUrl } from '../utils/imageUrl'

interface Props {
  products: Product[]
  title?: string
}

const ProductCarousel = ({ products, title = 'Productos Destacados' }: Props) => {
  const navigate = useNavigate()
  const [startIndex, setStartIndex] = useState(0)
  const itemsPerView = 4 // Número de productos visibles a la vez

  if (products.length === 0) {
    return null
  }

  const maxIndex = Math.max(0, products.length - itemsPerView)
  const visibleProducts = products.slice(startIndex, startIndex + itemsPerView)

  const handlePrev = () => {
    setStartIndex((prev) => Math.max(0, prev - 1))
  }

  const handleNext = () => {
    setStartIndex((prev) => Math.min(maxIndex, prev + 1))
  }

  const canGoPrev = startIndex > 0
  const canGoNext = startIndex < maxIndex

  return (
    <Stack spacing={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4" sx={{ fontFamily: "var(--font-title)" }}>
          {title}
        </Typography>
        <Stack direction="row" spacing={1}>
          <IconButton
            onClick={handlePrev}
            disabled={!canGoPrev}
            sx={{
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': {
                bgcolor: 'action.hover',
              },
              '&:disabled': {
                opacity: 0.3,
              },
            }}
          >
            <ChevronLeftIcon />
          </IconButton>
          <IconButton
            onClick={handleNext}
            disabled={!canGoNext}
            sx={{
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': {
                bgcolor: 'action.hover',
              },
              '&:disabled': {
                opacity: 0.3,
              },
            }}
          >
            <ChevronRightIcon />
          </IconButton>
        </Stack>
      </Stack>

      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(1, 1fr)',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(4, 1fr)',
            },
            gap: 3,
            transition: 'transform 0.3s ease',
          }}
        >
          {visibleProducts.map((product) => {
            const image = getImageUrl(
              product.image_principal || product.images.find((img) => img.is_main)?.image || product.images[0]?.image
            )

            return (
              <Card
                key={product.id}
                elevation={0}
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  bgcolor: 'background.paper',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  '&:hover': {
                    transform: { md: 'translateY(-4px)' },
                    boxShadow: { md: '0 16px 32px rgba(26,26,26,0.08)' },
                  },
                }}
              >
                <CardActionArea onClick={() => navigate(`/p/${product.slug}`)}>
                  <Box
                    sx={{
                      position: 'relative',
                      pt: '133.33%',
                      overflow: 'hidden',
                      bgcolor: 'grey.100',
                    }}
                  >
                    <Box
                      component="img"
                      src={image}
                      alt={product.name}
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.3s ease',
                        '&:hover': {
                          transform: 'scale(1.05)',
                        },
                      }}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.src = 'https://images.unsplash.com/photo-1522040806052-af6e13d3889f?auto=format&fit=crop&w=800&q=80'
                      }}
                    />
                  </Box>
                  <CardContent sx={{ p: 2.5 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        color: 'text.secondary',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        fontSize: '0.7rem',
                      }}
                    >
                      {product.stock > 0 ? 'Disponible' : 'Agotado'}
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{
                        mt: 0.5,
                        mb: 1,
                        display: '-webkit-box',
                        overflow: 'hidden',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        fontSize: '1rem',
                        lineHeight: 1.3,
                      }}
                    >
                      {product.name}
                    </Typography>
                    <Typography variant="h6" sx={{ color: '#C8A878', fontWeight: 600, fontSize: '1.1rem' }}>
                      {formatCurrency(product.price)}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            )
          })}
        </Box>
      </Box>

      {products.length > itemsPerView && (
        <Stack direction="row" justifyContent="center" spacing={1} sx={{ mt: 2 }}>
          {Array.from({ length: Math.ceil(products.length / itemsPerView) }).map((_, index) => (
            <Box
              key={index}
              onClick={() => setStartIndex(index * itemsPerView)}
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: startIndex === index * itemsPerView ? '#C8A878' : 'grey.300',
                cursor: 'pointer',
                transition: 'background-color 0.2s',
                '&:hover': {
                  bgcolor: startIndex === index * itemsPerView ? '#C8A878' : 'grey.400',
                },
              }}
            />
          ))}
        </Stack>
      )}
    </Stack>
  )
}

export default ProductCarousel

