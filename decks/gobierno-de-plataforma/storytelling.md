# Una plataforma, bloque a bloque

La gerencia de Tecnología y Producto debe poder dibujar la transición y explicar qué conservaría cada equipo. La pregunta que guía la charla es «¿Por qué corregir un fallo lleva una hora y publicarlo lleva tres días?». El cambio 042 es un caso ficticio de Pagos. Primero se muestra la espera. Después se reconstruye el mismo recorrido con un core de plataforma y se prueba qué sucede si la versión 18 falla. Cobros pone a prueba si la solución funciona para un segundo usuario.

| Escenas | Pregunta para gerencia | Cómo se muestra el cambio |
| --- | --- | --- |
| 1–4 | Si cada área cumplió, ¿por qué hubo tres días de espera? | La corrección atraviesa dos colas. Las dos lecturas hacen visible el coste de coordinación y la ausencia de un responsable del recorrido completo. |
| 5–6 | ¿Qué necesita dominar Pagos? | Cuatro tipos de equipo y tres modos de interacción. Pagos colabora con el core para diseñar la ruta y luego la consume por sí mismo. |
| 7–8 | ¿Qué cambia al formar el core? | Se dibujan las seis solicitudes. Tecnología designa al PEL. Los especialistas que mantienen la ruta pasan a su equipo. Las jefaturas de origen conservan otros servicios. |
| 9–10 | ¿Quién dirige y quién colabora? | El PEL orquesta el core. Pagos pide un botón y Cobros pide soporte continuo. El PPO identifica una necesidad común y propone recuperación autónoma. El PTL demuestra cómo volver a la versión anterior. |
| 11–12 | ¿Quién marca el rumbo? | El PPO combina la estrategia de continuidad de negocio con evidencia de los usuarios. Puede asumir también el diseño técnico si tiene la capacidad y el tiempo. |
| 13–17 | ¿Qué recibe el usuario? | El cambio 042 pasa del mapa de planos a la interfaz de Pagos. La lámina 16 reúne cinco especialidades bajo un mismo rol de Platform Engineer. La reversión muestra qué aporta cada una y qué resultado comparten. Seguridad y observabilidad acompañan toda la ruta, incluida la recuperación. |
| 18 | ¿Qué se pierde al priorizar por área? | Infra conserva la v17 y SRE detecta el fallo. Sec tiene el permiso en segundo lugar. El PPO prioriza la recuperación y el PEL coordina las tres especialidades. |
| 19–20 | ¿Qué cambia al probar la vuelta? | El PTL descubre que la v17 necesita el campo importe. Mantener ambos campos sincronizados permite ensayar la reversión con Pagos. Cobros reutiliza la ruta antes de retirar la anterior. |
| 21–22 | ¿Qué parte asume cada especialidad? | Leer las columnas por plan y las filas por plano. El equipo de origen conserva la guardia hasta comprobar que el core puede restaurar la ruta. |
| 23–27 | ¿Qué pasa ante un cambio fallido? | El core aplica los controles y conserva evidencia. Pagos interpreta la señal de negocio y decide revertir. |
| 28–33 | ¿Puede Cobros usar lo que construimos con Pagos? | Volver al 042 y ensamblar los bloques para un segundo equipo. |
| 34 | ¿Quién mantiene el conjunto? | El PEL coordina personas y operación. PPO y PTL son pares. Leer el mapa en dos direcciones. Pagos y Cobros aportan evidencia al PPO y usan el portal. El core convierte el roadmap en una ruta de entrega con seguridad y observabilidad transversales. Comprobar el beneficio al volver a la v17. |

## Lecturas y aplicación

[Team Topologies, Skelton y Pais](https://teamtopologies.com/key-concepts) aporta los tipos de equipo, la carga cognitiva y los modos de interacción. La facilitación puede ser temporal. En este caso la publicación cotidiana se consume como servicio.

[Platform Engineering, Fournier y Nowland, capítulo 5](https://www.oreilly.com/library/view/platform-engineering/9781098153632/ch05.html) distingue al usuario interno del patrocinador y explica cómo descubrir problemas comunes. El [capítulo 9](https://www.oreilly.com/library/view/platform-engineering/9781098153632/ch09.html) aborda la migración y la retirada de plataformas.

El [capítulo 10](https://www.oreilly.com/library/view/platform-engineering/9781098153632/ch10.html) ayuda a distinguir la gestión de interesados de la investigación con usuarios. Los símiles de la cocina, la arquitectura y el viaje son recursos propios para explicar estas ideas.

El organigrama, los roles y la integración de Infra, Sec y SRE en el core son propuestas de este caso. El mapa adapta la referencia de [AKS Internal Developer Platform](https://github.com/Azure-Samples/aks-platform-engineering).
