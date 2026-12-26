# orzist — Static DevTools Hub

Minimal, distraction-free personal static web hub integrating **36 open-source & client-side engineering tools** for **Computer Science, Computer Engineering, RISC-V, Networking, Competitive Programming, and Linux Systems**.

Live review: https://orzist.github.io/CP-CS-CE-web-toolkit/

> *Understand systems. Build things. Question everything.*
> `orzist // veni, vidi, AC.`

## Features

- **Minimalist technical UI** — monochrome light/dark theme synced across custom tools, collapsible sidebar (`[x]` / `Ctrl+B`), zero visual clutter.
- **Fast navigation** — `Ctrl+K` Command Palette (fuzzy search over names, categories, tags, actions) and Vim-style bottom command line (`:` / `/`).
- **Performance & Memory** — Node.js async static server (`scripts/serve.mjs`) with 64 MB in-memory `gzip` cache, Brotli (`.br`) / Gzip (`.gz`) passthrough, `ETag`/`304`, 1-year `immutable` caching for WASM/JS/CSS/fonts, `COOP`/`COEP` headers for `SharedArrayBuffer`, per-tool lazy loading, LRU iframe cap (max 4 cached frames), and manual `unload`.
- **Author / Blog page** — dedicated `#blog` (`Alt+B`) view for **orzist**.

## Included Tools (36)

### Bundled Open-Source Apps
| Tool | Source | Description |
|------|--------|-------------|
| **CyberChef** | `gchq/CyberChef` (v11.7.0) | Encoding, crypto, hashing, data analysis |
| **JupyterLite** | `jupyterlite` + Pyodide | Client-side Python notebooks |
| **Ripes** | `mortbopet/Ripes` (Qt WASM) | Visual RISC-V architecture & pipeline simulator |
| **Graphviz** | `@viz-js/viz` (WASM) | Live DOT editor, SVG/PNG export |
| **DigitalJS** | `tilk/digitaljs` | Interactive digital logic circuit simulator |
| **Z3** | `Z3Prover/z3` (WASM) | SMT-LIB2 theorem prover |
| **IT-Tools** | `CorentinTh/it-tools` | Collection of developer utilities |

### RISC-V, CPU Design & Architecture
- **RV32I Sim** (`tools/riscv/`) — assembler, 32-bit encoder, step/run simulator, ABI regs, memory & `ecall`
- **RV32I Decoder** (`tools/rv-encoder/`) — 32-bit word bitfield decoder (R/I/S/B/U/J)
- **RV ABI / CSR / Syscalls** (`tools/rv-abi/`) — searchable calling convention, CSRs & Linux syscalls
- **5-Stage Pipeline** (`tools/rv-pipeline/`) — IF/ID/EX/MEM/WB diagram, data hazards, forwarding & CPI
- **ELF / WASM Inspector** (`tools/rv-elf/`) — header parser (`e_machine=0xF3` RISC-V) & 256B hex dump
- **Branch Predictor Sim** (`tools/rv-branch/`) — 1-bit, 2-bit saturating, GShare comparison
- **CPU & Cache Sim** (`tools/cpu-calc/`) — set-associative cache (LRU/FIFO), AMAT & Amdahl's Law
- **IEEE 754 Inspector** (`tools/ieee754/`) — interactive float32/64 bit flipper
- **Bitwise 32-bit** (`tools/bitwise/`) — bit grid, shifts, rotates, popcount, CLZ/CTZ, `bswap32`

### Networking & Security
- **Subnet / CIDR** (`tools/subnet/`) — IPv4 CIDR, masks, RFC classification, subnet splitting
- **Net Monitor** (`tools/net-tools/`) — BDP/TCP window, transfer time, `ss`/`tcpdump`/`ip`/`mtr` generator, ports table
- **Packet Hex Decoder** (`tools/net-packet/`) — raw IPv4/TCP/UDP header & flags decoder
- **IPv6 Tool** (`tools/net-ipv6/`) — expand, RFC 5952 compress, scope & binary prefix
- **BPF / Wireshark Builder** (`tools/net-bpf/`) — `tcpdump` capture & Wireshark display filters
- **LPM Router** (`tools/net-routing/`) — longest-prefix-match routing table simulator
- **OpenSSL / TLS** (`tools/net-tlscert/`) — SAN cert, inspect, `s_client` handshake & key-match generator
- **HTTP & DNS Ref** (`tools/http-ref/`) — status codes, DNS records, security/isolation headers

### CS / CP, Linux & Utilities
- **CP Toolkit** (`tools/cp-calc/`) — BigInt primality, factoring, `phi(n)`, modular arithmetic, base/bits
- **Graph / Complexity** (`tools/cp-ds/`) — edge list analyzer (BFS/CC/bipartite/topo) & Big-O table
- **Regex**, **JSON**, **JWT Decoder**, **Hash / CRC32**, **Encoding (UTF-8/Base64/URL/Hex)**, **Text Diff (LCS)**, **chmod / umask / Signals**, **Cron Parser**, **Scratchpad Editor**
- **Reference Library** (`tools/library/`) — distro-agnostic primary docs (kernel.org, man7, RFC Editor, RISC-V Specs, Agner Fog, OSTEP, cppreference, Rust Book, CP-Algorithms) + offline quick cards

## Run Locally

```powershell
# Recommended (Node.js async + RAM gzip cache + Brotli + immutable cache):
node scripts\serve.mjs 8080

# Fallback (Python):
python scripts\serve.py 8080
```

Or double-click **`start.bat`** on Windows, then open `http://127.0.0.1:8080/`.

## Keyboard Shortcuts & CLI

- `Ctrl + K`: Command palette
- `:` or `/`: Focus bottom command bar (`help`, `ls`, `open <name>`, `find <query>`, `calc <expr>`, `theme [light|dark]`, `unload`, `reload`, `popout`, `full`, `status`, `whoami`, `clear`)
- `Ctrl + B`: Toggle sidebar
- `Alt + 0`: Index · `Alt + B`: About / Blog · `Alt + 1..9`: Switch tools

## License

Original hub code and custom single-file tools are licensed under the **MIT License** ([LICENSE](./LICENSE)).
Bundled third-party projects under `tools/` remain under their respective licenses — see **[NOTICE.md](./NOTICE.md)** for full attribution and GPL-3.0 / Apache-2.0 compatibility notes.
