package main

import "encoding/json"

// Message 表示 WebSocket 消息
type Message struct {
	Type    string          `json:"type"`
	RoomID  string          `json:"roomId"`
	Payload json.RawMessage `json:"payload"`
}

// Room 表示一个聊天房间
type Room struct {
	ID      string
	Clients map[*Client]bool
}

// NewRoom 创建新房间
func NewRoom(id string) *Room {
	return &Room{
		ID:      id,
		Clients: make(map[*Client]bool),
	}
}
