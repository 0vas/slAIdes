// Each creation prompt also works when pasted into a fresh agent session.
function create(es, en) {
  return {
    es: `Actúa como slides-builder. Lee AGENTS.md y usa slide-spec-triage y slide-deck-generator de .agents/skills/. Si faltan datos esenciales, hazme hasta tres preguntas antes de crear archivos.

${es}

Guarda el plan en deck.brief.md. Diseña desde cero, sin componentes reutilizables. Ilustra la decisión central y muestra con movimiento qué cambia. Usa recursos locales, el perfil del repositorio y un cierre que invite a crear decks con github.com/0vas/slAIdes y darle una estrella. Valida con slide-visual-qa y entrégame la vista previa local sin publicar.`,
    en: `Act as slides-builder. Read AGENTS.md and use slide-spec-triage and slide-deck-generator from .agents/skills/. If critical details are missing, ask up to three questions before creating files.

${en}

Save the plan in deck.brief.md. Design from scratch without reusable components. Illustrate the central decision and use motion to show what changes. Use local assets and the repository speaker profile. Close by inviting people to make decks with github.com/0vas/slAIdes and star it. Run slide-visual-qa and share the local preview without publishing.`,
  }
}

export const agentPrompts = {
  prepare: {
    es: `Actúa como slides-builder. Lee AGENTS.md, docs/new-deck-agent-guide.md y los archivos SKILL.md de .agents/skills/.

Comprueba si puedes leer las pautas de diseño, el formato del brief y el perfil del ponente. Verifica que estén disponibles Node.js, npm, Make y las dependencias del proyecto.

Dime qué falta y cómo lo resolverías. Por ahora no modifiques archivos ni publiques nada.`,
    en: `Act as slides-builder. Read AGENTS.md, docs/new-deck-agent-guide.md and the SKILL.md files under .agents/skills/.

Check access to the design guidelines, brief format and speaker profile. Check that Node.js, npm, Make and the project dependencies are available.

Tell me what is missing and how you would fix it. Do not edit files or publish anything yet.`,
  },
  talk: create(
    'Crea una charla en español de 20 min para equipos DevOps de nivel intermedio. Ayúdales a elegir qué automatizar primero. Compara dos tareas, dibuja el flujo actual y termina con criterios de decisión. Usa un tono práctico y fondo claro.',
    'Create a 20-minute talk in English for intermediate DevOps teams. Help them choose what to automate first. Compare two tasks, diagram the current workflow and end with decision criteria. Use a practical tone and a light background.',
  ),
  workshop: create(
    'Diseña un taller en español de 45 min para principiantes en observabilidad. Deben localizar la causa de una caída de servicio. Incluye una línea de tiempo, registros ficticios y un ejercicio con solución paso a paso. Tono didáctico, fondo oscuro y sin conexión durante el taller.',
    'Design a 45-minute workshop in English for observability beginners. Help them find the cause of a service outage. Include a timeline, fictional logs and an exercise with a step-by-step solution. Use a teaching tone and a dark background. The workshop must work offline.',
  ),
  proposal: create(
    'Prepara una propuesta en español de 10 min para directivos sin conocimientos técnicos. El objetivo es decidir si financiar un piloto de IA para soporte. Explica el problema, compara dos opciones e incluye riesgos y métricas de éxito. Sin cifras inventadas. Tono ejecutivo y fondo claro.',
    'Prepare a 10-minute proposal in English for nontechnical executives deciding whether to fund an AI pilot for support. Explain the problem, compare two options and cover risks and success metrics. Avoid invented figures. Use an executive tone and a light background.',
  ),
  review: {
    es: `Revisa el deck que acabamos de crear según AGENTS.md y .agents/skills/slide-visual-qa/SKILL.md. Usa el nombre de su carpeta en lugar de <slug>.

Ejecuta make check DECK=<slug> y npm run check:closing -- <slug>. Inspecciona cada diapositiva y cada clic a 1440×900. Comprueba contraste, recortes, navegación y el enlace final al repositorio.

Corrige los errores, repite las pruebas y dame la URL local, la evidencia y lo que no pudiste comprobar. No hagas push.`,
    en: `Review the deck we just created using AGENTS.md and .agents/skills/slide-visual-qa/SKILL.md. Replace <slug> with the deck folder name.

Run make check DECK=<slug> and npm run check:closing -- <slug>. Inspect every slide and click state at 1440×900. Check contrast, clipping, navigation and the final repository link.

Fix any issues, rerun the checks and share the local URL, evidence and anything you could not verify. Do not push.`,
  },
}
