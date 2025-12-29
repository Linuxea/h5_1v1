package main

import (
	"log"
)

// Hub 管理所有房间和客户端连接
type Hub struct {
	rooms      map[string]*Room
	register   chan *Client
	unregister chan *Client
	broadcast  chan *Message
}

// NewHub 创建新的 Hub
func NewHub() *Hub {
	return &Hub{
		rooms:      make(map[string]*Room),
		register:   make(chan *Client),
		unregister: make(chan *Client),
		broadcast:  make(chan *Message),
	}
}

// run 启动 Hub 的主循环
func (h *Hub) run() {
	for {
		select {
		case client := <-h.register:
			h.handleRegister(client)

		case client := <-h.unregister:
			h.handleUnregister(client)

		case message := <-h.broadcast:
			h.handleBroadcast(message)
		}
	}
}

// handleRegister 处理客户端注册
func (h *Hub) handleRegister(client *Client) {
	roomID := client.roomID
	room, exists := h.rooms[roomID]
	if !exists {
		room = NewRoom(roomID)
		h.rooms[roomID] = room
		log.Printf("Created room: %s", roomID)
	}

	room.Clients[client] = true
	log.Printf("Client joined room: %s, total clients: %d", roomID, len(room.Clients))
}

// handleUnregister 处理客户端注销
func (h *Hub) handleUnregister(client *Client) {
	roomID := client.roomID
	room, exists := h.rooms[roomID]
	if !exists {
		return
	}

	if _, ok := room.Clients[client]; ok {
		delete(room.Clients, client)
		close(client.send)
		log.Printf("Client left room: %s, remaining clients: %d", roomID, len(room.Clients))

		// 如果房间为空，删除房间
		if len(room.Clients) == 0 {
			delete(h.rooms, roomID)
			log.Printf("Deleted empty room: %s", roomID)
		}
	}
}

// handleBroadcast 处理消息广播
func (h *Hub) handleBroadcast(message *Message) {
	room, exists := h.rooms[message.RoomID]
	if !exists {
		return
	}

	// 广播给房间内的所有其他客户端
	for client := range room.Clients {
		client.sendMessage(message)
	}
}
