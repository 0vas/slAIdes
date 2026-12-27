# Una plataforma, bloque a bloque

Borrador para gerencia de Tecnología y Producto en español, 30 minutos estimados. El objetivo es que gerencia pueda explicar la transición desde áreas separadas hacia un core que opera un producto interno. Caso ficticio del cambio 042 en Pagos, métricas simuladas. PPO y PTL son pares bajo PEL. PPO y PEL coordinan la visión. La función dual PPO + PTL es opcional. La facilitación deja de ser una dependencia operativa en este modelo.

## Guion y prueba de aceptación

[Relato y decisiones por escena](storytelling.md)

- Apertura y tensión. El cambio 042 atraviesa dos colas. Contrastar el mismo cambio con la publicación por autoservicio.
- Organización. Reunir especialistas por capacidad, dibujar la estructura real y simular una negociación con dos equipos de producto.
- Arquitectura y operación. Cruzar los cinco planos con una tarea, contrastar herramienta y práctica, probar una denegación y una reversión.
- Cierre. Las láminas 29–33 ensamblan cinco bloques con espigas. El modelo distingue la infraestructura común de la responsabilidad de cada producto.
- Ilustración editorial original en tinta, papel, granate y coral. Los cinco bloques isométricos acompañan al cambio 042. Cada uno conserva su número, color y función. De F13 se toma el contraste de escala y de DevEx el seguimiento de un objeto en movimiento. Sin componentes de otros decks.
- Verificar primero apertura, jerarquía y cierre. Ejecutar story.test.mjs, make check y check:closing. Revisar cada estado a 1440×900, geometría de la jerarquía, navegación, versión sin movimiento, PDF y enlace final.
## Fuentes y activos
- Matthew Skelton y Manuel Pais, Team Topologies (IT Revolution, 2019). https://teamtopologies.com/book y https://teamtopologies.com/key-concepts
- Camille Fournier e Ian Nowland, Platform Engineering: A Guide for Technical, Product, and People Leaders (O’Reilly, 2024). Capítulos 2, 4, 5 y 9. https://www.oreilly.com/library/view/platform-engineering/9781098153632/
- Portadas locales para identificar ambas obras. Derechos de sus respectivos titulares, uso bibliográfico, sin relicenciar. Orígenes detallados en public/media/sources.md. Diagramas originales y tipografía local.

- Mapa adaptado del diagrama AKS Internal Developer Platform compartido por el usuario. https://github.com/Azure-Samples/aks-platform-engineering
- Acceso y trazas https://csrc.nist.gov/pubs/sp/800/207/final y https://opentelemetry.io/docs/concepts/signals/traces/
- La jerarquía, el rol dual y el retiro de la intermediación son decisiones del modelo solicitado. Las obras se sintetizan por separado.

## Entrega local

33 escenas y 76 estados a 1440×900, notas de exposición y PDF con los estados resueltos. El orden del mapa es espacial. La secuencia de publicación es un ejemplo de uso del servicio. Sec y SRE operan durante toda la ruta. La secuencia final se genera desde src/assembly.mjs.

Editar src/ y regenerar con `node decks/gobierno-de-plataforma/src/build.mjs`. Pruebas en `node --test decks/gobierno-de-plataforma/src/story.test.mjs`, `make check DECK=gobierno-de-plataforma` y `npm run check:closing -- gobierno-de-plataforma`. Flechas para recorrer, N para notas, I para índice y M para movimiento reducido. Perfil y QR del repositorio, cierre en español con enlace a GitHub.

## Criterio de comprensión

Un gerente debe poder dibujar el antes y el después, explicar qué carga se retira, distinguir colaboración de autoservicio y asignar el mantenimiento de la ruta y de cada aplicación. Dos diagramas conectan las lecturas con el caso. La transferencia de guardia incluye una salida segura. El último montaje demuestra cómo un segundo equipo aprovecha el trabajo del primero. Separar las ideas de los autores de la jerarquía local. Sin petición de financiación ni calendario impuesto.

## Transición visible

Las escenas 7–10 mantienen las posiciones de Pagos y Cobros. Mostrar las seis dependencias, abrir una línea bajo el PEL, transferir a los especialistas que mantienen la ruta y conservar los servicios restantes en origen. Distinguir reporte jerárquico, trabajo compartido y uso cotidiano. Mostrar qué recibe y devuelve cada rol. Verificar el avance y el retroceso, el organigrama final y la lectura estática.

## Construcción del roadmap

Seguir seis tareas de Infra, Sec y SRE hasta dos resultados para usuarios. Mostrar el desacuerdo entre equipos, la prioridad propuesta por el PPO, las dependencias que descubre el PTL y la decisión de capacidad del PEL. Mantener el backlog técnico vinculado al resultado y las prioridades de negocio en cada dominio. Cruzar producto, ingeniería y operación con los cinco planos sin crear cinco equipos. Probar la reversibilidad de las tarjetas y la lectura estática.

## Revisión visual integral

Seguir el cambio 042 desde las colas de Pagos hasta su reversión y la adopción por Cobros. Conservar las 33 escenas y las interacciones. Reducir en al menos un tercio las palabras de los fotogramas finales, trasladar explicaciones a notas, sustituir la primera matriz por una sección ilustrada y mantener una sola matriz de responsabilidades. Verificar los fotogramas a 1440 × 900, los estados reversibles, la navegación y el PDF.

Se revisaron las 33 escenas y sus 76 estados. El recuento aproximado de palabras visibles en los estados finales pasó de 1863 a 1151, sin encabezados, pies ni notas. La narración ampliada queda en las notas de cada escena.
