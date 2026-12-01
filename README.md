# 这辈子，只能后悔一次

从 18 岁走到退休，在 12 幕日常生活中做出选择。打开人生手记，可以回看旧页，并在合上手记之前挑一件事改写一次。后来已经做过的其他决定都会保留。

## 游玩

点击选项，或用键盘上的 A、B 选择。按 J 翻开手记。游戏会将进度自动保存在当前浏览器。同一设备、同一浏览器再次打开同一站点即可继续。更换浏览器、设备或站点域名后，需要重新开始。

## 部署到 GitHub Pages

1. 将本目录的全部文件推送到 GitHub 仓库的 `main` 分支。确认 `index.html`、`.nojekyll` 和 `assets/` 都在仓库根目录。
2. 打开仓库的 **Settings → Pages**。在 **Build and deployment** 下，将 **Source** 设为 **Deploy from a branch**。
3. 选择 **main** 分支和 **/ (root)** 目录，点击 **Save**。
4. 等待首次部署完成，在 **Settings → Pages** 点击 **Visit site** 进入游戏。此后推送到 `main` 的修改会自动发布。

## 本地运行

在仓库根目录运行 `python3 -m http.server 8000`，在浏览器打开 `http://localhost:8000/`。
