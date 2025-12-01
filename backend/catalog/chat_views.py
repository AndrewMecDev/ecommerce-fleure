import json
import re
import traceback
import google.generativeai as genai
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.conf import settings
from .models import Product, Category, SiteConfig


class ChatBotView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        user_message = request.data.get('message', '').strip()
        
        if not user_message:
            return Response(
                {'error': 'El mensaje es requerido.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Configurar Gemini
        api_key = getattr(settings, 'GEMINI_API_KEY', '')
        if not api_key:
            return Response(
                {'error': 'Gemini API no configurada.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        try:
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel('gemini-pro')
            
            # Obtener información completa del catálogo
            site_config = SiteConfig.objects.first()
            products_count = Product.objects.filter(is_active=True).count()
            
            # Obtener todas las categorías con descripción
            categories = Category.objects.filter(is_active=True).order_by('order', 'name')
            categories_info = []
            for cat in categories:
                categories_info.append(f"- {cat.name}: {cat.description}")
            
            # Obtener productos por categoría con detalles
            products_by_category = {}
            for cat in categories:
                products = Product.objects.filter(
                    category=cat,
                    is_active=True
                ).order_by('-popularity_score')[:5]
                if products.exists():
                    products_by_category[cat.name] = [
                        f"{p.name} (S/. {p.price})" for p in products
                    ]
            
            # Obtener productos destacados
            featured_products = Product.objects.filter(
                is_active=True,
                is_featured=True
            ).order_by('-popularity_score')[:10]
            
            # Construir lista de productos destacados
            featured_list = []
            for p in featured_products:
                featured_list.append(f"- {p.name}: {p.short_description} (S/. {p.price})")
            
            # Construir información de productos por categoría
            products_info_text = ""
            for cat_name, products_list in products_by_category.items():
                products_info_text += f"\n{cat_name}:\n"
                products_info_text += "\n".join([f"  • {p}" for p in products_list])
                products_info_text += "\n"
            
            # Construir contexto completo para Gemini
            context = f"""Eres un asistente virtual amigable y profesional de Fleuré, una floristería boutique especializada en arreglos florales elegantes.

═══════════════════════════════════════════════════════════
INFORMACIÓN COMPLETA DE LA TIENDA
═══════════════════════════════════════════════════════════

NOMBRE: {site_config.store_name if site_config else 'Fleuré'}
TOTAL DE PRODUCTOS: {products_count} productos disponibles

CATEGORÍAS Y PRODUCTOS DISPONIBLES:
{chr(10).join(categories_info)}

PRODUCTOS POR CATEGORÍA:
{products_info_text if products_info_text else 'Variedad de arreglos florales disponibles'}

PRODUCTOS DESTACADOS:
{chr(10).join(featured_list) if featured_list else 'Todos nuestros productos son cuidadosamente seleccionados'}

INFORMACIÓN DE CONTACTO Y SERVICIOS:
- Horario de atención: Lunes a Sábado de 9:00 AM - 7:00 PM, Domingos cerrado
- Métodos de pago: Tarjeta de crédito/débito, Yape, Plin, Transferencia bancaria, Efectivo
- Entregas: Realizamos entregas en diferentes zonas de Lima Metropolitana
- Email: {site_config.contact_email if site_config and site_config.contact_email else 'Disponible en el sitio web'}
- Teléfono: {site_config.contact_phone if site_config and site_config.contact_phone else 'Disponible en el sitio web'}
- WhatsApp: {site_config.whatsapp_number if site_config and site_config.whatsapp_number else 'Disponible en el sitio web'}

═══════════════════════════════════════════════════════════
INSTRUCCIONES PARA RESPONDER
═══════════════════════════════════════════════════════════

1. Responde de forma amigable, profesional y conversacional en español
2. Mantén las respuestas informativas pero concisas (2-3 párrafos máximo)
3. USA LA INFORMACIÓN DE ARRIBA para responder sobre productos, categorías, precios y servicios
4. Si el usuario pregunta por un producto específico, menciona si está disponible y su precio aproximado
5. Si pregunta por categorías, lista las categorías disponibles y algunos productos de cada una
6. Si pregunta sobre precios, menciona que varían según el tipo y tamaño, y da ejemplos de precios de productos específicos si los conoces
7. Si pregunta sobre cuidados de flores, da consejos prácticos y útiles basados en conocimiento general
8. Si pregunta sobre entregas, menciona que realizan entregas en Lima Metropolitana y puede coordinar durante el checkout
9. Si pregunta sobre métodos de pago, lista todos los métodos disponibles
10. Si pregunta sobre horarios, menciona el horario de atención
11. Si el usuario pregunta algo que no está relacionado con la tienda, redirige amablemente al tema de flores y productos
12. Usa emojis de forma moderada (🌸, 💐, 🌺, 🌷, 🌻, etc.)
13. Sé entusiasta pero profesional
14. SIEMPRE menciona información específica de productos, categorías o precios cuando sea relevante
15. Si no estás seguro de algo específico, sugiere contactar directamente por WhatsApp o revisar el catálogo en el sitio

═══════════════════════════════════════════════════════════

PREGUNTA DEL USUARIO: {user_message}

Responde de forma natural, amigable y usando la información de la tienda que tienes disponible:"""

            # Generar respuesta con Gemini
            response = model.generate_content(context)
            bot_response = response.text.strip()
            
            # Si la respuesta está vacía, dar una respuesta por defecto
            if not bot_response:
                bot_response = "Gracias por tu pregunta. ¿Hay algo más en lo que pueda ayudarte sobre nuestros productos o servicios?"
            
            return Response({
                'message': bot_response,
                'success': True
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            # Log del error para debugging
            error_str = str(e)
            print(f"Error en ChatBotView: {error_str}")
            print(traceback.format_exc())
            
            # Mensaje de error más específico según el tipo de error
            error_message = 'Disculpa, hubo un problema al procesar tu pregunta.'
            
            if 'API key' in error_str or 'authentication' in error_str.lower():
                error_message = 'Error de autenticación con Gemini API. Verifica la configuración.'
            elif 'quota' in error_str.lower() or 'limit' in error_str.lower():
                error_message = 'Se ha alcanzado el límite de la API. Intenta más tarde.'
            elif 'model' in error_str.lower() or 'not found' in error_str.lower():
                error_message = 'Error con el modelo de IA. Por favor, contacta al administrador.'
            elif 'network' in error_str.lower() or 'connection' in error_str.lower():
                error_message = 'Error de conexión con el servicio de IA. Verifica tu conexión a internet.'
            
            # Devolver respuesta de error amigable
            return Response({
                'message': f'{error_message} Por favor, intenta nuevamente o contacta directamente por WhatsApp.',
                'success': False,
                'error': error_str
            }, status=status.HTTP_200_OK)  # Devolver 200 para que el frontend pueda mostrar el mensaje


class ChatBotInterpretView(APIView):
    """
    Endpoint para que Gemini interprete la intención del usuario
    y devuelva la acción a ejecutar en modo Actividades
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        user_message = request.data.get('message', '').strip()
        
        if not user_message:
            return Response(
                {'error': 'El mensaje es requerido.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        api_key = getattr(settings, 'GEMINI_API_KEY', '')
        if not api_key:
            return Response(
                {'error': 'Gemini API no configurada.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        try:
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel('gemini-pro')
            
            # Obtener información básica del catálogo
            categories = Category.objects.filter(is_active=True).values_list('name', flat=True)
            categories_list = ', '.join(list(categories)[:10])
            
            # Prompt para que Gemini interprete la intención
            interpret_prompt = f"""Eres un asistente que interpreta las intenciones del usuario en una tienda de flores online.

ACCIONES DISPONIBLES:
1. search_products - Buscar productos (cuando el usuario quiere ver/buscar productos específicos)
2. show_categories - Mostrar categorías (cuando el usuario quiere ver las categorías disponibles)
3. show_cart - Ir al carrito (cuando el usuario menciona carrito, compra, pedido)
4. show_info - Mostrar información (cuando pregunta por envío, pago, horarios)
5. none - No hay acción específica (solo conversación)

CATEGORÍAS DISPONIBLES: {categories_list}

INSTRUCCIONES:
- Analiza el mensaje del usuario
- Determina qué acción quiere realizar
- Si es búsqueda de productos, extrae las palabras clave de búsqueda
- Responde SOLO con un JSON válido en este formato:
{{
  "action": "search_products|show_categories|show_cart|show_info|none",
  "search_query": "palabras clave si es búsqueda, vacío si no",
  "response_text": "Mensaje breve y amigable para el usuario"
}}

EJEMPLOS:
Usuario: "quiero ver rosas"
Respuesta: {{"action": "search_products", "search_query": "rosas", "response_text": "Buscando rosas para ti..."}}

Usuario: "muéstrame las categorías"
Respuesta: {{"action": "show_categories", "search_query": "", "response_text": "Mostrando nuestras categorías..."}}

Usuario: "quiero ver mi carrito"
Respuesta: {{"action": "show_cart", "search_query": "", "response_text": "Llevándote a tu carrito..."}}

Usuario: "¿qué métodos de pago tienen?"
Respuesta: {{"action": "show_info", "search_query": "", "response_text": "Te informo sobre métodos de pago..."}}

Mensaje del usuario: {user_message}

Responde SOLO con el JSON, sin texto adicional:"""

            response = model.generate_content(interpret_prompt)
            response_text = response.text.strip()
            
            # Limpiar la respuesta (puede venir con markdown o texto adicional)
            response_text = response_text.replace('```json', '').replace('```', '').strip()
            
            # Parsear JSON
            try:
                interpretation = json.loads(response_text)
                
                # Validar que tenga los campos necesarios
                if 'action' not in interpretation:
                    interpretation['action'] = 'none'
                if 'search_query' not in interpretation:
                    interpretation['search_query'] = ''
                if 'response_text' not in interpretation:
                    interpretation['response_text'] = 'Entendido, procesando tu solicitud...'
                
                return Response(interpretation, status=status.HTTP_200_OK)
                
            except json.JSONDecodeError:
                # Si no puede parsear, intentar extraer JSON manualmente
                json_match = re.search(r'\{[^}]+\}', response_text)
                if json_match:
                    try:
                        interpretation = json.loads(json_match.group())
                        if 'action' not in interpretation:
                            interpretation['action'] = 'none'
                        if 'search_query' not in interpretation:
                            interpretation['search_query'] = ''
                        if 'response_text' not in interpretation:
                            interpretation['response_text'] = 'Entendido, procesando tu solicitud...'
                        return Response(interpretation, status=status.HTTP_200_OK)
                    except:
                        pass
                
                # Si todo falla, devolver acción por defecto
                return Response({
                    'action': 'none',
                    'search_query': '',
                    'response_text': 'No pude entender tu solicitud. ¿Podrías reformularla?'
                }, status=status.HTTP_200_OK)
            
        except Exception as e:
            error_str = str(e)
            print(f"Error en ChatBotInterpretView: {error_str}")
            print(traceback.format_exc())
            
            # Mensaje de error más específico
            error_message = 'Hubo un problema al procesar tu solicitud.'
            
            if 'API key' in error_str or 'authentication' in error_str.lower():
                error_message = 'Error de autenticación con Gemini API.'
            elif 'quota' in error_str.lower() or 'limit' in error_str.lower():
                error_message = 'Se ha alcanzado el límite de la API.'
            elif 'model' in error_str.lower() or 'not found' in error_str.lower():
                error_message = 'Error con el modelo de IA.'
            
            return Response({
                'action': 'none',
                'search_query': '',
                'response_text': f'{error_message} Por favor, intenta nuevamente.'
            }, status=status.HTTP_200_OK)

