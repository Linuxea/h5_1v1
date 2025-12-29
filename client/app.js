// DOM 元素
const roomInput = document.getElementById('roomInput');
const joinBtn = document.getElementById('joinBtn');
const leaveBtn = document.getElementById('leaveBtn');
const statusText = document.getElementById('statusText');
const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');

// 全局变量
let ws = null;
let localStream = null;
let peerConnection = null;
let currentRoom = null;

// WebRTC 配置（不使用 STUN/TURN）
const rtcConfig = {
    iceServers: []
};

// 更新状态显示
function updateStatus(message) {
    statusText.textContent = message;
    console.log('Status:', message);
}

// 初始化本地媒体流
async function initLocalStream() {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });
        localVideo.srcObject = localStream;
        updateStatus('本地摄像头已就绪');
        return true;
    } catch (error) {
        console.error('获取媒体流失败:', error);
        updateStatus('摄像头获取失败: ' + error.message);
        return false;
    }
}

// 创建 PeerConnection
function createPeerConnection() {
    peerConnection = new RTCPeerConnection(rtcConfig);

    // 添加本地流到连接
    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });

    // 监听远程流
    peerConnection.ontrack = (event) => {
        console.log('收到远程流');
        remoteVideo.srcObject = event.streams[0];
        updateStatus('已连接，视频通话中');
    };

    // 监听 ICE 候选
    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            console.log('发送 ICE candidate');
            sendMessage({
                type: 'ice-candidate',
                payload: event.candidate
            });
        }
    };

    // 监听连接状态
    peerConnection.onconnectionstatechange = () => {
        console.log('连接状态:', peerConnection.connectionState);
        if (peerConnection.connectionState === 'connected') {
            updateStatus('P2P 连接已建立');
        } else if (peerConnection.connectionState === 'disconnected') {
            updateStatus('连接已断开');
        } else if (peerConnection.connectionState === 'failed') {
            updateStatus('连接失败');
        }
    };

    return peerConnection;
}

// 发送消息到服务器
function sendMessage(message) {
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
            ...message,
            roomId: currentRoom
        }));
    }
}

// 创建 Offer
async function createOffer() {
    try {
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        console.log('创建 offer');
        sendMessage({
            type: 'offer',
            payload: offer
        });
    } catch (error) {
        console.error('创建 offer 失败:', error);
    }
}

// 处理收到的消息
async function handleMessage(message) {
    console.log('收到消息:', message.type);

    switch (message.type) {
        case 'offer':
            if (!peerConnection) {
                createPeerConnection();
            }
            await peerConnection.setRemoteDescription(new RTCSessionDescription(message.payload));
            const answer = await peerConnection.createAnswer();
            await peerConnection.setLocalDescription(answer);
            sendMessage({
                type: 'answer',
                payload: answer
            });
            console.log('发送 answer');
            break;

        case 'answer':
            await peerConnection.setRemoteDescription(new RTCSessionDescription(message.payload));
            console.log('设置 remote description');
            break;

        case 'ice-candidate':
            try {
                await peerConnection.addIceCandidate(new RTCIceCandidate(message.payload));
                console.log('添加 ICE candidate');
            } catch (error) {
                console.error('添加 ICE candidate 失败:', error);
            }
            break;
    }
}

// 连接 WebSocket
function connectWebSocket(roomId) {
    const wsUrl = `ws://${window.location.hostname}:8080/ws?room=${roomId}`;
    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
        console.log('WebSocket 连接成功');
        updateStatus(`已加入房间: ${roomId}`);
        currentRoom = roomId;

        // 作为主动方，创建 offer
        setTimeout(() => {
            if (peerConnection && peerConnection.signalingState === 'stable') {
                createOffer();
            }
        }, 1000);
    };

    ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        handleMessage(message);
    };

    ws.onerror = (error) => {
        console.error('WebSocket 错误:', error);
        updateStatus('连接错误');
    };

    ws.onclose = () => {
        console.log('WebSocket 连接关闭');
        updateStatus('连接已关闭');
    };
}

// 加入房间
async function joinRoom() {
    const roomId = roomInput.value.trim();
    if (!roomId) {
        alert('请输入房间号');
        return;
    }

    // 初始化本地流
    if (!localStream) {
        const success = await initLocalStream();
        if (!success) return;
    }

    // 创建 PeerConnection
    createPeerConnection();

    // 连接 WebSocket
    connectWebSocket(roomId);

    // 更新 UI
    joinBtn.disabled = true;
    leaveBtn.disabled = false;
    roomInput.disabled = true;
}

// 离开房间
function leaveRoom() {
    // 关闭 WebSocket
    if (ws) {
        ws.close();
        ws = null;
    }

    // 关闭 PeerConnection
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }

    // 清空远程视频
    remoteVideo.srcObject = null;

    // 更新 UI
    joinBtn.disabled = false;
    leaveBtn.disabled = true;
    roomInput.disabled = false;
    currentRoom = null;
    updateStatus('已离开房间');
}

// 事件监听
joinBtn.addEventListener('click', joinRoom);
leaveBtn.addEventListener('click', leaveRoom);

roomInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        joinRoom();
    }
});

// 页面卸载时清理
window.addEventListener('beforeunload', () => {
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
    }
    leaveRoom();
});
