# Julian 个人主页 · Julian 98

Win98 像素复古风格个人主页 单文件 index.html 零构建

在线访问 https://home.xo.gyouz.com/

根域名 https://xo.gyouz.com/ 会跳转到这里 跳转由单独的 xo-redirect 仓库负责

## 特性

- Win98 桌面 窗口拖动和层级 任务栏 开始菜单 桌面右键菜单
- 显示属性 四套壁纸 明暗配色 系统提示音开关 设置自动保存
- 命令提示符 和 JulianAMP 迷你播放器
- 若干隐藏彩蛋 自行探索
- 手机适配
- 友情链接 rokiko · Yukino / YaoMing · 小满 / DragonMa · 维娅

## 内置内容

- games/ 五个小游戏 吉他 弹钢琴 粉丝签名 维娅跑酷 切不到的鱼
- tools/survey.html 工程测量选区器
- 留言板 同域接口 /api/guestbook 带防刷 默认显示前 3 条可展开

## 技术

原生 HTML CSS JavaScript 单文件主页

Cloudflare Pages 托管 留言板是 Pages Functions 加 D1 数据库

## 目录

- index.html 主页
- games/ 小游戏
- tools/ 工程测量选区器
- functions/api/guestbook.js 留言板接口

## 本地运行与配置

静态部分直接打开 index.html 或起本地静态服务器即可预览

留言板依赖部署环境的同域接口 本地双击打开时留言加载不了属正常

仓库默认不带音频 在 index.html 里搜 AUDIO CONFIGURATION

把有权使用的音频放进部署目录后改 MUSIC 配置 不需要音乐保持空配置即可

## 部署

Cloudflare Pages 项目 xo-homepage 连接本仓库

推送 main 分支自动发布 无构建命令 输出目录为仓库根目录

DNS 在 deSEC home 记录指向 Cloudflare Pages

## 说明

主题参考 ymp5078 的 Win98 主页 已改成 Julian 的内容并整理为静态单文件

Muse 小桃帮助搭建和维护
