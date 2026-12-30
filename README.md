# NIE. 个人作品站

[访问网站](https://nieshengkang.cn/) · [精选作品](https://nieshengkang.cn/#works) · [技术栈](https://nieshengkang.cn/#stack)

以数字角色 NIE 串联四个开发项目。页面在进入章节时加载对应短片，离开时释放播放器。点击「查看案例」可以浏览 12 个场景里的 16 张产品截图，按左右方向键切换，点击图片查看大图，按 Esc 返回。

| 作品 | 看点 |
| --- | --- |
| [LINKFLOW](https://github.com/nieshengkang/linkflow-digital-twin) | 以三维视角跟踪园区内的货物转运和上架 |
| [Meeting Copilot](https://github.com/nieshengkang/meeting-copilot) | 从需求知识库、实时转写到会后纪要 |
| [AI Coding Starter](https://github.com/nieshengkang/ai-coding-starter) | 多智能体并行开发与任务编排 |
| [Mochi Fit Sleep](https://github.com/nieshengkang/mochi-fit-sleep) | 煤球陪伴的运动打卡与睡眠记录小程序原型 |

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
- 首页整片、LINKFLOW、AI Coding Starter（nie-04x.mp4）和联系页进入章节时默认静音播放一次，结束后停留在最后一帧。点击顶栏的「重播视频」可从头再看。离开章节后再回来也会重新开始，手动暂停或系统减少动态效果的设置仍然有效。其余片段循环播放。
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
- server.cjs 和 Windows 启动文件用于本地预览。静态部署前运行 `node server.cjs --sync` 同步片单，再发布 index.html、style.css、app.js、assets 与 videos 即可。

Flutter、Android、NestJS 和 Docker 图标来自 [Simple Icons](https://simpleicons.org/)，相关商标归各自所有者所有。
