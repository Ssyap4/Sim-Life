# Health 110 patient motion pass

- Added visual-only reclining anchors for diagnostics/procedure using actual resident rigs; navigation root stays at verified station approach. Consultation and pharmacy use existing chat/reach motions. Completion and cancellation reset actor pose.
- Vet visit uses a routed approach to a clear landing point, staged lift above table, examination, and staged descent. Early cancellation lowers directly if still over landing; changed location clears session. No teleport across room when a route cannot be found. This is visual interpolation, not a fully hand-attached carry animation.
- Rendered four actual model poses in Chrome (Vlad, Alina, Verdell, Simba), inspected and moved front signage down. Existing station footprint is unchanged. Pharmacy staff moved behind records counter during family visit.
- TypeScript PASS, 22/22 health/motion tests PASS, isolated scene QA PASS. Full live browser/server flow, cancellation across clients and physical iPhone FPS remain unverified. No production changes.
