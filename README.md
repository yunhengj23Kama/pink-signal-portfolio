# Yunheng (Scarlett) Jiang (aka KAMA)

一个可以直接放进 GitHub 仓库、通过 GitHub Pages 发布的研究生申请作品集。网站使用原生 HTML、CSS 和 JavaScript，不需要安装依赖或执行构建命令。

## 发布成网页

1. 在 GitHub 新建一个 repository，例如 `pink-signal-portfolio`。
2. 将本文件夹里的全部文件上传到仓库根目录并提交。
3. 打开仓库的 **Settings → Pages**。
4. 在 **Build and deployment** 中选择 **Deploy from a branch**，分支选择 `main`，文件夹选择 `/(root)`，然后保存。
5. GitHub 完成部署后，网页地址通常是 `https://你的用户名.github.io/仓库名/`。

仓库中已经包含 `.nojekyll`，可以让 GitHub Pages 按原样发布这个静态网站。

## 修改文字

所有个人信息和项目内容都在 [`content.json`](content.json)。在 GitHub 中打开它，点击铅笔图标编辑，然后提交即可自动更新网页。

- `site` 控制站名、首页副标题和首页主打项目。
- `profile` 控制个人简介、教育、经历、技能、邮箱、个人链接和 CV。
- `projects` 包含已经展示的作品和待补充的项目模板。每个项目的 `id` 必须保持唯一，且只使用小写英文字母、数字和连字符。
- `"draft": true` 会把项目从首页作品列表隐藏。补好作品后，将其改成 `false` 即可显示。
- JSON 字符串内换行要写成 `\n`。每一项之间要保留逗号，最后一项后面不要加逗号。

## 上传图片、音频、视频和 Max 文件

1. 在 GitHub 仓库中打开 `assets/uploads`。
2. 选择 **Add file → Upload files**，把文件拖进去并提交。
3. 打开 `content.json`，在对应项目的 `media` 数组中加入一项。

音频示例：

```json
{
  "type": "audio",
  "src": "assets/uploads/my-song.mp3",
  "label": "Stereo mix · 03:42"
}
```

视频示例：

```json
{
  "type": "video",
  "src": "assets/uploads/song-video.mp4",
  "label": "Official video · 02:18"
}
```

图片示例：

```json
{
  "type": "image",
  "src": "assets/uploads/max-patch.png",
  "label": "Max/MSP signal flow",
  "alt": "Screenshot of the Max patch"
}
```

可下载文件示例：

```json
{
  "type": "file",
  "src": "assets/uploads/instrument.maxpat",
  "label": "Download the Max patch"
}
```

YouTube 或 Vimeo 之类的嵌入内容使用 `embed`。请填写服务提供的播放器 URL，而不是普通观看页 URL：

```json
{
  "type": "embed",
  "src": "https://www.youtube.com/embed/VIDEO_ID",
  "label": "Gameplay capture"
}
```

Google Drive 可使用 `/file/d/文件ID/preview` 内嵌视频或 PDF。把原始分享链接放进 `fallbackUrl`，评审也可以从播放器下方打开原文件。发布前用未登录的浏览器确认可以观看。

将项目的 `cover` 改成上传后的图片路径，就能替换项目卡片封面：

```json
"cover": "assets/uploads/vr-game-cover.jpg"
```

在 GitHub 网页上传时，单个文件上限为 25 MiB。较大的歌曲录像、VR 录屏和无损音频建议上传到 YouTube、Vimeo、SoundCloud 或其他媒体托管服务，再填写 `externalUrl` 或 `embed`。避免用 Git LFS 保存网页需要直接播放的媒体，因为 GitHub Pages 可能只拿到 LFS 指针文件。

## 本地预览

`content.json` 需要通过网页服务器读取。不要双击 `index.html` 直接预览。进入项目文件夹后，可以运行：

```bash
python3 -m http.server 8000
```

然后打开 `http://localhost:8000`。

## 申请作品集内容建议

每个项目优先补齐一句话简介、你的具体分工、工具、创作动机、过程、合作名单，以及招生老师应该重点观看或收听的时间点。首页目前以 `The Wheel of Fate` 为主推作品。
