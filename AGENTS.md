# Project architecture

- Keep modal viewport adaptation centralized in `src/hooks/useModalViewport.ts` and the shared modal styles; shared modal primitives and standalone camera windows use it to avoid competing per-screen keyboard adjustments.