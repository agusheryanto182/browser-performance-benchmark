# Project Review — Browser Performance Benchmark

**Tanggal:** 2026-07-26
**Reviewer:** Claude Code (audit otomatis + manual)
**Commit yang diperiksa:** `7658084` (master, working tree clean)
**Metode:** menjalankan seluruh quality gate + audit kode inti dan seluruh adapter (CLI, Playwright, extension, bookmarklet, GitHub Action) untuk mencari bug nyata.

---

## 1. Ringkasan Eksekutif

Secara keseluruhan proyek dalam **kondisi sehat**. Semua quality gate lulus, arsitektur bersih, dan cakupan tes sangat tinggi. Tidak ditemukan bug _critical_ yang membuat fungsi inti (engine, analyzer, compare) menghasilkan angka salah pada input browser yang wajar.

Namun ada **beberapa bug nyata yang perlu diperbaiki** — yang paling penting terkonsentrasi di **GitHub Action**: dua bug menyebabkan output regresi Action **tidak berfungsi justru pada saat ada regresi** (kasus utama Action itu ada). Selain itu ada satu memory-leak di resource collector dan beberapa masalah minor UX/dokumentasi.

Ada juga **temuan proses**: commit "Phase 12" ternyata **salah label** — pesannya mengklaim "user authentication & security features & tests", padahal diff-nya hanya README + lockfile.

| Kategori                                      | Status                                     |
| --------------------------------------------- | ------------------------------------------ |
| Unit/integration test                         | ✅ 154 lulus (20 file)                     |
| Coverage                                      | ✅ 98.7% stmt / 91.4% branch / 97.95% func |
| ESLint                                        | ✅ bersih                                  |
| Prettier                                      | ✅ bersih                                  |
| JSDoc typecheck (`tsc`)                       | ✅ bersih                                  |
| Build (bookmarklet + extension + page-runner) | ✅ deterministik, tanpa drift              |
| Bug fungsional ditemukan                      | ⚠️ 6 (2 high, 2 medium, 2 low–medium)      |
| Masalah proses/dokumentasi                    | ⚠️ 3 low                                   |

---

## 2. Hasil Quality Gate

```
Test Files  20 passed (20)
     Tests  154 passed (154)
Coverage    Statements 98.7% | Branch 91.4% | Funcs 97.95% | Lines 98.91%
lint        ✅ eslint bersih
format      ✅ prettier bersih
typecheck   ✅ tsc --noEmit bersih
build       ✅ bookmarklet 42.0kb, extension page 39.9kb, page-runner 39.2kb
```

Verifikasi tambahan yang saya jalankan sendiri:

- `npm run build` bersifat **deterministik** — tidak menghasilkan diff pada working tree (tidak ada artefak `dist/` basi yang ter-commit; `dist/` memang di-`.gitignore`).
- Contoh end-to-end `node packages/core/examples/phase8-compare.mjs` berjalan benar (mis. FCP 100→160 dihitung sebagai regresi 60.0%, schema `result=1.4.0` / `comparison=1.0.0`).
- Versi schema **konsisten** di seluruh kode (`SCHEMA_VERSION=1.4.0`, `COMPARISON_SCHEMA_VERSION=1.0.0`).

---

## 3. Temuan Bug (diurutkan berdasarkan severity)

### 🔴 HIGH-1 — GitHub Action selalu melaporkan `regression-count=0` (regex sed rusak)

**File:** `adapters/github-action/action.yml:74`

```bash
count=$(sed -n 's/.*Regressions=\([0-9]*\).*/\1/p' /tmp/bpb-compare-stdout.txt | head -n1)
```

Baris ringkasan CLI adalah `Regressions=3 improvements=1 hasRegressions=true`. Karena `.*` bersifat _greedy_, `.*Regressions=` mencocokkan kemunculan **terakhir** substring `Regressions=` — yaitu yang di dalam `has`**`Regressions=`** — sehingga grup tangkap `\([0-9]*\)` mencocokkan string kosong sebelum `true`.

