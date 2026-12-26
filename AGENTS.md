# nl-toeslagen-check 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes nl-toeslagen-check`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。
- 每次交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有規範與地區標記（NL / (A) 類硬地區限定）

- **地區分類**：本專案屬於 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`NL`**（Netherlands），公開清單 `webApps` 投遞標記為 `data-region="NL"`。
- **語系政策**：依規格與 `Beta` 期規範，產品內文 UI 目前支援荷蘭文（`nl`）與英文（`en`），其餘首選語系自動回退至 `en`；公開清單 `tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明荷蘭地區（NL）。轉正式版前依 `languages.md` 補齊 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。
- **目前版號狀態**：首版標記為 `v001 · Beta`（`version.js` 為 `v001`，頁首顯示 `v001 · Beta by TaiOne`）。
- **雙導流按鈕**：`#moreApps` 固定放「？」彈窗底部指向 `https://peterkuo.github.io/webApps/`；本工具屬個人／家庭靜態試算，依 R053 將 `#share` 放「？」彈窗頂端，主頁不放外連或分享鍵。
- **免責底線**：結果區與「？」說明頁須清楚標示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 Belastingdienst / Dienst Toeslagen 官方常數來源。
