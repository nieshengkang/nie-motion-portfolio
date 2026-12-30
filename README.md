# NIE. 个人作品站

[访问网站](https://nieshengkang.cn/) · [精选作品](https://nieshengkang.cn/works) · [技术栈](https://nieshengkang.cn/stack)

以数字角色 NIE 串联四个开发项目。页面在进入章节时加载对应短片，离开时释放播放器。点击「查看案例」进入独立的作品页，按章节浏览 169 个界面版本。桌面项目可点击缩略图、按左右方向键或在手机上横滑切换。煤球可以在同一使用场景切换 Android、iOS 和昼夜主题。点击图片可在新标签页查看原图。

| 作品 | 看点 |
| --- | --- |
| [LINKFLOW](https://nieshengkang.cn/cases/linkflow/) · 35 张 · [源码](https://github.com/nieshengkang/linkflow-digital-twin) | [仓储货架](https://nieshengkang.cn/cases/linkflow/?view=racks)、[运输车辆](https://nieshengkang.cn/cases/linkflow/?view=vehicles)、入库、调度与园区运维 |
| [Meeting Copilot](https://nieshengkang.cn/cases/meeting/) · 34 张 · [源码](https://github.com/nieshengkang/meeting-copilot) | [云端配置](https://nieshengkang.cn/cases/meeting/?view=cloud)、[MCP 接入](https://nieshengkang.cn/cases/meeting/?view=mcp)、[费用统计](https://nieshengkang.cn/cases/meeting/?view=costs)、[评审助手预览](https://nieshengkang.cn/cases/meeting/?view=review) |
| [AI Coding Starter](https://nieshengkang.cn/cases/coding/) · 4 张 · [源码](https://github.com/nieshengkang/ai-coding-starter) | 多智能体并行开发与任务编排 |
| [Mochi Fit Sleep](https://nieshengkang.cn/cases/mochi/) · 96 个版本 · [源码](https://github.com/nieshengkang/mochi-fit-sleep) | [Android 登录](https://nieshengkang.cn/cases/mochi/?view=login&platform=android)、[iOS 登录](https://nieshengkang.cn/cases/mochi/?view=login&platform=ios)、[手环连接](https://nieshengkang.cn/cases/mochi/?view=band)、[微信小程序](https://nieshengkang.cn/cases/mochi/?view=mini-1) |

煤球 App 设计稿有 20 个页面，每页保留 Android 与 iOS 各自的日间、夜间两版，总计 80 个版本。睡前助眠和晨记回顾沿用相同夜景，仍可从日间和夜间两套图集进入。另有 16 个微信小程序界面。登录、手环和健康数据页面用于展示交互设计。

LINKFLOW 包含两段可点播的操作录屏。仓储货架展示补货上架，运输车辆展示出园、在途跟踪和到站卸货。切回缩略图或离开当前区域时，录屏暂停。

小聆的 8 个章节还包括会前准备、实时会议、会后复盘和常用工具。新增设置与用量画面取自桌面项目的示例环境。金额为预估值，MCP 自检画面展示待检测状态。评审助手结合开发中的组件与交互设计，部分功能尚未在下载版开放。

案例缩略图与原图分开加载。图片就绪前保留画面比例，进入视口时卡片依次淡入。开启系统“减少动态效果”后，页面停用扫光和入场动效。加载失败的主图可点击重试。

## 本地看效果

用 Node.js 22 或更高版本运行 `node server.cjs`，在浏览器打开终端显示的地址。Windows 也可双击「预览网站.cmd」。服务仅监听 127.0.0.1。若默认端口已被占用，预览会自行选择空闲端口。需要停止时，在启动窗口按 Ctrl+C。

直接双击 index.html 也能离线查看图片和交互。页面使用本地图片和字体，访问 GitHub 链接需要联网。

- 首页没有对应视频时可点「换个姿势」或按 N。宽屏有三个姿势，竖屏有两个。
- 「关于我」中可查看正面、侧面、背面和特写。
- 向下滚动浏览四个项目，宽屏底部可直接切换项目。
- 在「技术栈」切换类别，NIE 双手上的图标会对应改变。

## 替换 Flow 或 Lovart 视频

把导出的 MP4 放进本站的 videos 文件夹，文件名使用下表的小写英文和数字。用「预览网站.cmd」启动时，刷新页面就会重新扫描视频。可以先放一段，缺少视频的场景保留插图。

| 位置 | 文件名 | 建议时长 |
| --- | --- | --- |
| 首页横版 | nie-01.mp4 | 8 秒 |
| 首页横版分段方案 | nie-01-1.mp4 和 nie-01-2.mp4 | 各 6 至 8 秒 |
| 首页竖版 | nie-01m.mp4 | 8 秒 |
| 关于我 | nie-02.mp4 | 8 秒 |
| LINKFLOW | nie-08.mp4 | 8 秒 |
| Meeting Copilot | nie-03.mp4 | 8 秒 |
| AI Coding Starter | nie-04x.mp4 | 8 秒 |
| Mochi Fit Sleep | nie-05.mp4 | 8 秒 |
| 技术栈 | nie-06.mp4 | 8 秒 |
| 联系我 | nie-07.mp4 | 8 秒 |

- 推荐静音 H.264 MP4、1080p、24 fps。首页竖版用 9∶16，其余用 16∶9。尽量保持原有的镜头构图与留白，网页会单独叠加文字。
- 每个场景都按文件实际时长播放。表里的时长仅供参考，也可以全部使用 8 秒素材。
- 首页整片、AI Coding Starter（nie-04x.mp4）和联系页进入章节时默认静音播放一次，结束后停留在最后一帧。点击顶栏的「重播视频」可从头再看。离开章节后再回来也会重新开始，手动暂停或系统减少动态效果的设置仍然有效。其余片段循环播放。LINKFLOW 保留整幅 16∶9 视频，宽屏的项目导航放在视频下方。
- 首页横版优先播放 nie-01.mp4。没有这个文件时，已有一段就单独播放，两段都有就按 01-1、01-2 的顺序循环。竖屏没有 nie-01m.mp4 时使用竖版图片。
- AI Coding Starter 优先用 nie-04x.mp4，机械键盘备选片可命名为 nie-04.mp4。
- 当前可见章节有片源时，顶栏会出现暂停或播放键。首页有视频时，姿势切换入口会让位给视频。系统启用减少动态效果时，默认暂停，按播放键即可开始。
- 需要双击 index.html 播放本地视频时，在本文件所在目录运行 `node server.cjs --sync`，将当前片单保存到 videos/manifest.js。增删视频后重新运行。

## 文件结构

- index.html 包含页面文字、个人主页和四个仓库链接。
- style.css 负责布局、动画及各尺寸下的构图。
- app.js 管理角色切换、滚动导航、相册、技术图标、视频选择和播放。
- assets 包含 WebP 场景图、人物图、字标、Space Grotesk 和 Caveat 字体及其 OFL 许可。
- videos 放置成片和静态片单，请保留 manifest.js。
- server.cjs 和 Windows 启动文件用于本地预览。
- stories.json 描述每个项目的章节和界面。mochi-app.json 维护双端 App 页面顺序和各平台的说明。修改文案或增删 assets/cases 中的图片后，运行 `node build-cases.cjs` 重新生成 cases 下的四个静态页面。章节标题和封面配置在 build-cases.cjs 中，布局和交互在 assets/story.css 和 assets/story.js 中。

## 更新案例图片

界面顺序和说明在 `stories.json` 与 `mochi-app.json` 中。添加或更换桌面截图后，用 `npm install --no-save --no-package-lock sharp@0.34.5` 安装一次图片处理工具，再运行 `node build-thumbs.cjs` 生成 288 × 180 的缩略图。已提交的缩略图可以直接使用，浏览与构建静态页面无需安装依赖。

## 静态部署

运行 `node build-cases.cjs` 和 `node server.cjs --sync` 后，将 index.html、style.css、app.js、assets、videos 和 cases 发布到网站根目录。导航使用浏览器 History API。服务器需优先提供已有文件和目录，再将首页各章节的路径回退到 index.html。例如 Nginx 可配置为

```nginx
index index.html;
location / {
    try_files $uri $uri/ /index.html;
}
```

Flutter、Android、NestJS 和 Docker 图标来自 [Simple Icons](https://simpleicons.org/)，相关商标归各自所有者所有。