**Terverifikasi empiris:**

```
input : Regressions=3 improvements=1 hasRegressions=true
regex sekarang → count=''      (→ output resolve ke 0)
regex ber-anchor → count='3'   (benar)
```

**Dampak:** output `regression-count` Action **selalu 0**, berapapun jumlah regresi sebenarnya.
**Perbaikan:** anchor regex, mis. `sed -n 's/^Regressions=\([0-9]*\).*/\1/p'`.

---

### 🔴 HIGH-2 — Action melewati penulisan output & job summary tepat saat ada regresi

**File:** `adapters/github-action/action.yml:57-83`

Script memakai `set -euo pipefail` dan mem-pipe CLI lewat `| tee` (baris 66). Ketika ada regresi **dan** `fail-on-regression=true` (default, baris 23), CLI keluar dengan kode `1`; `pipefail` merambatkannya dan `set -e` **membatalkan step di baris 66** — sebelum baris 68-83 sempat berjalan.

**Dampak (pada kasus regresi — justru kasus terpenting):**

- `has-regressions` dan `regression-count` **tidak pernah** ditulis ke `$GITHUB_OUTPUT`, sehingga step lanjutan (walau `continue-on-error`) membaca output kosong.
- Markdown diff **tidak pernah** ditambahkan ke `$GITHUB_STEP_SUMMARY` — laporan _apa_ yang mengalami regresi tidak pernah muncul.

**Perbaikan:** tangkap exit code tanpa membatalkan (mis. `set +e` di sekitar pipeline atau `|| rc=$?`), tulis output & summary, lalu `exit "$rc"` di akhir.

---

### 🟠 MEDIUM-1 — Memory leak pada resource collector (`seen` Set) saat redaksi query aktif

**File:** `packages/core/src/collectors/resourceCollector.js` — insert `:66` vs eviction `:78-80`

Key dedup dibangun dari entry **mentah** saat insert, tapi dari entry **ternormalisasi/teredaksi** saat eviction:

- Insert (`:66`): `` `${record.name}|${record.startTime}|...` `` → URL mentah (dengan `?query`).
- Eviction (`:78-80`): `` `${removed.name}|...` `` → `removed.name` sudah teredaksi (query dibuang).

Saat `redactQueryParams: true` dan jumlah resource melewati `resourceBufferSize` (default 1000), `seen.delete(...)` dipanggil dengan key yang tidak pernah dimasukkan, sehingga key asli tidak pernah dihapus.

**Terverifikasi:**

```
add key   : https://x.com/a?q=1|1|1|10
evict key : https://x.com/a|1|1|10
keys equal: false
```

**Dampak:** sesi SPA panjang dengan redaksi aktif dan >1000 resource ber-query → Set `seen` tumbuh tanpa batas (satu entry basi per resource yang dievict) = memory leak nyata. Masalah sama juga muncul (tanpa redaksi) bila field numerik mentah hilang (`undefined` → string `"undefined"` di add-key, tapi `0` di evict-key). Array `resources` tetap ter-cap dengan benar; hanya bookkeeping `seen` yang bocor.
**Perbaikan:** hitung key eviction dari field mentah yang sama seperti saat insert, atau key konsisten dari entry ternormalisasi di kedua sisi.

---

### 🟠 MEDIUM-2 — `working-directory` Action mematahkan path input relatif bagi konsumen eksternal

**File:** `adapters/github-action/action.yml:47-61`

