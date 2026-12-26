# Third-Party Notices & License Compatibility

The hub shell (`index.html`), local server scripts (`scripts/`), and original single-file utility pages created by **orzist** are licensed under the **MIT License** (see [LICENSE](./LICENSE)).

This repository integrates several upstream open-source projects inside isolated subdirectories under `tools/`. Each third-party project remains under its own original license:

| Tool Directory | Upstream Project | License | Copyright / Attribution |
|----------------|------------------|---------|-------------------------|
| `tools/cyberchef/` | [gchq/CyberChef](https://github.com/gchq/CyberChef) (v11.7.0) | Apache-2.0 | Crown Copyright / GCHQ |
| `tools/jupyterlite/` | [jupyterlite/jupyterlite](https://github.com/jupyterlite/jupyterlite) + Pyodide kernel | BSD-3-Clause | JupyterLite Contributors |
| `tools/ripes/` | [mortbopet/Ripes](https://github.com/mortbopet/Ripes) (Qt for WebAssembly) | MIT | Morten Borup Petersen |
| `tools/graphviz/` | [@viz-js/viz](https://github.com/mdaines/viz-js) (Graphviz WASM) | MIT / EPL-2.0 (Graphviz) | Michael Daines & Graphviz Authors |
| `tools/digitaljs/` | [tilk/digitaljs](https://github.com/tilk/digitaljs) | ISC | Marek Materzok |
| `tools/z3/` | [Z3Prover/z3](https://github.com/Z3Prover/z3) (`z3-solver` WASM) | MIT | Microsoft Corporation |
| `tools/it-tools/` | [CorentinTh/it-tools](https://github.com/CorentinTh/it-tools) | **GPL-3.0** | Corentin Thomasset |
| `coi-serviceworker.js` | [gzuidhof/coi-serviceworker](https://github.com/gzuidhof/coi-serviceworker) | MIT | Guido Zuidhof |

## License Compatibility Notes for GitHub Publishing

- **GPL-3.0 (`tools/it-tools/`):** `IT-Tools` is distributed under the GNU General Public License v3.0. In this workspace it is kept **strictly isolated** as a separate static web app loaded inside an `<iframe>` and is **not** statically linked into the MIT hub code. If you redistribute the compiled `tools/it-tools/` bundle publicly, you must comply with GPL-3.0 obligations (provide license text and corresponding source code or link to the exact upstream commit).
- **Apache-2.0 (`tools/cyberchef/`):** Keep the original `LICENSE.txt` notice files shipped inside `tools/cyberchef/`.
- **MIT / BSD-3-Clause / ISC:** Compatible with redistribution provided original copyright notices remain intact.
- **Note on GitHub repo size:** Large prebuilt binaries (`tools/cyberchef/`, `tools/ripes/`, `tools/z3/z3-built.wasm`) are ~35–80 MB each. Standard GitHub recommends keeping individual files under 50 MB (hard limit 100 MB) — consider Git LFS or release artifacts if pushing directly to GitHub.
