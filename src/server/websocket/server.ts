import { WebSocket, WebSocketServer } from "ws";
import { IncomingMessage, Server as HttpServer } from "http";
import { Duplex } from "stream";
import { Connection, GameServer } from "../lib/game-server";
import { NoFilterServer } from "../lib/nofilter-server";

type WSSConnection = {
    socket: WebSocket;
    roomId: string | null;
    user: string;
    displayName: string;
};

export class NoFilterWebSocketServer extends WebSocketServer implements NoFilterServer {
    gameServer = new GameServer();

    constructor(server: HttpServer) {
        super({ server });
        this.on("connection", (wssConnection: WSSConnection, request) => {
            this.connectUser(wssConnection.roomId, {
                socket: wssConnection.socket,
                user: wssConnection.user,
                displayName: wssConnection.displayName
            });
        });
        this.on("close", () => this.close());
    }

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

        const user = url.searchParams.get("user");
        const displayName = url.searchParams.get("displayName");

        if (user && displayName) {
            super.handleUpgrade(request, socket, upgradeHead, (s, r) => {
                const connection: WSSConnection = {
                    socket: s as unknown as WebSocket,
                    roomId: url.searchParams.get("room"),
                    user,
                    displayName
                };
                callback(connection as unknown as WebSocket, r);
            });
        } else socket.end();
    }

    connectUser(roomId: string | null, connection: Omit<Connection, "room" | "status">) {
        this.gameServer.addUserToRoom(roomId, connection);
    }

    close() {
        this.gameServer.close();
    }
}
