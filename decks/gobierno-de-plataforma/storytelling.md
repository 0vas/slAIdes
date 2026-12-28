# La IDP es el producto de IT

La IDP (Internal Developer Platform) es el producto de IT. Pagos y Cobros son sus usuarios internos. El portal es una interfaz de acceso. En la reunión de ingeniería, el líder debe salir con una decisión sobre qué mantener en común, qué conservar en cada dominio y qué inversión aplazar.

El hilo conductor es el pedido 042 de Taller Luna. El comercio quiere cobrar S/ 50 por chat. Pagos ya opera la API. Cobros debe crear un enlace. La autonomía se contrasta observando el segundo lanzamiento, incluida la recuperación de una entrega fallida.

## Recorrido de 26 láminas

| Escenas | Pregunta del líder | Qué muestra la ilustración y por qué avanzar |
| --- | --- | --- |
| 01–03 | ¿Cuál es el producto de IT? | El comercio usa el enlace de Cobros. Cobros usa la IDP de IT. El segundo recorrido define el objetivo de la charla. |
| 04–06 | ¿Dónde se pierde tiempo? | Una conversación aclara la caducidad del enlace. Ocho conexiones señalan el trabajo que dos productos tienen que reconstruir. La atención del equipo se divide. |
| 07–08 | ¿Cuándo dejamos de colaborar en cada entrega? | Las dos lecturas plantean decisiones diferentes. Las interacciones pasan del descubrimiento conjunto al consumo de un servicio. |
| 09–10 | ¿Cuánto debemos construir? | Separa la regla de negocio de la receta de publicación. Prueba la receta antes de automatizarla. |
| 11–12 | ¿De dónde sale la capacidad? | DevOps, Portal, SRE y QA mantienen una ruta común. Se aplaza el rediseño del catálogo y se conserva la guardia. Pagos sigue operando su API. |
| 13–14 | ¿Quién decide? | El PPO fija la visión, el PTL la implementa y el PEL dirige el equipo. Las peticiones se transforman en una capacidad comprobable. |
| 15–16 | ¿Cómo funciona el core? | El PEL coordina consultoría, asesoría y revisión de evidencias. Las cuatro especialidades cubren cinco planos. QA verifica la ruta completa. |
| 17–18 | ¿Por qué un roadmap común? | Un permiso bloquea a Pagos. Las tareas se ordenan por resultado. Cobros repite la recuperación y verifica el pago sintético. |
| 19–20 | ¿Qué pasa si la reversión es peligrosa? | Los bloques muestran dónde se detiene la acción. Cobros adapta la migración y Pagos evita cargos duplicados. |
| 21–23 | ¿Cómo llegamos al comercio? | Del mapa de cinco planos al lanzamiento y su traza. La evidencia permite distinguir una avería de la aplicación de un fallo de telemetría. |
| 24–26 | ¿Qué financiamos después? | Dos entregas asistidas justifican mejorar la guía y probarla con un usuario nuevo. La síntesis reparte decisiones y el recibo cierra el caso. |

## Sustento y límites

Las etiquetas de las notas separan las lecturas de la aplicación al caso. Los números indican capítulos. En las escenas 06 a 12, TT 3 trata la carga cognitiva, TT 5 las cuatro topologías y TT 7 las interacciones. Véanse el [índice de la primera edición](https://itrevolution.com/wp-content/uploads/2022/06/TTOP_excerpt.pdf) y la [explicación de plataforma mínima de los autores](https://teamtopologies.com/key-concepts-content/what-is-a-thinnest-viable-platform-tvp). En las escenas 13 a 17, PE 5 permite preguntar por el valor de la plataforma y PE 10 por la relación con quienes la usan. CASO identifica decisiones propias y MAPA señala la adaptación técnica.


- [Team Topologies](https://teamtopologies.com/key-concepts), de Matthew Skelton y Manuel Pais. Los límites de responsabilidad, la carga cognitiva y el modo de interacción ayudan a elegir cómo compartir trabajo. La plataforma mínima se prueba con el segundo usuario.
- [Platform Engineering, capítulo 5](https://www.oreilly.com/library/view/platform-engineering/9781098153632/ch05.html) y [capítulo 10](https://www.oreilly.com/library/view/platform-engineering/9781098153632/ch10.html), de Camille Fournier e Ian Nowland. La investigación con usuarios y la gestión de expectativas ayudan a diseñar y sostener el producto interno.
- La jerarquía PEL, PPO y PTL, la función dual, la distribución de especialidades y la revisión del proceso son opciones del caso. El ejemplo toma como referencias [AKS](https://github.com/Azure-Samples/aks-platform-engineering) y [NIST SP 800-207](https://csrc.nist.gov/pubs/sp/800/207/final). Las cifras de uso son simuladas.

## Ensayo

Pulsa N para consultar el guion de cada escena e I para abrir el índice. Las notas de `src/notes.json` incluyen tiempos, dirección de escena, narración y transición. La duración estimada es de 27 minutos y 5 segundos. Reconstruye el HTML con `node decks/gobierno-de-plataforma/src/build.mjs` desde la raíz del repositorio.
