# Incumbent visual system

Lab extensions preserve the existing RAG Quest identity rather than redesign
the application shell. Authority: src/index.css, src/design/widgets/RealParamLab.tsx,
and src/design/Button.tsx. Product truth: PRODUCT.md.

Use --rq-* surface, text, cluster, motion tokens. Existing typography is
Bricolage Grotesque for headings, Instrument Sans for controls/prose, JetBrains
Mono for code, numeric data, and measurements. No new palettes or component
hex literals.

Lab mode is Operate/Read: inspect evidence, make an intervention, understand
its result. The hierarchy is objective, setup/action, benchmark requirements,
selected-query evidence, and Ship. Causal diagrams depict actual operations;
they are not decorative pictures. Context positions do not imply model
attention. Every-query and aggregate requirements must be visibly distinct.

Use existing restrained borders and compact controls. New information should
not multiply ornamental cards. Tables may scroll inside their region on a
narrow display; the document must not overflow. Short selectable options
remain visible. System defaults and unselected learner responses are distinct.

Keyboard actions do not animate. Optional movement conveys a state change,
uses transform/opacity, and respects reduced motion. Static before/after
states remain understandable without animation.

Success is an accessible, evidence-honest manipulation loop with readable
mobile results and no automatic answer disclosure. Review at desktop and
360px together after functionality is complete.
