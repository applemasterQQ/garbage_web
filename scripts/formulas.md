# 公式資料與年度更新

在專案根目錄執行 `node scripts/check-formulas.cjs`。測試會載入實際共用引擎、比對三語頁面的設定 ID 與輸入數量，並以固定案例檢查數值。台灣及美國所得稅另在每一個級距的前後與邊界做測試。

## 清單欄位

- `market` 是適用市場，和頁面語言分開。
- `period` 是工具目前描述的適用期間或模式，unversioned 表示未標年度，user-input 表示數值由使用者提供。期間欄位並不代表法規仍有效。
- `references` 收錄頁面既有的參考連結。空陣列表示待補來源，入口網站仍需找出具體法規原文。
- `status` 狀態說明：
  - `brackets-checked`：已對照 2026 年 [臺北國稅局稅率表](https://www.ntbt.gov.tw/multiplehtml/1b82b380e1a34de9afd204d39b007db2/) 或 [IRS Publication 505](https://www.irs.gov/publications/p505) 的累進稅級。
  - `rule-verified`：已於 2026-12-24 對照各市場官方機構公開頁面核對費率、級距、門檻或法定公式（仍須定期追蹤年度修法與例外）。
  - `formula-verified`：純數學計算或由使用者自填費率／單價之公式，無固定法定稅率常數。
  - `review-required`：尚待查核，通過回歸測試並不證明法規正確。
- `cases` 的每筆資料為輸入陣列與預期輸出物件，輸入順序依實際頁面 tool-config。

## 更新流程

年初、法規公告及每次更換預設年度時，先比對各市場官方文件的生效日、適用對象、年度與例外，再同步調整引擎、語系頁說明、輸入欄位、清單與測試。保留仍可選擇的舊年度案例。新增工具須涵蓋含稅與未稅、上限或跨級距等適用情境。未查證時保留 review-required。
