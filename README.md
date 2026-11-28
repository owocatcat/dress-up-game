# 換裝小遊戲

這是一個可部署到 GitHub Pages 的靜態換裝小遊戲。你只需要提供圖片，網站會顯示部件並讓你自由拖曳放置。

## 你只要做的事：提供圖片

- **素體**：放到 `assets/base/`（放 1 張即可，例如 `body.png`）
- **部件**：放到 `assets/parts/`（可陸續新增，例如 `草帽.png`、`白洋裝.png`）

> 部件的**檔名**會自動成為遊戲中的顯示名稱。  
> 例如：`紅色帽子.png` 會顯示為「紅色帽子」。

## 自動更新

已包含 GitHub Action：當你上傳/修改 `assets/` 裡的圖片後，會自動重新產生 `data/parts.json`，網站就會顯示新部件。

你也可以在 GitHub Actions 頁面手動執行 `Update parts manifest`。

## 本機預覽（可選）

在專案資料夾執行：

```bash
python scripts/build_manifest.py
python -m http.server 8000
```

然後打開 `http://localhost:8000`。

## 發佈到 GitHub Pages

1. 將此資料夾推送到 GitHub 儲存庫。
2. 到 repo 的 **Settings > Pages**。
3. 在 **Build and deployment** 選擇 `Deploy from a branch`。
4. Branch 選 `main`（或你的分支），資料夾選 `/ (root)`。
5. 儲存後等待部署完成，即可取得網址。

## 專案結構

```text
.
├─ index.html
├─ style.css
├─ app.js
├─ data/
│  └─ parts.json          # 自動產生的部件清單
├─ assets/
│  ├─ base/               # 放素體圖片（你提供）
│  └─ parts/              # 放部件圖片（你提供）
├─ scripts/
│  └─ build_manifest.py   # 掃描圖片並產生 parts.json
└─ .github/workflows/
   └─ update-manifest.yml # 上傳圖片後自動更新清單
```

## 注意事項

- 這是靜態網站，不需要後端。
- 請不要手動亂改 `data/parts.json`，它會由腳本/Action 自動產生。
- 圖片檔名大小寫在 GitHub Pages 上會有差異，建議保持一致。
- 支援常見圖片格式：PNG、JPG/JPEG、GIF、WEBP、SVG、BMP、AVIF。
