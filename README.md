<a href="https://2026gamejam.osgame.org/"><img src="https://atompie.osgame.org/api/v1/promotions/9/revisions/14/image?file_id=2963" alt="2026 开源游戏开发大赛" width="100%" /></a>

# 逛宁村 · Explore Ningcun

![three.js r182](https://img.shields.io/badge/three.js-r182-2A2A2A?style=for-the-badge) ![原创代码 MIT](https://img.shields.io/badge/Code-MIT-397D68?style=for-the-badge) [![原创资产：赛事评审与展示](https://img.shields.io/badge/Assets-Event%20review%20and%20showcase-795C46?style=for-the-badge)](LICENSES/original-assets.txt)

《逛宁村》是一款以温州宁村为灵感的开放探索游戏。农历七月十五，村里正赶庙会。沿河走走，两岸的水乡人家随着你的脚步，像立体书一样慢慢展开。想凑热闹，就循着锣鼓声去庙前看戏；路过手艺摊，也可以坐下来，亲手揭开一块刚染好的花布。天色渐暗，街边的灯笼亮了，刚才走过的小巷又值得逛一遍。

城镇布局为虚构，故事根据新闻报道改编，人物对话和部分情节经过艺术创作。

[在线试玩《逛宁村》](https://r1ckypp.github.io/explore-ningcun/)

## Windows 发行版

从 [AtomGit 发行版](https://atomgit.com/rickypp/explore-ningcun/releases) 下载 `Explore-Ningcun-Windows.zip`，完整解压，双击 `ExploreNingcun.exe`。启动器使用默认浏览器打开同目录下的离线游戏，需要支持 WebGL 2 的浏览器。也可以在 Edge 或 Chrome 中打开 `index.html`。关闭标签页退出。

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

发行版维护者可在重建页面后，用 Zig 0.14.1 执行 `python3 packaging/windows/package.py ../Explore-Ningcun-Windows.zip`，生成包含 Windows x64 启动器、离线页面与许可证的压缩包。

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

| 授权范围 | 适用许可 |
| --- | --- |
| 项目原创代码 | MIT |
| 作者有权授权的原创非代码资产 | 赛事评审与展示授权协议 |

原创美术、音频等非代码资产保留作者权利，具体授权范围见[原创资产使用说明](LICENSES/original-assets.txt)。原创代码的完整许可见 [MIT 许可证](LICENSE)。

## 第三方素材与组件

以下组件与资料照片保留各自的权利与署名。

| 随作品使用的内容 | 来源与使用位置 |
| --- | --- |
| three.js r182 | Three.js Authors，三维场景渲染，见 [MIT 声明](dist/three.LICENSE) |
| Papertrails 纸面、纹理与日景光照 | Shikhar，纸景材质与照明，见[原项目 MIT 声明](地图规划/宁村河湾/立体书/纸材质/LICENSE) |
| 龙队合影 | 赛事「汤和信俗」资料包的《合影 天下太平》，原文件署名扬晓明，用于龙灯拼字结算 |
| 蓝夹缬四张工序照 | 温州网《国家非遗－蓝夹缬》，报道署名王轰轰，见[工序与出处](美术素材/蓝夹缬实拍/来源.md) |
| 竹编《破篾》照片 | 大埔县文化广电旅游体育局刊载，用于竹编备料说明，见[图像出处](美术素材/竹编/来源.md) |

资料照片归原权利人所有。如有侵权，请联系作者删除：[curiousbang2000@163.com](mailto:curiousbang2000@163.com)。

## AIGC 使用与制作说明

Ricky 在开发过程中使用 OpenAI 编程助手辅助编写游戏代码，使用 ChatGPT 生成游戏素材。资料照片及第三方项目的纸面纹理单列于上表。游戏使用系统字体，发行包中没有打包外部字体文件。