`working-directory: ${{ github.action_path }}/../..` mengarahkan CWD ke root checkout Action itu sendiri (benar untuk menemukan `adapters/cli/bin/bpb.mjs`). Tapi `$BEFORE`/`$AFTER` diteruskan langsung ke CLI yang membacanya relatif terhadap CWD (`compareCommand.js:21`). Saat Action dipakai dari repo lain via `uses:`, `github.action_path` menunjuk ke `_actions/...`, **bukan** `$GITHUB_WORKSPACE`, sehingga path relatif dari user (mis. `before.json`) di-resolve terhadap checkout Action dan gagal `ENOENT`. Hanya bekerja saat dijalankan di dalam repo ini sendiri.
**Perbaikan:** resolve CLI lewat path absolut `${{ github.action_path }}` dan biarkan CWD tetap di workspace.

---

### 🟡 LOW–MEDIUM-1 — `bpb --help` / `bpb -h` gagal dengan "Unknown command" dan exit 2

**File:** `adapters/cli/src/parseArgs.js:11` + `adapters/cli/bin/bpb.mjs:37`

`parseArgs` selalu memperlakukan token pertama sebagai `command`, jadi `bpb --help` menetapkan `command = '--help'` (bukan flag). Pengecekan help di `main` (`flags.help === true`) hanya bekerja bila `--help` muncul _setelah_ sebuah command. Akibatnya konvensi help paling umum gagal:

```
$ bpb --help  → "Unknown command: --help"  exit=2
$ bpb -h      → "Unknown command: -h"       exit=2
```

(`bpb` tanpa argumen dan `bpb help` bekerja benar.)
**Perbaikan:** perlakukan token pertama `--help`/`-h`/`help` sebagai permintaan help sebelum memperlakukannya sebagai command.

---

### 🟡 LOW–MEDIUM-2 — `responseStatus === 0` (cross-origin opaque) dihitung sebagai status HTTP nyata

**File:** `packages/core/src/analyzers/networkAnalyzer.js:121,148` (+ guard `engine/benchmarkEngine.js:253`)

Untuk respons cross-origin opaque, Resource Timing Chrome memberi `responseStatus = 0`. `toApiSummary` mempertahankan `0` (`:121`), lalu `analyzeNetwork` membentuk `statusKey = String(0) = '0'` (`:148`) alih-alih `'unknown'`.

**Dampak:** halaman yang seluruh API-nya cross-origin tanpa `Timing-Allow-Origin` → `statusCounts` melaporkan `{ "0": N }` (status tak bermakna), `unknownStatusCount` tetap `0`, sehingga guard engine `unknownStatusCount === count` tak pernah aktif dan warning "HTTP status unavailable for all API-like resources" salah ter-suppress.
**Perbaikan:** perlakukan `0` (dan negatif) sebagai tidak tersedia (`unknown`).

---

## 4. Masalah Proses & Dokumentasi (Low)

### P-1 — Commit "Phase 12" salah label (git history menyesatkan)

**Commit:** `7658084` — _"feat: implement Phase 12 with enhanced user authentication, introducing new security features and updating documentation and tests"_

Diff sebenarnya **hanya** menyentuh:

- `README.md` (menandai Phase 11 selesai, menambah link guide CI)
- `package-lock.json` (menambah dependensi Playwright)

**Tidak ada** kode autentikasi, **tidak ada** fitur keamanan, **tidak ada** tes baru. Faktanya konstanta `PHASE` masih `11` dan tabel status README pun berhenti di Phase 11. Ini murni commit dokumentasi tapi berlabel `feat` fitur besar → history menyesatkan. Sebaiknya pesan commit diperbaiki/di-amend menjadi `docs:` yang jujur.

### P-2 — `--fail-on-regression` default `true` bertentangan dengan dokumentasi CLI

**File:** `adapters/cli/src/compareCommand.js:49` vs `adapters/cli/README.md:33`

Default flag adalah `true`, tapi README ("Exit code `1` when `--fail-on-regression` and regressions exist") dan help text (`[--fail-on-regression]`) menyajikannya seakan _opt-in_. Jadi `bpb compare` yang hanya ingin menghasilkan laporan diff akan **tak terduga exit 1** saat ada regresi. Pilih salah satu: ubah default ke `false`, atau perbaiki dokumentasi. (Action selalu mengirim flag eksplisit, jadi ini murni isu CLI langsung.)

