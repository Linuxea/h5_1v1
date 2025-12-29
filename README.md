# H5 1v1 视频聊天

一个基于 WebRTC 的极简 H5 视频聊天应用，使用 Golang WebSocket 作为信令服务器。

## 功能特性

- 🎥 1v1 实时视频通话
- 🎤 音频通话支持
- 🚀 WebRTC P2P 连接
- 🔐 房间号机制
- 📱 响应式设计

## 技术栈

- **后端**: Golang + gorilla/websocket
- **前端**: 原生 JavaScript + HTML5 + CSS3
- **通信**: WebRTC + WebSocket

## 项目结构

```
h5_1v1/
├── server/           # Golang 服务器
│   ├── main.go      # 服务器入口
│   ├── hub.go       # 连接管理中心
│   ├── client.go    # WebSocket 客户端
│   ├── types.go     # 数据结构定义
│   └── go.mod       # Go 模块配置
├── client/          # 前端文件
│   ├── index.html   # 主页面
│   ├── style.css    # 样式
│   └── app.js       # WebRTC 逻辑
└── README.md
```

## 快速开始

### 1. 安装依赖

确保已安装 Go 1.21 或更高版本。

进入服务器目录并下载依赖：

```bash
cd server
go mod download
```

### 2. 启动服务器

```bash
go run .
```

服务器将在 `http://localhost:8080` 启动。

### 3. 使用方法

1. 在浏览器中打开 `http://localhost:8080`
2. 在第一个浏览器标签页中输入房间号（例如：`room123`），点击"加入房间"
3. 在第二个浏览器标签页中输入相同的房间号，点击"加入房间"
4. 允许浏览器访问摄像头和麦克风权限
5. 稍等片刻，两个客户端将自动建立 P2P 视频连接

## 注意事项

- 本项目为极简演示版本，未包含生产环境所需的安全机制
- 仅在本地网络或同一局域网内测试，未配置 STUN/TURN 服务器
- 需要使用支持 WebRTC 的现代浏览器（Chrome、Firefox、Safari 等）
- 浏览器需要授予摄像头和麦克风访问权限

## 开发调试

### 编译运行

```bash
cd server
go build -o video-chat-server
./video-chat-server
```

### 查看日志

服务器会在控制台输出连接日志，包括：
- 房间创建/删除
- 客户端加入/离开
- WebSocket 连接状态

## 工作原理

1. **信令服务器**: Golang WebSocket 服务器负责中继 SDP offer/answer 和 ICE candidates
2. **房间管理**: 使用房间号将不同用户分组，支持多个独立房间
3. **WebRTC 连接**: 客户端通过信令服务器交换连接信息后，建立 P2P 直连
4. **媒体流**: 使用 `getUserMedia` API 获取本地摄像头，通过 `RTCPeerConnection` 传输

## 扩展建议

如需用于生产环境，建议添加：

- HTTPS 支持（WebRTC 要求）
- STUN/TURN 服务器配置（跨网络连接）
- 用户认证机制
- 房间人数限制
- 错误处理和重连机制
- 日志记录系统

## License

MIT
