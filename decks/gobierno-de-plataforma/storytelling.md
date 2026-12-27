# Una plataforma, bloque a bloque

La gerencia de Tecnología y Producto debe poder dibujar la transición y explicar qué conservaría cada equipo. La pregunta que guía la charla es «¿Por qué corregir un fallo lleva una hora y publicarlo lleva tres días?». El cambio 042 es un caso ficticio de Pagos. Primero se muestra la espera. Después se reconstruye el mismo recorrido con un core de plataforma y se prueba qué sucede si la versión 18 falla. Cobros pone a prueba si la solución funciona para un segundo usuario.

| Escenas | Pregunta para gerencia | Cómo se muestra el cambio |
| --- | --- | --- |
| 1–4 | Si cada área cumplió, ¿por qué hubo tres días de espera? | La corrección atraviesa dos colas. Las dos lecturas hacen visible el coste de coordinación y la ausencia de un responsable del recorrido completo. |
| 5–6 | ¿Qué necesita dominar Pagos? | Cuatro tipos de equipo y tres modos de interacción. Pagos colabora con el core para diseñar la ruta y luego la consume por sí mismo. |
| 7–8 | ¿Qué cambia al formar el core? | Se dibujan las seis solicitudes. Tecnología designa al PEL. Los especialistas que mantienen la ruta pasan a su equipo. Las jefaturas de origen conservan otros servicios. |
| 9–10 | ¿Quién dirige y quién colabora? | El PEL dirige a dos pares. Pagos y Cobros priorizan problemas con el PPO, prueban el contrato con el PTL y acuerdan soporte con el PEL. Los equipos de producto conservan su jefatura. |
| 11–12 | ¿Cómo se dirige un producto interno? | PPO y PTL pueden compartir titular. Observar una entrega, diseñar una interfaz y aprender de un segundo usuario. |
| 13–17 | ¿Qué recibe el usuario? | El cambio 042 pasa del mapa de planos a la interfaz de Pagos. Una vista en dos niveles separa la decisión del equipo de las cuatro capacidades que activa. Seguridad y observabilidad acompañan toda la ruta, incluida la recuperación. |
| 18 | ¿Qué se pierde al priorizar por área? | La primera tarea de cada backlog deja a Pagos sin permiso para revertir. Las seis tarjetas se agrupan por resultado y conservan su identificador. |
| 19–20 | ¿Cómo se decide el orden? | El PPO contrasta las necesidades de ambos dominios. El PTL muestra la dependencia. El PEL aporta capacidad y guardia. Los equipos acuerdan recuperar primero, reutilizar después y retirar la vía anterior al terminar la migración. |
| 21–22 | ¿Qué parte asume cada especialidad? | Leer las columnas por plan y las filas por plano. El equipo de origen conserva la guardia hasta comprobar que el core puede restaurar la ruta. |
| 23–27 | ¿Qué pasa ante un cambio fallido? | El core aplica los controles y conserva evidencia. Pagos interpreta la señal de negocio y decide revertir. |
| 28–33 | ¿Puede Cobros usar lo que construimos con Pagos? | Volver al 042 y ensamblar los bloques para un segundo equipo. Pedir al gerente que identifique una dependencia de su propia organización, quién mantendría el servicio y cómo comprobaría la autonomía del usuario. |

## Lecturas y aplicación

[Team Topologies, Skelton y Pais](https://teamtopologies.com/key-concepts) aporta los tipos de equipo, la carga cognitiva y los modos de interacción. La facilitación puede ser temporal. En este caso la publicación cotidiana se consume como servicio.

[Platform Engineering, Fournier y Nowland, capítulo 5](https://www.oreilly.com/library/view/platform-engineering/9781098153632/ch05.html) distingue al usuario interno del patrocinador y explica cómo descubrir problemas comunes. El [capítulo 9](https://www.oreilly.com/library/view/platform-engineering/9781098153632/ch09.html) aborda la migración y la retirada de plataformas.

El organigrama, los roles y la integración de Infra, Sec y SRE en el core son propuestas de este caso. El mapa adapta la referencia de [AKS Internal Developer Platform](https://github.com/Azure-Samples/aks-platform-engineering).