### P-3 — Penanda fase basi (kosmetik)

- `packages/core/src/utils/packageInfo.js:17` → `PHASE = 11`
- `packages/core/src/index.js` header menyebut "Phase 8"
- Tabel status README tidak mencantumkan Phase 12

Tidak memengaruhi fungsi, tapi sebaiknya diselaraskan.

---

## 5. Area yang Diperiksa & Bersih

Untuk menghindari kesan "semuanya rusak" — bagian-bagian berikut diaudit menyeluruh dan **tidak** ditemukan bug nyata:

- **Matematika compare** (`metricDiff.js`, `diffResources.js`, `compare.js`): threshold regresi/improvement, guard pembagian-nol (`before !== 0 → null`), inversi `higherIsWorse`, penanganan null/added/removed — semua benar.
- **Analyzers** (`bundleAnalyzer`, `cacheAnalyzer`, `compressionAnalyzer`): penanganan array kosong, seleksi `largest`/`slowest` dengan sentinel `-1`, akumulasi ukuran, logika tanda kompresi — benar.
- **Collectors** (`navigation`, `paint`): penanganan field hilang via `readTimingNumber`, fallback observer buffered/entryTypes, hasil paint parsial — sehat; tak ada race pada `stop()`.
- **Engine lifecycle** (`benchmarkEngine.js`): state machine, auto-close navigasi terbuka saat `stop()`, `Math.max(0, …)` pada durasi, cleanup — benar.
- **Playwright adapter**: injeksi idempoten (cek `window.__BPB_RUNNER__`), cek flag `ok` start/stop, cleanup browser di `finally` bebas leak.
- **Extension MV3** & **bookmarklet**: injeksi MAIN-world, message passing (`results[0].result` + fallback), guard skema URL, mount idempoten, lifecycle/reset — benar.
- **CI workflow** (`.github/workflows/ci.yml`): format → lint → typecheck → coverage → build; sound.
- **CLI parsing** (selain isu help): guard `NaN` pada `settle-ms`/threshold, try/catch untuk file hilang / JSON rusak — benar.

---

## 6. Rekomendasi Prioritas

| #   | Prioritas  | Aksi                                                     | File                                |
| --- | ---------- | -------------------------------------------------------- | ----------------------------------- |
| 1   | 🔴 High    | Anchor regex `sed` agar `regression-count` benar         | `action.yml:74`                     |
| 2   | 🔴 High    | Jangan abort sebelum menulis output/summary saat regresi | `action.yml:57-83`                  |
| 3   | 🟠 Medium  | Samakan key insert vs eviction pada `seen` (fix leak)    | `resourceCollector.js:66,78-80`     |
| 4   | 🟠 Medium  | Resolve CLI via path absolut, CWD tetap di workspace     | `action.yml:47-61`                  |
| 5   | 🟡 Low-Med | Tangani `--help`/`-h` sebagai token pertama              | `parseArgs.js` / `bpb.mjs`          |
| 6   | 🟡 Low-Med | Perlakukan `responseStatus===0` sebagai `unknown`        | `networkAnalyzer.js:121,148`        |
| 7   | 🟡 Low     | Selaraskan default `--fail-on-regression` dengan docs    | `compareCommand.js:49`              |
| 8   | 🟡 Low     | Perbaiki pesan commit Phase 12 & penanda fase basi       | git / `packageInfo.js` / `index.js` |

**Catatan positif:** temuan #1, #2, #4 berada di GitHub Action (yang tidak ter-cover unit test dan tidak berjalan di CI) — itulah sebabnya lolos meski coverage 98.7%. Menambahkan satu test integrasi shell untuk Action akan menutup celah ini.

---

## 7. Resolusi (diterapkan 2026-07-26)

