# Project architecture

- Keep modal viewport adaptation centralized in `src/hooks/useModalViewport.ts` and the shared modal styles; shared modal primitives and standalone camera windows use it to avoid competing per-screen keyboard adjustments.
- Conference history uses admin-gated RPCs and immutable event records; stock operations remain in their existing flows and register conference events only after the operation succeeds, never retrying the stock operation because event linking failed.
