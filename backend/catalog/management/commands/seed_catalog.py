from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils.text import slugify

from catalog.models import Category, Product, SiteConfig


class Command(BaseCommand):
    help = 'Seed catalog with default categories, products, and site configuration.'

    def handle(self, *args, **options):
        categories_info = [
            (
                'Rosas',
                'Colección de rosas premium en distintos colores y presentaciones. Perfectas para expresar amor, amistad o gratitud.',
                [
                    ('Rosa Roja Premium 12 tallos', '89.90', 20, 'Rosas rojas de la más alta calidad, perfectas para declaraciones de amor.'),
                    ('Rosa Blanca Elegance 12 tallos', '89.90', 15, 'Rosas blancas elegantes, símbolo de pureza y nuevos comienzos.'),
                    ('Rosas Mixtas 24 tallos', '169.90', 10, 'Hermosa combinación de rosas en diferentes colores para un arreglo vibrante.'),
                    ('Rosa Azul Tinturada 6 tallos', '69.90', 12, 'Rosas azules únicas y llamativas, perfectas para ocasiones especiales.'),
                    ('Rosa Rosa Romántica 12 tallos', '89.90', 18, 'Rosas rosadas que transmiten dulzura y gratitud.'),
                    ('Rosa Amarilla Sunshine 12 tallos', '89.90', 14, 'Rosas amarillas que irradian alegría y amistad.'),
                    ('Rosa Naranja Vibrante 12 tallos', '89.90', 16, 'Rosas naranjas llenas de energía y entusiasmo.'),
                    ('Rosa Morada Royal 12 tallos', '94.90', 12, 'Rosas moradas que expresan encanto y fascinación.'),
                    ('Rosa Roja XL 24 tallos', '179.90', 8, 'Arreglo grande de rosas rojas premium para ocasiones muy especiales.'),
                    ('Rosa Mini 6 tallos', '49.90', 25, 'Arreglo pequeño y delicado, ideal para detalles especiales.'),
                ],
            ),
            (
                'Ramos & Bouquets',
                'Ramos diseñados para sorprender en cualquier ocasión. Combinaciones únicas de flores frescas.',
                [
                    ('Bouquet Clásico (rosas + follaje)', '119.90', 18, 'Bouquet tradicional con rosas y follaje verde elegante.'),
                    ('Bouquet Primavera (mix de estación)', '109.90', 16, 'Mezcla colorida de flores de temporada primaveral.'),
                    ('Bouquet Minimal (3 flores premium)', '59.90', 22, 'Diseño minimalista con flores selectas de alta calidad.'),
                    ('Bouquet Deluxe (mix premium 24 tallos)', '229.90', 8, 'Bouquet lujoso con las mejores flores premium.'),
                    ('Bouquet Romántico (rosas + peonías)', '149.90', 12, 'Combinación romántica de rosas y peonías.'),
                    ('Bouquet Campo (girasoles + margaritas)', '99.90', 15, 'Estilo rústico con girasoles y margaritas.'),
                    ('Bouquet Elegante (lirios + rosas)', '139.90', 10, 'Arreglo sofisticado con lirios y rosas blancas.'),
                    ('Bouquet Tropical (orquídeas + heliconias)', '179.90', 9, 'Bouquet exótico con flores tropicales.'),
                    ('Bouquet Boda (blanco y verde)', '199.90', 7, 'Perfecto para bodas con flores blancas y follaje.'),
                    ('Bouquet Express (delivery rápido)', '79.90', 20, 'Bouquet listo para entrega rápida.'),
                ],
            ),
            (
                'Arreglos para Ocasiones',
                'Arreglos temáticos ideales para celebrar momentos especiales. Diseñados para cada ocasión única.',
                [
                    ('Arreglo Aniversario (caja con rosas)', '149.90', 12, 'Caja elegante con rosas rojas para aniversarios.'),
                    ('Arreglo Cumpleaños (globo + mix)', '159.90', 10, 'Arreglo festivo con globos y flores coloridas.'),
                    ('Arreglo Condolencias (lirio + blanco)', '139.90', 9, 'Arreglo respetuoso en tonos blancos para condolencias.'),
                    ('Arreglo Graduación (girasoles + lazo)', '129.90', 11, 'Arreglo alegre con girasoles para graduaciones.'),
                    ('Arreglo San Valentín (corazón)', '179.90', 8, 'Arreglo romántico en forma de corazón.'),
                    ('Arreglo Día de la Madre', '149.90', 15, 'Arreglo especial para celebrar a mamá.'),
                    ('Arreglo Navidad (rojo y verde)', '169.90', 6, 'Arreglo festivo con temática navideña.'),
                    ('Arreglo Boda (centro de mesa)', '249.90', 5, 'Centro de mesa elegante para bodas.'),
                    ('Arreglo Bautizo (blanco y dorado)', '139.90', 8, 'Arreglo delicado para bautizos.'),
                    ('Arreglo Empresarial (corporativo)', '199.90', 7, 'Arreglo profesional para oficinas y eventos.'),
                ],
            ),
            (
                'Tulipanes',
                'Tulipanes frescos en diversos colores. Símbolo de amor perfecto y elegancia.',
                [
                    ('Tulipanes Rojos 10 tallos', '79.90', 18, 'Tulipanes rojos que expresan amor verdadero.'),
                    ('Tulipanes Amarillos 10 tallos', '79.90', 16, 'Tulipanes amarillos llenos de alegría.'),
                    ('Tulipanes Rosados 10 tallos', '79.90', 17, 'Tulipanes rosados delicados y románticos.'),
                    ('Tulipanes Blancos 10 tallos', '79.90', 15, 'Tulipanes blancos elegantes y puros.'),
                    ('Tulipanes Mixtos 20 tallos', '149.90', 12, 'Mezcla colorida de tulipanes.'),
                    ('Tulipanes Morados 10 tallos', '84.90', 14, 'Tulipanes morados únicos y llamativos.'),
                    ('Tulipanes Naranjas 10 tallos', '79.90', 13, 'Tulipanes naranjas vibrantes.'),
                    ('Tulipanes Premium 15 tallos', '129.90', 10, 'Selección premium de tulipanes.'),
                ],
            ),
            (
                'Girasoles',
                'Girasoles que irradian alegría y energía. Perfectos para alegrar cualquier espacio.',
                [
                    ('Girasoles 5 tallos', '69.90', 20, 'Girasoles grandes y vibrantes.'),
                    ('Girasoles 10 tallos', '119.90', 15, 'Arreglo grande de girasoles.'),
                    ('Girasoles Mini 7 tallos', '59.90', 22, 'Girasoles pequeños y delicados.'),
                    ('Girasoles + Follaje', '99.90', 18, 'Girasoles con follaje verde complementario.'),
                    ('Girasoles + Margaritas', '109.90', 14, 'Combinación alegre de girasoles y margaritas.'),
                ],
            ),
            (
                'Lirios',
                'Lirios elegantes y fragantes. Perfectos para arreglos sofisticados y ceremonias.',
                [
                    ('Lirios Blancos 5 tallos', '89.90', 12, 'Lirios blancos elegantes y fragantes.'),
                    ('Lirios Rosados 5 tallos', '89.90', 11, 'Lirios rosados delicados.'),
                    ('Lirios Naranjas 5 tallos', '89.90', 10, 'Lirios naranjas vibrantes.'),
                    ('Lirios Mixtos 10 tallos', '169.90', 8, 'Mezcla de lirios en diferentes colores.'),
                    ('Lirios Orientales 3 tallos', '79.90', 9, 'Lirios orientales premium.'),
                ],
            ),
            (
                'Orquídeas',
                'Orquídeas exóticas y elegantes. Plantas de larga duración perfectas para regalar.',
                [
                    ('Orquídea Phalaenopsis Blanca', '159.90', 6, 'Orquídea blanca elegante y duradera.'),
                    ('Orquídea Phalaenopsis Morada', '159.90', 5, 'Orquídea morada exótica.'),
                    ('Orquídea Phalaenopsis Rosada', '159.90', 7, 'Orquídea rosada delicada.'),
                    ('Orquídea Dendrobium', '139.90', 8, 'Orquídea dendrobium colorida.'),
                    ('Orquídea Cymbidium', '179.90', 4, 'Orquídea cymbidium premium.'),
                    ('Orquídea Mini', '89.90', 12, 'Orquídea pequeña ideal para escritorios.'),
                ],
            ),
            (
                'Plantas de Interior',
                'Selección de plantas naturales para decorar y regalar. Perfectas para espacios interiores.',
                [
                    ('Suculenta en maceta cerámica', '29.90', 35, 'Suculenta fácil de cuidar en maceta decorativa.'),
                    ('Anturio Rojo', '89.90', 10, 'Anturio rojo de larga duración.'),
                    ('Cactus mini set x3', '39.90', 20, 'Set de 3 cactus pequeños.'),
                    ('Monstera Deliciosa', '129.90', 8, 'Planta monstera popular y decorativa.'),
                    ('Pothos Verde', '49.90', 15, 'Planta pothos colgante fácil de mantener.'),
                    ('Sansevieria', '59.90', 12, 'Planta sansevieria purificadora de aire.'),
                    ('Ficus Lyrata', '149.90', 6, 'Ficus lyrata elegante para interiores.'),
                    ('Calathea', '79.90', 9, 'Calathea con hojas decorativas.'),
                    ('Bambú de la Suerte', '34.90', 25, 'Bambú de la suerte en agua.'),
                    ('Planta ZZ', '69.90', 11, 'Planta ZZ resistente y fácil de cuidar.'),
                ],
            ),
            (
                'Flores de Temporada',
                'Flores frescas de temporada. Variedad que cambia según la estación del año.',
                [
                    ('Peonías Rosadas 5 tallos', '119.90', 8, 'Peonías rosadas de temporada.'),
                    ('Peonías Blancas 5 tallos', '119.90', 7, 'Peonías blancas elegantes.'),
                    ('Hortensias Azules', '99.90', 10, 'Hortensias azules de temporada.'),
                    ('Hortensias Rosadas', '99.90', 11, 'Hortensias rosadas vibrantes.'),
                    ('Gerberas Mixtas 10 tallos', '89.90', 14, 'Gerberas coloridas y alegres.'),
                    ('Asteres Morados', '79.90', 13, 'Asteres morados de temporada.'),
                    ('Crisantemos Mixtos', '69.90', 16, 'Crisantemos en varios colores.'),
                    ('Alstroemerias 10 tallos', '79.90', 15, 'Alstroemerias duraderas y coloridas.'),
                ],
            ),
            (
                'Arreglos en Caja',
                'Arreglos elegantes presentados en cajas decorativas. Perfectos para regalos especiales.',
                [
                    ('Caja Rosas Rojas 12 tallos', '149.90', 12, 'Caja elegante con rosas rojas.'),
                    ('Caja Rosas Blancas 12 tallos', '149.90', 10, 'Caja con rosas blancas elegantes.'),
                    ('Caja Mixta Premium', '179.90', 9, 'Caja con mezcla de flores premium.'),
                    ('Caja Romántica (corazón)', '199.90', 7, 'Caja en forma de corazón.'),
                    ('Caja Mini Express', '89.90', 15, 'Caja pequeña para detalles rápidos.'),
                    ('Caja Deluxe 24 tallos', '249.90', 5, 'Caja grande con arreglo deluxe.'),
                ],
            ),
            (
                'Centros de Mesa',
                'Centros de mesa elegantes para eventos y celebraciones. Diseñados para impresionar.',
                [
                    ('Centro de Mesa Clásico', '199.90', 6, 'Centro de mesa tradicional elegante.'),
                    ('Centro de Mesa Moderno', '219.90', 5, 'Diseño moderno y sofisticado.'),
                    ('Centro de Mesa Boda', '299.90', 4, 'Centro de mesa especial para bodas.'),
                    ('Centro de Mesa Minimalista', '149.90', 8, 'Diseño minimalista y elegante.'),
                    ('Centro de Mesa Redondo', '179.90', 7, 'Centro de mesa redondo clásico.'),
                    ('Centro de Mesa Largo', '249.90', 5, 'Centro de mesa alargado para mesas grandes.'),
                ],
            ),
            (
                'Accesorios & Complementos',
                'Detalles adicionales para acompañar tus flores favoritas. Todo lo que necesitas para completar tu regalo.',
                [
                    ('Chocolates artesanales 150g', '24.90', 30, 'Chocolates artesanales de alta calidad.'),
                    ('Tarjeta personalizada', '9.90', 100, 'Tarjeta con mensaje personalizado.'),
                    ('Jarrón de vidrio', '39.90', 15, 'Jarrón de vidrio elegante.'),
                    ('Lazo decorativo', '6.90', 60, 'Lazo decorativo para arreglos.'),
                    ('Tarjeta regalo', '49.90', 20, 'Tarjeta de regalo canjeable.'),
                    ('Peluche pequeño', '29.90', 25, 'Peluche pequeño para acompañar.'),
                    ('Vela aromática', '19.90', 40, 'Vela aromática decorativa.'),
                    ('Caja regalo premium', '34.90', 18, 'Caja elegante para regalo.'),
                    ('Globos decorativos', '14.90', 50, 'Set de globos decorativos.'),
                    ('Cinta decorativa', '4.90', 80, 'Cinta decorativa para arreglos.'),
                ],
            ),
            (
                'Arreglos Funerarios',
                'Arreglos respetuosos y elegantes para honrar la memoria. Diseñados con sensibilidad.',
                [
                    ('Corona Funeraria Clásica', '199.90', 5, 'Corona tradicional en tonos blancos.'),
                    ('Arreglo Funerario Blanco', '149.90', 7, 'Arreglo elegante en blanco.'),
                    ('Cruz Floral', '179.90', 6, 'Cruz decorada con flores blancas.'),
                    ('Arreglo Funerario Mixto', '169.90', 6, 'Arreglo con flores blancas y verdes.'),
                    ('Corona Pequeña', '119.90', 8, 'Corona pequeña y delicada.'),
                ],
            ),
        ]

        for order_index, (name, description, products) in enumerate(categories_info, start=1):
            slug = slugify(name)
            category, created = Category.objects.get_or_create(
                slug=slug,
                defaults={
                    'name': name,
                    'description': description,
                    'order': order_index,
                    'is_active': True,
                },
            )
            if not created:
                category.name = name
                category.description = description
                category.order = order_index
                category.is_active = True
                category.save(update_fields=['name', 'description', 'order', 'is_active'])
            for product_data in products:
                if len(product_data) == 4:
                    product_name, price, stock, description = product_data
                else:
                    # Compatibilidad con formato anterior
                    product_name, price, stock = product_data
                    description = product_name
                
                product_slug = slugify(product_name)
                Product.objects.update_or_create(
                    slug=product_slug,
                    defaults={
                        'category': category,
                        'name': product_name,
                        'short_description': product_name,
                        'description': description,
                        'price': Decimal(price),
                        'stock': stock,
                        'is_active': True,
                    },
                )

        SiteConfig.objects.get_or_create(
            store_name='Fleuré - Florería Boutique',
            defaults={
                'primary_color': '#D6336C',
                'secondary_color': '#FFF5F7',
                'contact_email': 'hola@fleure.pe',
                'contact_phone': '+51 999 999 999',
                'whatsapp_number': '+51 999 999 999',
                'address_text': 'Av. Primavera 123, Santiago de Surco, Lima',
                'delivery_zones_text': 'Entregas en Lima Metropolitana. Consulta por zonas especiales.',
                'min_order_amount': Decimal('0.00'),
                'is_maintenance_mode': False,
            },
        )

        self.stdout.write(self.style.SUCCESS('Catálogo inicial cargado correctamente.'))