Semua rekomendasi telah diperbaiki dalam commit yang sama dengan review ini. Ringkasan:

| #   | Status     | Perubahan                                                                                                                                                                                                                     |
| --- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | ✅ Fixed   | `action.yml` — regex `sed` di-anchor (`s/^Regressions=…`). Terverifikasi: sekarang `regression-count=3` bukan `0`.                                                                                                            |
| 2   | ✅ Fixed   | `action.yml` — `set +e` + `PIPESTATUS[0]` menangkap exit code; output & summary ditulis lebih dulu, lalu `exit "$rc"` di akhir.                                                                                               |
| 3   | ✅ Fixed   | `resourceCollector.js` — `pushEntry` menormalkan dulu lalu memakai key ternormalisasi di insert **dan** eviction (konsisten).                                                                                                 |
| 4   | ✅ Fixed   | `action.yml` — `working-directory` dihapus (CWD = workspace); CLI dirujuk lewat `$BPB_CLI` absolut (`${{ github.action_path }}/..`).                                                                                          |
| 5   | ✅ Fixed   | `bpb.mjs` — `--help`/`-h`/`help` sebagai token pertama kini exit `0`. `bpb nope` tetap exit `2`.                                                                                                                              |
| 6   | ✅ Fixed   | `networkAnalyzer.js` — `responseStatus <= 0` diperlakukan `null` → bucket `unknown`, warning engine kembali aktif.                                                                                                            |
| 7   | ✅ Fixed   | `compareCommand.js` — default `--fail-on-regression` = `false` (opt-in); README CLI + guide manual-testing diselaraskan.                                                                                                      |
| 8   | ⚠️ Partial | Header `index.js` "Phase 8" → "Phase 11". `PHASE=11` **sudah benar** (Phase 12 tanpa kode). Pesan commit `7658084` **tidak** ditulis ulang karena sudah ter-push ke `origin/master` (menulis ulang history publik berbahaya). |

**Tes baru (regresi):** +4 tes — opaque status `0`→unknown, redaksi query + cap/dedup collector, `--help`/`-h` token pertama, dan `compare` opt-in exit 0.

**Verifikasi akhir:** `npm run check` hijau (158 tes lulus, coverage 98.7% stmt / 91.4% branch), `npm run build` sukses, dan simulasi shell blok Action membuktikan `regression-count` benar + output/summary tertulis walau step tetap gagal (`rc=1`) saat regresi.

---

## 8. Putaran review kedua (2026-07-26)

Pass audit kedua (verifikasi patch + sapuan dalam Playwright/scripts/navigation/reporters). Verifikator mengonfirmasi **8 perbaikan sebelumnya benar & tanpa regresi**. Temuan tambahan berikut ditemukan dan **semuanya sudah diperbaiki**:

| #   | Severity   | Temuan & perbaikan                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 9   | 🟠 Medium  | Reporter **Markdown/Notion tidak meng-escape** string dari halaman (`title`, URL, userAgent, warnings, nama resource, judul H1) — asimetris dengan reporter HTML; `\|`/newline merusak tabel, potensi injeksi/XSS bila dirender. **Fix:** util `escapeMarkdown.js` (`escapeMarkdownText` + `sanitizeMarkdownCode`) diterapkan di `sections.js`, `formatNetworkMarkdown.js`, `formatBundlesMarkdown.js`, `markdownReporter.js`, `notionReporter.js`. |
| 10  | 🟡 Low     | Runner singleton **membekukan factory-options run pertama** (`page-runner.js`). **Fix:** `start()` membuat benchmark baru saat idle sehingga tiap run pakai options sendiri. Extension `page-entry.js` tidak terpengaruh (tak mengoper options).                                                                                                                                                                                                    |
| 11  | 🟡 Low     | Reporter **crash pada JSON parsial/legacy** (sub-field tak di-guard). **Fix:** guard sub-shape di `formatBundlesHtml/formatNetworkHtml/formatCacheHtml` + snippet Markdown-nya.                                                                                                                                                                                                                                                                     |
| 12  | 🟡 Low     | `compare()` summary **tidak menjumlah total** metrik. **Fix:** tambah field additive `summary.otherCount` (regression+improvement+unchanged+other = `metrics.length`); major schema tetap `1.0.0` (backward-compatible).                                                                                                                                                                                                                            |
| 13  | 🟡 Low     | Navigasi dokumen penuh saat window `settleMs` → `stop()` melempar `TypeError` mentah. **Fix:** `collectOnPage.js` membungkus dengan pesan jelas + `cause`.                                                                                                                                                                                                                                                                                          |
| —   | 🟢 Cleanup | Skill `bpb-adapters` masih menulis `--fail-on-regression` default `true` (diperkenalkan commit skill). **Fix:** diluruskan jadi opt-in/`false`.                                                                                                                                                                                                                                                                                                     |

