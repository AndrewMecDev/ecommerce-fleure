import { useState, useRef, useEffect } from 'react'
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  Stack,
  Avatar,
  Slide,
  Chip,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Tabs,
  Tab,
} from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import CloseIcon from '@mui/icons-material/Close'
import ChatIcon from '@mui/icons-material/Chat'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import VisibilityIcon from '@mui/icons-material/Visibility'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import SearchIcon from '@mui/icons-material/Search'
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer'
import { useChatBot } from '../context/ChatBotContext'
import { useNavigate } from 'react-router-dom'
import { getProducts, getCategories } from '../api/catalogApi'
import type { Product, Category } from '../types/catalog'
import { formatCurrency } from '../utils/money'
import { getImageUrl } from '../utils/imageUrl'
import useCart from '../hooks/useCart'

interface Message {
  text: string
  sender: 'user' | 'bot'
  timestamp: Date
  products?: Product[]
  categories?: Category[]
  action?: {
    type: 'navigate' | 'add_to_cart'
    target: string
    label: string
  }
}

type ChatMode = 'activities' | 'responses'

const ChatBot = () => {
  const { isOpen, openChat, closeChat } = useChatBot()
  const [mode, setMode] = useState<ChatMode>('activities')
  
  // Historiales separados por modo
  const [activitiesMessages, setActivitiesMessages] = useState<Message[]>([
    {
      text: '¡Hola! 👋 Modo Actividades activado. Puedo ayudarte a buscar productos, ver categorías y realizar acciones en la tienda.',
      sender: 'bot',
      timestamp: new Date(),
    },
  ])
  
  const [responsesMessages, setResponsesMessages] = useState<Message[]>([
    {
      text: '¡Hola! 👋 Modo Respuestas activado. Puedo responder tus preguntas sobre nuestros productos, servicios, cuidados de flores y más.',
      sender: 'bot',
      timestamp: new Date(),
    },
  ])
  
  const [input, setInput] = useState('')
  const [searching, setSearching] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { addToCart } = useCart()

  // Obtener mensajes según el modo actual
  const messages = mode === 'activities' ? activitiesMessages : responsesMessages

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, mode, activitiesMessages, responsesMessages])

  // Opciones rápidas que el bot puede mostrar
  const quickOptions = [
    'Buscar productos',
    'Ver categorías',
    'Ver carrito',
    'Información de envío',
    'Métodos de pago',
  ]

  // Respuestas predefinidas mejoradas
  const botResponses: Record<string, string> = {
    hola: '¡Hola! 😊 Bienvenido a Fleuré. Estoy aquí para ayudarte con cualquier consulta sobre nuestros productos, pedidos o servicios. ¿Qué te gustaría saber?',
    productos: 'Tenemos una amplia variedad de arreglos florales: rosas, bouquets, arreglos temáticos, plantas y más. ¿Te gustaría ver nuestro catálogo? Puedo ayudarte a encontrar algo específico.',
    precio: 'Nuestros precios varían según el tipo y tamaño del arreglo. Los precios van desde arreglos económicos hasta diseños premium. ¿Hay algún producto específico que te interese? Puedo ayudarte a encontrarlo en nuestro catálogo.',
    pedido: 'Para realizar un pedido, simplemente navega por nuestro catálogo, agrega los productos que te gusten al carrito y completa el proceso de checkout. ¿Necesitas ayuda con algún paso específico?',
    entrega: 'Realizamos entregas en diferentes zonas. El costo y tiempo de entrega dependen de la ubicación. ¿En qué zona te encuentras? Puedo darte más detalles sobre las opciones de entrega disponibles.',
    envio: 'Realizamos entregas en diferentes zonas. El costo y tiempo de entrega dependen de la ubicación. ¿En qué zona te encuentras? Puedo darte más detalles sobre las opciones de entrega disponibles.',
    pago: 'Aceptamos diferentes métodos de pago para tu comodidad:\n• Tarjeta de crédito/débito\n• Yape\n• Plin\n• Transferencia bancaria\n• Efectivo\n¿Cuál prefieres usar?',
    horario: 'Nuestro horario de atención es:\n• Lunes a Sábado: 9:00 AM - 7:00 PM\n• Domingos: Cerrado\n¿En qué horario te conviene realizar tu pedido?',
    contacto: 'Puedes contactarnos de las siguientes formas:\n• WhatsApp: Disponible en nuestro sitio\n• Email: Verás nuestro email en el footer\n• Teléfono: También está disponible en el footer\n¿Prefieres que te pase el número de WhatsApp?',
    stock: 'Para consultar el stock de un producto específico, puedes verlo en la página de cada producto. Si un producto está disponible, podrás agregarlo al carrito. ¿Hay algún producto en particular que te interese?',
    categoria: 'Tenemos diferentes categorías de productos: arreglos para ocasiones especiales, bouquets, plantas, y más. ¿Qué tipo de ocasión estás celebrando? Puedo ayudarte a encontrar el arreglo perfecto.',
    ocasion: 'Tenemos arreglos para diferentes ocasiones: cumpleaños, aniversarios, graduaciones, condolencias, y más. ¿Qué ocasión estás celebrando?',
    cumpleaños: '¡Perfecto! Tenemos hermosos arreglos para cumpleaños. Puedes ver nuestras opciones en el catálogo. ¿Te gustaría que te muestre algunas sugerencias?',
    aniversario: 'Los aniversarios son ocasiones especiales. Tenemos arreglos románticos perfectos para celebrar. ¿Te gustaría ver nuestras opciones?',
    graduacion: '¡Felicitaciones! Tenemos arreglos especiales para graduaciones. ¿Te gustaría ver nuestras opciones en el catálogo?',
    descuento: 'Ocasionalmente ofrecemos promociones y descuentos especiales. También tenemos cupones disponibles. ¿Te gustaría saber más sobre nuestras ofertas actuales?',
    cupon: 'Sí, aceptamos cupones de descuento. Puedes ingresar el código del cupón durante el proceso de checkout. ¿Tienes un código de cupón?',
    // Respuestas sobre cuidados de flores
    cuidado: 'Para cuidar tus flores:\n• Cambia el agua cada 2-3 días\n• Corta los tallos en diagonal\n• Mantén las flores alejadas del sol directo\n• Retira las hojas que estén en el agua\n¿Necesitas más consejos?',
    duracion: 'La duración de las flores depende del tipo:\n• Rosas: 7-10 días con buen cuidado\n• Tulipanes: 5-7 días\n• Girasoles: 7-14 días\n• Lirios: 10-14 días\n• Plantas: pueden durar meses con los cuidados adecuados',
    flor: 'Las flores frescas pueden durar entre 5-14 días dependiendo del tipo y los cuidados. ¿Qué tipo de flores te interesan?',
    rosa: 'Las rosas son flores elegantes que pueden durar 7-10 días con buen cuidado. Tenemos rosas en diferentes colores y arreglos. ¿Te gustaría ver nuestras opciones?',
    planta: 'Tenemos plantas de interior y exterior. Las plantas pueden durar meses o años con los cuidados adecuados. ¿Qué tipo de planta buscas?',
  }

  // Preguntas frecuentes para modo Respuestas
  const faqQuestions = [
    { keyword: 'duracion', question: '¿Cuánto duran las flores?', icon: '⏱️' },
    { keyword: 'cuidado', question: '¿Cómo cuido mis flores?', icon: '🌱' },
    { keyword: 'precio', question: '¿Cuáles son sus precios?', icon: '💰' },
    { keyword: 'envio', question: '¿Hacen entregas?', icon: '🚚' },
    { keyword: 'pago', question: '¿Qué métodos de pago aceptan?', icon: '💳' },
    { keyword: 'horario', question: '¿Cuál es su horario?', icon: '🕐' },
    { keyword: 'contacto', question: '¿Cómo los contacto?', icon: '📞' },
    { keyword: 'productos', question: '¿Qué productos tienen?', icon: '🌸' },
  ]

  // Palabras clave para modo Actividades
  const activityKeywords = [
    { keyword: 'buscar', label: '🔍 Buscar productos', action: 'search' },
    { keyword: 'categorias', label: '📁 Ver categorías', action: 'categories' },
    { keyword: 'carrito', label: '🛒 Ver carrito', action: 'cart' },
    { keyword: 'rosas', label: '🌹 Ver rosas', action: 'search_rosas' },
    { keyword: 'bouquet', label: '💐 Ver bouquets', action: 'search_bouquet' },
    { keyword: 'plantas', label: '🌿 Ver plantas', action: 'search_plantas' },
  ]

  const searchProducts = async (query: string): Promise<Product[]> => {
    try {
      const products = await getProducts({
        params: {
          search: query,
          ordering: '-popularity',
        },
      })
      return products.filter((p) => p.is_active && p.stock > 0).slice(0, 5)
    } catch (error) {
      console.error('Error searching products:', error)
      return []
    }
  }

  const searchCategories = async (query: string): Promise<Category[]> => {
    try {
      const categories = await getCategories()
      const lowerQuery = query.toLowerCase()
      return categories
        .filter((cat) => cat.is_active && (cat.name.toLowerCase().includes(lowerQuery) || cat.description.toLowerCase().includes(lowerQuery)))
        .slice(0, 5)
    } catch (error) {
      console.error('Error searching categories:', error)
      return []
    }
  }

  // Función para encontrar respuesta basada en palabras clave
  const findResponseByKeywords = (message: string): string | null => {
    const lowerMessage = message.toLowerCase()
    
    // Buscar coincidencias en las respuestas predefinidas
    for (const [key, response] of Object.entries(botResponses)) {
      if (lowerMessage.includes(key)) {
        return response
      }
    }
    
    // Búsquedas más específicas
    if (lowerMessage.includes('cuanto dura') || lowerMessage.includes('duración') || lowerMessage.includes('duran')) {
      return botResponses.duracion || botResponses.flor
    }
    
    if (lowerMessage.includes('cuidar') || lowerMessage.includes('cuidado') || lowerMessage.includes('mantener')) {
      return botResponses.cuidado
    }
    
    if (lowerMessage.includes('precio') || lowerMessage.includes('cuesta') || lowerMessage.includes('costo')) {
      return botResponses.precio
    }
    
    if (lowerMessage.includes('envío') || lowerMessage.includes('entrega') || lowerMessage.includes('delivery')) {
      return botResponses.envio
    }
    
    if (lowerMessage.includes('pago') || lowerMessage.includes('pag') || lowerMessage.includes('yape') || lowerMessage.includes('plin')) {
      return botResponses.pago
    }
    
    if (lowerMessage.includes('horario') || lowerMessage.includes('hora') || lowerMessage.includes('abierto')) {
      return botResponses.horario
    }
    
    if (lowerMessage.includes('contacto') || lowerMessage.includes('whatsapp') || lowerMessage.includes('teléfono')) {
      return botResponses.contacto
    }
    
    return null
  }

  const getBotResponse = async (userMessage: string, currentMode: ChatMode): Promise<Message> => {
    const lowerMessage = userMessage.toLowerCase()

    // Modo Actividades: detección inteligente de intenciones
    if (currentMode === 'activities') {
      try {
        setSearching(true)
        
        // Detectar intención de búsqueda de productos
        const searchKeywords = ['buscar', 'busco', 'quiero', 'necesito', 'tienes', 'hay', 'ver', 'muestra', 'muéstrame', 'dame', 'déjame ver']
        const productKeywords = ['producto', 'flor', 'arreglo', 'bouquet', 'rosa', 'rosas', 'tulipan', 'tulipanes', 'girasol', 'girasoles', 'lirio', 'lirios', 'orquidea', 'orquídeas', 'planta', 'plantas']
        
        const isSearchIntent = searchKeywords.some((keyword) => lowerMessage.includes(keyword))
        const hasProductKeyword = productKeywords.some((keyword) => lowerMessage.includes(keyword))
        
        // Detectar categorías
        if (lowerMessage.includes('categoria') || lowerMessage.includes('categoría') || lowerMessage.includes('tipo') || lowerMessage.includes('coleccion') || lowerMessage.includes('colección')) {
          const categories = await getCategories()
          setSearching(false)
          return {
            text: 'Estas son nuestras categorías disponibles:',
            sender: 'bot',
            timestamp: new Date(),
            categories: categories.filter((c) => c.is_active),
          }
        }
        
        // Detectar carrito
        if (lowerMessage.includes('carrito') || lowerMessage.includes('compra') || lowerMessage.includes('pedido')) {
          setSearching(false)
          navigate('/cart')
          closeChat()
          return {
            text: 'Llevándote a tu carrito...',
            sender: 'bot',
            timestamp: new Date(),
          }
        }
        
        // Búsqueda de productos
        if (isSearchIntent || hasProductKeyword) {
          // Extraer términos de búsqueda
          const searchTerms = userMessage
            .split(' ')
            .filter(word => {
              const w = word.toLowerCase()
              return !searchKeywords.includes(w) && w.length > 2
            })
            .join(' ')
          
          const query = searchTerms || userMessage
          const products = await searchProducts(query)
          setSearching(false)
          
          return {
            text: products.length > 0 
              ? `Encontré ${products.length} producto${products.length > 1 ? 's' : ''} que podrían interesarte:`
              : 'No encontré productos que coincidan con tu búsqueda. ¿Podrías ser más específico? Por ejemplo: "buscar rosas", "quiero ver bouquets", etc.',
            sender: 'bot',
            timestamp: new Date(),
            products: products.length > 0 ? products : undefined,
          }
        }
        
        setSearching(false)
        
        // Si no se detecta ninguna intención clara
        return {
          text: 'No estoy seguro de entender. Puedes usar las opciones del menú o escribir: "buscar rosas", "ver categorías", "ver carrito", etc.',
          sender: 'bot',
          timestamp: new Date(),
        }
      } catch (error: any) {
        setSearching(false)
        console.error('Error en modo actividades:', error)
        return {
          text: 'Hubo un problema al procesar tu solicitud. Por favor, intenta nuevamente.',
          sender: 'bot',
          timestamp: new Date(),
        }
      }
    }

    // Modo Respuestas: respuestas inteligentes basadas en palabras clave
    if (currentMode === 'responses') {
      try {
        setSearching(true)
        
        // Buscar respuesta por palabras clave
        const response = findResponseByKeywords(userMessage)
        
        setSearching(false)
        
        if (response) {
          return {
            text: response,
            sender: 'bot',
            timestamp: new Date(),
          }
        }
        
        // Si no encuentra respuesta específica, dar respuesta genérica
        return {
          text: 'Gracias por tu pregunta. Puedes usar el menú de preguntas frecuentes para obtener respuestas rápidas, o escribir palabras clave como: "precio", "envío", "horario", "cuidado", etc.',
          sender: 'bot',
          timestamp: new Date(),
        }
      } catch (error: any) {
        setSearching(false)
        console.error('Error en modo respuestas:', error)
        return {
          text: 'Hubo un problema al procesar tu pregunta. Por favor, intenta nuevamente o usa el menú de preguntas frecuentes.',
          sender: 'bot',
          timestamp: new Date(),
        }
      }
    }

    // Fallback
    return {
      text: 'Por favor, elige un modo para continuar.',
      sender: 'bot',
      timestamp: new Date(),
    }
  }

  // Función para manejar clic en pregunta frecuente
  const handleFAQClick = (keyword: string) => {
    const response = botResponses[keyword]
    if (response) {
      const userMessage: Message = {
        text: faqQuestions.find(faq => faq.keyword === keyword)?.question || keyword,
        sender: 'user',
        timestamp: new Date(),
      }
      setResponsesMessages((prev) => [...prev, userMessage])
      
      const botMessage: Message = {
        text: response,
        sender: 'bot',
        timestamp: new Date(),
      }
      setResponsesMessages((prev) => [...prev, botMessage])
    }
  }

  // Función para manejar clic en palabra clave de actividades
  const handleActivityKeywordClick = async (action: string, keyword?: string) => {
    const userMessage: Message = {
      text: activityKeywords.find(ak => ak.action === action)?.label || keyword || action,
      sender: 'user',
      timestamp: new Date(),
    }
    setActivitiesMessages((prev) => [...prev, userMessage])
    
    if (action === 'search') {
      const botMessage: Message = {
        text: '¿Qué producto estás buscando? Por ejemplo: "rosas", "bouquet", "plantas", etc.',
        sender: 'bot',
        timestamp: new Date(),
      }
      setActivitiesMessages((prev) => [...prev, botMessage])
    } else if (action === 'categories') {
      setSearching(true)
      const categories = await getCategories()
      setSearching(false)
      const botMessage: Message = {
        text: 'Estas son nuestras categorías disponibles:',
        sender: 'bot',
        timestamp: new Date(),
        categories: categories.filter((c) => c.is_active),
      }
      setActivitiesMessages((prev) => [...prev, botMessage])
    } else if (action === 'cart') {
      navigate('/cart')
      closeChat()
    } else if (action.startsWith('search_')) {
      const searchTerm = action.replace('search_', '')
      setSearching(true)
      const products = await searchProducts(searchTerm)
      setSearching(false)
      const botMessage: Message = {
        text: products.length > 0 
          ? `Encontré ${products.length} producto${products.length > 1 ? 's' : ''}:`
          : `No encontré productos de "${searchTerm}". ¿Quieres buscar algo más?`,
        sender: 'bot',
        timestamp: new Date(),
        products: products.length > 0 ? products : undefined,
      }
      setActivitiesMessages((prev) => [...prev, botMessage])
    }
  }

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      text: input,
      sender: 'user',
      timestamp: new Date(),
    }

    // Agregar mensaje del usuario al modo correspondiente
    if (mode === 'activities') {
      setActivitiesMessages((prev) => [...prev, userMessage])
    } else {
      setResponsesMessages((prev) => [...prev, userMessage])
    }

    const currentInput = input
    const currentMode = mode
    setInput('')

    // Obtener respuesta del bot según el modo actual
    const botResponse = await getBotResponse(currentInput, currentMode)
    
    // Agregar respuesta del bot al modo correspondiente
    if (currentMode === 'activities') {
      setActivitiesMessages((prev) => [...prev, botResponse])
    } else {
      setResponsesMessages((prev) => [...prev, botResponse])
    }
  }

  const handleModeChange = (_event: React.SyntheticEvent, newMode: ChatMode) => {
    setMode(newMode)
    // No agregar mensaje al cambiar, cada modo ya tiene su mensaje inicial
  }

  const handleViewProduct = (product: Product) => {
    navigate(`/p/${product.slug}`)
    closeChat()
  }

  const handleAddToCart = async (product: Product) => {
    try {
      await addToCart(product, 1)
      const successMessage: Message = {
        text: `✅ ${product.name} agregado al carrito exitosamente!`,
        sender: 'bot',
        timestamp: new Date(),
      }
      setActivitiesMessages((prev) => [...prev, successMessage])
    } catch (error) {
      const errorMessage: Message = {
        text: '❌ No se pudo agregar el producto al carrito. Intenta nuevamente.',
        sender: 'bot',
        timestamp: new Date(),
      }
      setActivitiesMessages((prev) => [...prev, errorMessage])
    }
  }

  const handleViewCategory = (category: Category) => {
    navigate(`/c/${category.slug}`)
    closeChat()
  }

  const handleQuickOption = async (option: string) => {
    switch (option) {
      case 'Buscar productos':
        const searchMessage: Message = {
          text: '¿Qué producto estás buscando? Por ejemplo: "rosas", "bouquet", "plantas", etc.',
          sender: 'bot',
          timestamp: new Date(),
        }
        setActivitiesMessages((prev) => [...prev, searchMessage])
        break
      case 'Ver categorías':
        setSearching(true)
        const categories = await getCategories()
        setSearching(false)
        const categoriesMessage: Message = {
          text: 'Estas son nuestras categorías disponibles:',
          sender: 'bot',
          timestamp: new Date(),
          categories: categories.filter((c) => c.is_active),
        }
        setActivitiesMessages((prev) => [...prev, categoriesMessage])
        break
      case 'Ver carrito':
        navigate('/cart')
        closeChat()
        break
      case 'Información de envío':
        const shippingMessage: Message = {
          text: 'Realizamos entregas en diferentes zonas. El costo y tiempo dependen de la ubicación. Puedes ver más detalles durante el checkout o contactarnos directamente.',
          sender: 'bot',
          timestamp: new Date(),
        }
        setActivitiesMessages((prev) => [...prev, shippingMessage])
        break
      case 'Métodos de pago':
        const paymentMessage: Message = {
          text: 'Aceptamos: Tarjeta, Yape, Plin, Transferencia y Efectivo. Todos los métodos están disponibles durante el checkout.',
          sender: 'bot',
          timestamp: new Date(),
        }
        setActivitiesMessages((prev) => [...prev, paymentMessage])
        break
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleStartNewChat = () => {
    setActivitiesMessages([
      {
        text: '¡Hola! 👋 Modo Actividades activado. Puedo ayudarte a buscar productos, ver categorías y realizar acciones en la tienda.',
        sender: 'bot',
        timestamp: new Date(),
      },
    ])
    setResponsesMessages([
      {
        text: '¡Hola! 👋 Modo Respuestas activado. Puedo responder tus preguntas sobre nuestros productos, servicios, cuidados de flores y más.',
        sender: 'bot',
        timestamp: new Date(),
      },
    ])
    setMode('activities')
  }

  return (
    <>
      {/* Botón flotante - Inferior izquierda */}
      {!isOpen && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 24,
            left: 24,
            zIndex: 1000,
          }}
        >
          <IconButton
            onClick={openChat}
            sx={{
              bgcolor: '#C8A878',
              color: 'white',
              width: 64,
              height: 64,
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              '&:hover': {
                bgcolor: '#B89668',
                transform: 'scale(1.05)',
              },
              transition: 'all 0.2s',
            }}
            aria-label="Abrir chat"
          >
            <ChatIcon sx={{ fontSize: 32 }} />
          </IconButton>
        </Box>
      )}

      {/* Ventana de chat - Inferior izquierda */}
      <Slide direction="up" in={isOpen} mountOnEnter unmountOnExit>
        <Paper
          sx={{
            position: 'fixed',
            bottom: 24,
            left: 24,
            width: { xs: 'calc(100vw - 48px)', sm: 420 },
            height: { xs: 'calc(100vh - 100px)', sm: 600 },
            maxHeight: { sm: 600 },
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <Box
            sx={{
              bgcolor: '#C8A878',
              color: 'white',
            }}
          >
            <Box
              sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 36, height: 36 }}>
                  <SmartToyIcon />
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    Asistente Fleuré
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    En línea
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" spacing={0.5}>
                <IconButton
                  size="small"
                  onClick={handleStartNewChat}
                  sx={{ color: 'white', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
                  title="Nueva conversación"
                >
                  <Typography variant="caption">🔄</Typography>
                </IconButton>
                <IconButton size="small" onClick={closeChat} sx={{ color: 'white' }}>
                  <CloseIcon />
                </IconButton>
              </Stack>
            </Box>
            
            {/* Tabs para cambiar modo */}
            <Tabs
              value={mode}
              onChange={handleModeChange}
              sx={{
                borderTop: '1px solid rgba(255,255,255,0.2)',
                '& .MuiTab-root': {
                  color: 'rgba(255,255,255,0.7)',
                  minHeight: 48,
                  textTransform: 'none',
                  fontSize: '0.875rem',
                  '&.Mui-selected': {
                    color: 'white',
                    fontWeight: 600,
                  },
                },
                '& .MuiTabs-indicator': {
                  backgroundColor: 'white',
                  height: 3,
                },
              }}
            >
              <Tab
                icon={<SearchIcon sx={{ fontSize: 18, mb: 0.5 }} />}
                iconPosition="start"
                label="Actividades"
                value="activities"
              />
              <Tab
                icon={<QuestionAnswerIcon sx={{ fontSize: 18, mb: 0.5 }} />}
                iconPosition="start"
                label="Respuestas"
                value="responses"
              />
            </Tabs>
          </Box>

          {/* Mensajes */}
          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              p: 2,
              bgcolor: '#f5f5f5',
              '&::-webkit-scrollbar': {
                width: '8px',
              },
              '&::-webkit-scrollbar-track': {
                background: '#f1f1f1',
              },
              '&::-webkit-scrollbar-thumb': {
                background: '#C8A878',
                borderRadius: '4px',
              },
            }}
          >
            <Stack spacing={2}>
              {messages.map((msg, idx) => (
                <Box key={idx}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <Paper
                      sx={{
                        p: 1.5,
                        maxWidth: '80%',
                        bgcolor: msg.sender === 'user' ? '#C8A878' : 'white',
                        color: msg.sender === 'user' ? 'white' : 'text.primary',
                        borderRadius: 2,
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      }}
                    >
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                        {msg.text}
                      </Typography>
                    </Paper>
                  </Box>

                  {/* Mostrar productos encontrados */}
                  {msg.products && msg.products.length > 0 && (
                    <Stack spacing={1.5} sx={{ mt: 1, maxWidth: '85%' }}>
                      {msg.products.map((product) => {
                        const image = getImageUrl(
                          product.image_principal || product.images.find((img) => img.is_main)?.image || product.images[0]?.image
                        )
                        return (
                          <Card
                            key={product.id}
                            sx={{
                              borderRadius: 2,
                              overflow: 'hidden',
                              border: '1px solid',
                              borderColor: 'divider',
                            }}
                          >
                            <CardContent sx={{ p: 1.5 }}>
                              <Stack direction="row" spacing={1.5}>
                                <Box
                                  component="img"
                                  src={image}
                                  alt={product.name}
                                  sx={{
                                    width: 60,
                                    height: 60,
                                    objectFit: 'cover',
                                    borderRadius: 1,
                                  }}
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement
                                    target.src = 'https://images.unsplash.com/photo-1522040806052-af6e13d3889f?auto=format&fit=crop&w=800&q=80'
                                  }}
                                />
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Typography
                                    variant="subtitle2"
                                    sx={{
                                      fontWeight: 600,
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {product.name}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                    {formatCurrency(product.price)}
                                  </Typography>
                                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      startIcon={<VisibilityIcon />}
                                      onClick={() => handleViewProduct(product)}
                                      sx={{
                                        fontSize: '0.7rem',
                                        py: 0.5,
                                        borderColor: '#C8A878',
                                        color: '#C8A878',
                                        '&:hover': {
                                          bgcolor: '#C8A878',
                                          color: 'white',
                                        },
                                      }}
                                    >
                                      Ver
                                    </Button>
                                    <Button
                                      size="small"
                                      variant="contained"
                                      startIcon={<ShoppingCartIcon />}
                                      onClick={() => handleAddToCart(product)}
                                      disabled={product.stock <= 0}
                                      sx={{
                                        fontSize: '0.7rem',
                                        py: 0.5,
                                        bgcolor: '#C8A878',
                                        '&:hover': {
                                          bgcolor: '#B89668',
                                        },
                                      }}
                                    >
                                      Agregar
                                    </Button>
                                  </Stack>
                                </Box>
                              </Stack>
                            </CardContent>
                          </Card>
                        )
                      })}
                    </Stack>
                  )}

                  {/* Mostrar categorías encontradas */}
                  {msg.categories && msg.categories.length > 0 && (
                    <Stack spacing={1} sx={{ mt: 1, maxWidth: '85%' }}>
                      {msg.categories.map((category) => (
                        <Button
                          key={category.id}
                          variant="outlined"
                          onClick={() => handleViewCategory(category)}
                          sx={{
                            justifyContent: 'flex-start',
                            textTransform: 'none',
                            borderColor: '#C8A878',
                            color: '#C8A878',
                            '&:hover': {
                              bgcolor: '#C8A878',
                              color: 'white',
                            },
                          }}
                        >
                          {category.name}
                        </Button>
                      ))}
                    </Stack>
                  )}
                </Box>
              ))}

              {searching && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <Paper
                    sx={{
                      p: 1.5,
                      bgcolor: 'white',
                      borderRadius: 2,
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CircularProgress size={16} />
                      <Typography variant="body2" color="text.secondary">
                        Buscando...
                      </Typography>
                    </Stack>
                  </Paper>
                </Box>
              )}
              
              {/* Menú de palabras clave - Modo Actividades */}
              {mode === 'activities' && messages.length === 1 && (
                <Box sx={{ mt: 2, p: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600, color: '#C8A878' }}>
                    🔍 Palabras clave disponibles:
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {activityKeywords.map((item) => (
                      <Chip
                        key={item.keyword}
                        label={item.label}
                        onClick={() => handleActivityKeywordClick(item.action, item.keyword)}
                        sx={{
                          bgcolor: 'white',
                          border: '1px solid #C8A878',
                          color: '#C8A878',
                          cursor: 'pointer',
                          fontSize: '0.75rem',
                          '&:hover': {
                            bgcolor: '#C8A878',
                            color: 'white',
                          },
                        }}
                        size="small"
                      />
                    ))}
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
                    También puedes escribir: "buscar rosas", "ver categorías", "ver carrito", etc.
                  </Typography>
                </Box>
              )}

              {/* Menú de preguntas frecuentes - Modo Respuestas */}
              {mode === 'responses' && messages.length === 1 && (
                <Box sx={{ mt: 2, p: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600, color: '#C8A878' }}>
                    ❓ Preguntas frecuentes:
                  </Typography>
                  <Stack spacing={1}>
                    {faqQuestions.map((faq) => (
                      <Button
                        key={faq.keyword}
                        variant="outlined"
                        startIcon={<span>{faq.icon}</span>}
                        onClick={() => handleFAQClick(faq.keyword)}
                        sx={{
                          justifyContent: 'flex-start',
                          textTransform: 'none',
                          borderColor: '#C8A878',
                          color: '#C8A878',
                          bgcolor: 'white',
                          '&:hover': {
                            bgcolor: '#C8A878',
                            color: 'white',
                            borderColor: '#C8A878',
                          },
                        }}
                        fullWidth
                      >
                        {faq.question}
                      </Button>
                    ))}
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
                    También puedes escribir palabras clave como: "precio", "envío", "horario", "cuidado", etc.
                  </Typography>
                </Box>
              )}
              
              <div ref={messagesEndRef} />
            </Stack>
          </Box>

          {/* Input */}
          <Box
            sx={{
              p: 2,
              borderTop: '1px solid',
              borderColor: 'divider',
              bgcolor: 'white',
            }}
          >
            <Stack direction="row" spacing={1}>
              <TextField
                fullWidth
                size="small"
                placeholder="Escribe tu mensaje..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                multiline
                maxRows={3}
              />
              <IconButton
                onClick={handleSend}
                disabled={!input.trim()}
                sx={{
                  bgcolor: '#C8A878',
                  color: 'white',
                  alignSelf: 'flex-end',
                  '&:hover': {
                    bgcolor: '#B89668',
                  },
                  '&:disabled': {
                    bgcolor: '#e0e0e0',
                  },
                }}
              >
                <SendIcon />
              </IconButton>
            </Stack>
          </Box>
        </Paper>
      </Slide>
    </>
  )
}

export default ChatBot

