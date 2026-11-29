# Owner approval

Jake, in chat, 2026-11-29, in reply to the request to sign off the Hand Lab and portfolio specs: "signed off hold off on higgs"

Site base commit: 1fc8251. Spec commit: bf40841b4388b500ea1242323bb21597ce1dc7fc

```
2883dddb2de4e8805004b0e9d84db4cccd2d75f321c76a7fa38cda7d02860568  docs/3d-worlds/spec.md
e5e534417bce8a77f6ce069543fca8cc5da7ad186f8cbcee7ed05ec93fb26418  scripts/accept-3d.sh
23b891f9c01eeb7f10c6bf104810fcc39bf856c194968a1eba3cae5e34386f78  scripts/accept-3d.mjs
```

Acceptance command: ./scripts/accept-3d.sh

## Auto-sign fix, 2026-11-29

Harness timing only, no change to what is required: the "loader is shown on first paint" check looked for the loader only after the page had fully loaded, by which time a correctly working loader (visible for about 1.9 s with real progress, measured separately) had already finished. The check now starts watching at navigation commit and still requires the loader to be visible. Made under Jake's standing "yes auto sign" (2026-10-27) for consistency-only fixes.

New hash: `cd2c638a8d5160dafeb8ab74b7449be602c982194e19af21361eca99fba6e754  scripts/accept-3d.mjs`
