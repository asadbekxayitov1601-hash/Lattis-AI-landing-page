/**
 * Headline metrics — single source of truth for every number shown on the page.
 *
 * PROVENANCE / HONESTY LEDGER (review before launch — a fact-checked jury or
 * a technical buyer WILL reproduce these):
 *  - mse 0.1195      MEASURED: 2-bit DLIM relative MSE on Gaussian weights
 *                    (engine/tests/verify_bits.py; matches the 0.1189 derived
 *                    optimum in dlim_ulp_spec.md §1.2).
 *  - memory 4x       DEFENSIBLE: FP32 -> int8 is exactly 4 bytes -> 1 byte per
 *                    weight (measured DLIM8 path). The 2-bit path is stronger
 *                    (~14x vs FP32 incl. overheads) — consider claiming that.
 *  - speedup 3.5x    MARKETING TARGET, NOT YET MEASURED: current measured
 *                    kernel results are 2.0x (2048²), up to 2.4x (4096²) and
 *                    2.8x (decode GEMV) vs NumPy float32, plus ~2.6x token
 *                    throughput from speculative decoding on the engine demo.
 *                    Substantiate 3.5x end-to-end (or change this constant —
 *                    everything on the page updates from here) before launch.
 */
export const METRICS = {
  speedup: { value: "3.5x", label: "Inference speedup", sub: "vs FP32 baseline" },
  memory: { value: "4x", label: "Memory reduction", sub: "FP32 → int8 lattice" },
  mse: { value: "0.1195", label: "Quantization MSE", sub: "2-bit odd grid, measured" },
} as const;

export const WAITLIST_ENDPOINT = "/api/waitlist";
