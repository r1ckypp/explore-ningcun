# 逛宁村 · Explore Ningcun

《逛宁村》是 Ricky 制作的一款浏览器漫游游戏。七月十五，沿河走进一座立体纸景小镇，在街巷里听街坊讲庙会往事，到庙前广场看龙灯拼出「天下太平」。

游戏以温州宁村为灵感。城镇布局为虚构，故事根据新闻报道改编，人物对话和部分情节经过艺术创作。

[在线试玩《逛宁村》](https://r1ckypp.github.io/explore-ningcun/)

## 本地试玩

下载或克隆仓库后，用支持 WebGL 2 的浏览器打开 [dist/index.html](dist/index.html)。这个页面已经嵌入运行时、场景素材和音频，可以离线游玩。

- 点击地面或使用方向键、WASD 走动。触屏设备还可以使用屏幕摇杆。
- 打开「游览路线」选择目的地，或点「全图」查看村落布局。
- 走进庙前街南侧的方框广场，点「看龙灯拼字」参加四轮猜字；「逛庙会」菜单也有快捷入口。
- 点左下角的时间调整昼夜。背包和设置在右下角。印记和设置保存在当前浏览器。

## 从源码构建

在仓库根目录运行以下命令。构建已用 Node.js 24、esbuild 0.25.12 和 Pillow 11.3 验证。

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install Pillow==11.3.0
npm install --no-save --package-lock=false esbuild@0.25.12
ESBUILD="$PWD/node_modules/esbuild/bin/esbuild" python 地图规划/宁村河湾/整合/打包.py
```

构建会重新生成 `dist/index.html`。普通构建直接使用现有音轨；只有重新制作配乐和音效时才需要 NumPy、FFmpeg 和 [音轨生成脚本](audio-tools/render_score.py)。

## 源码入口

| 内容 | 位置 |
| --- | --- |
| 地图、行走、镜头和导航 | [步行地图.js](地图规划/宁村河湾/步行地图.js) |
| 界面、交互与离线打包 | [整合目录](地图规划/宁村河湾/整合) |
| 拼字队形、轮次与判定 | [dragon-fair.js](dist/dragon-fair.js) |
| 村民故事与环境音 | [village-stories.js](dist/village-stories.js)、[soundscape.js](dist/soundscape.js) |
| 场景模型、纹理与纸景素材 | [宁村河湾](地图规划/宁村河湾)、[美术素材](美术素材) |

## 参考与许可

纸景光影与材质参考了 Shikhar 的 [Papertrails](https://github.com/xikhar/papertrails)。仓库保留了[原型的 MIT 许可声明](地图规划/宁村河湾/立体书/纸材质/LICENSE)和 [three.js 许可声明](dist/three.LICENSE)。

本项目原创代码采用 [MIT 许可证](LICENSE)。第三方素材按各自授权使用。龙队合影等资料图片的公开再分发授权仍待核实。
