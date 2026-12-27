# nl-toeslagen-check 接手紀錄

## 專案定位與地區標記
- **產品名稱**：NL Toeslagen Estimator（中文：荷蘭租屋與醫療補貼估算）
- **Slug / Repo**：`nl-toeslagen-check` / `peterkuo/nl-toeslagen-check`（待 GH 發布員建立）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`NL`**（Netherlands，公開清單標記 `data-region="NL"`）。
- **語系政策**：目前 UI 支援 `nl` + `en`（其餘首選語系依規範自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短在地名稱並註明荷蘭地區。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- `node tools/icons.mjs` 產生荷蘭山牆小屋＋醫療十字極簡圖示（180 / 192 / 512 px）。
- `node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`（保留 `#moreApps` 與 `#feedback` 精確白名單連結與完整 MIT License）。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nl-toeslagen-check --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nl-toeslagen-check
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機狀態**：已完成獨立 Git 初始化（`main` 分支）與乾淨本機提交，工作區零未提交變動。
- **待辦交接**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（遵守 GH 單線發布解耦，本開發對話未執行 `gh repo create` 或 `git push`）。
- **預計公開網址**：`https://peterkuo.github.io/nl-toeslagen-check/`
- **Local 測試清單**：已透過 `catalog.mjs --add nl-toeslagen-check "NL Toeslagen Estimator"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180 / 192 / 512 px 圖示）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 2025/2026 Zorgtoeslag & Huurtoeslag 門檻與 Box 3 資產邊界測試、`nl`+`en` 回退測試、18 語系 `directory-names.json`、`#moreApps` + `#feedback` 離線白名單、SW 快取一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nl-toeslagen-check --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nl-toeslagen-check`（併發閘門保護下）：PASS（5/5 gates）
- 無頭 Edge 互動與 Hit-Test（`1280x800` 與 `390x844`、`nl` 切換、2025/2026 切換、`?` 彈窗 `#share` 與 `#moreApps`、`file://offline.html`）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規依據：Belastingdienst / Dienst Toeslagen 2025 與 2026 年度法定常數：
  - **Zorgtoeslag 2026**：standaardpremie €2,119、drempelinkomen €29,736、單身上限 €129/mo（年收上限 €40,857、資產上限 €146,011）、伴侶上限 €246/mo（年收上限 €51,142、資產上限 €184,633）。
  - **Zorgtoeslag 2025**：standaardpremie €2,112.88、drempelinkomen €28,406、單身上限 €131/mo（年收上限 €39,719、資產上限 €141,896）、伴侶上限 €250/mo（年收上限 €50,206、資產上限 €179,429）。
  - **Huurtoeslag 2026 改革**：取消硬性最高租金斷崖（超出 €932.93 仍按 €932.93 計算）、青年界線由 23 歲降至 21 歲（€498.20）、排除 servicekosten（純 kale huur）、全戶型開放 40% 高租金區段、線性遞減（單身 27% / 多人 22%）、Box 3 資產上限 €38,479 / €76,958。
  - **Huurtoeslag 2025**：硬性租金上限 €900.07（23 歲以下 €477.20）、Box 3 資產上限 €37,395 / €74,790。

## 已知限制與下一步
- 本計算機採官方公開線性／分段參數估算，實際核定仍以 Belastingdienst *Mijn Toeslagen* 為準。
- 轉正式版（移除 `Beta`）前需補齊 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T21:44:02.157Z
- **GitHub 儲存庫**：https://github.com/peterkuo/nl-toeslagen-check（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/nl-toeslagen-check/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs nl-toeslagen-check --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