**Tes baru:** +2 (escaping Markdown page-controlled strings; invariant total count `compare`). **Verifikasi:** `npm run check` hijau (159 tes, coverage 98.7%), `npm run build` sukses, dan bukti fungsional escaping (`## Injected` tak lolos sebagai heading, `\|` ter-escape).

**Area diverifikasi bersih pada putaran ini:** cleanup async Playwright, kontrak field engine→analyzer→reporter→compare, math SPA attribution & state machine, `buildMetricDiff`, dedup/eviksi collector, dan build scripts.

---

## 9. Putaran ketiga — verifikasi extension via Playwright (2026-07-26)

Diminta memverifikasi alur **extension** dengan Playwright. Ditemukan bug **paling berdampak** sejauh ini.

### 🔴 HIGH-14 — Alur Start→Stop extension rusak total (re-injeksi mereset benchmark)

**File:** `adapters/extension/src/page/page-entry.js` (`boot`) — dipicu oleh `adapters/extension/src/popup/bridge.js` (`runOnTab`)

`runOnTab` **me-re-inject IIFE page** (`chrome.scripting.executeScript({ files, world:'MAIN' })`) **sebelum setiap command**, lalu menjalankan command. Re-injeksi menjalankan ulang bundle → mereset `let instance = null` dan menimpa `window.__BPB_EXTENSION__` dengan controller baru. Akibatnya command **STOP menghapus benchmark** yang dimulai **START** → `stop()`/download selalu gagal. Komentar bridge _"re-inject is safe — page boot is idempotent"_ adalah asumsi yang keliru: `boot()` menimpa tanpa syarat.

**Terverifikasi dengan Playwright** (reproduksi setia — re-inject IIFE sebelum tiap command):

```
A) Alur popup nyata (re-inject tiap command)
   START: ok:true  (state collecting)
   STOP : ok:false  error "Benchmark has not been started. Call start() before stop()."
B) Kontrol (inject sekali, seperti bookmarklet/Playwright)
   START: ok:true → STOP: ok:true
```

**Dampak:** fungsi inti extension (Start → Stop → download JSON/Markdown) **tidak pernah berhasil** lewat popup. Bookmarklet & CLI/Playwright tidak terpengaruh (inject sekali + cek keberadaan `window.__BPB_*`).

**Perbaikan:** `boot()` dibuat benar-benar idempotent — **tidak menimpa** `window.__BPB_EXTENSION__` bila sudah ada (mempertahankan controller + benchmark yang sedang berjalan). Guard yang sama diterapkan pada `page-runner.js` (`window.__BPB_RUNNER__`) untuk konsistensi/hardening.

**Verifikasi ulang (setelah fix):** reproduksi Playwright yang sama → **A) STOP ok:true, hasResult:true, schema 1.4.0**. `npm run check` hijau (161 tes; +2 tes kontrak "boot tidak menimpa controller yang sudah ada"), `npm run build` sukses.
