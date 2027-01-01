import { WebSocket, WebSocketServer } from "ws";
import { Server as HttpServer } from "http";
import { Connect } from "vite";
import { Duplex } from "stream";
import { Room } from "./room";
import { v4 } from "uuid";
import IncomingMessage = Connect.IncomingMessage;

export type Connection = {
    socket: WebSocket;
    room: Room;
    user: string;
    displayName: string;
    status: number | "ready" | "not ready";
};
const rooms = new Map<string, Room>();

function addRoom(roomId: string | null): Room {
    if (!roomId) roomId = v4();
    if (!rooms.has(roomId)) rooms.set(roomId, new Room(roomId));

    console.log(
        "room size",
        [...rooms.values()].map((r) => r.id)
    );
    return rooms.get(roomId)!;
}

function removeUserFromRoom(connection: Connection) {
    connection.room.removeUser(connection);
    if (connection.room.isEmpty()) rooms.delete(connection.room.id);

    console.log(
        "room size",
        [...rooms.values()].map((r) => r.id)
    );
}

class WSS extends WebSocketServer {
    override handleUpgrade(
        request: InstanceType<typeof IncomingMessage>,
        socket: Duplex,
        upgradeHead: Buffer,
        callback: (
            client: InstanceType<typeof WebSocket.WebSocket>,
            request: InstanceType<typeof IncomingMessage>
        ) => void
    ) {
        const url = new URL(request.url!, `http://${request.headers.host}`);

        const room = addRoom(url.searchParams.get("room"));
        const user = url.searchParams.get("user");
        const displayName = url.searchParams.get("displayName");

        if (room && user && displayName) {
            super.handleUpgrade(request, socket, upgradeHead, (s, r) => {
                const connection: Connection = {
                    socket: s as unknown as WebSocket,
                    room,
                    user,
                    displayName,
                    status: "not ready"
                };
                callback(connection as unknown as WebSocket, r);
            });
        } else socket.end();
    }
}

export function createWebSocketServer(server: HttpServer) {
    const roomUpdateInterval = setInterval(() => {
        const now = Date.now();
        for (const r of rooms.values()) r.update(now);
    }, 120);

    const wss = new WSS({ server });
    wss.on("connection", (connection: Connection, request) => {
        connection.room.addUser(connection);
        connection.socket.on("message", (data: string) => connection.room.onMessage(connection, JSON.parse(data)));
        connection.socket.on("close", () => removeUserFromRoom(connection));
    });
    wss.on("close", () => clearInterval(roomUpdateInterval));
    return wss;
}
