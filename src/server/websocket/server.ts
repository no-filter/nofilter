import { WebSocket, WebSocketServer } from "ws";
import { IncomingMessage, Server as HttpServer } from "http";
import { Duplex } from "stream";
import { Connection, GameServer } from "../lib/game-server";
import { NoFilterServer } from "../lib/nofilter-server";
import { Profile } from "../../lib/profile/storage";

type WSSConnection = {
    socket: WebSocket;
    roomId: string | null;
    profile: Profile;
};

export class NoFilterWebSocketServer extends WebSocketServer implements NoFilterServer {
    gameServer = new GameServer();

    constructor(server: HttpServer) {
        super({ server });
        this.on("connection", (wssConnection: WSSConnection, request) => {
            this.connectUser(wssConnection.roomId, {
                socket: wssConnection.socket,
                profile: wssConnection.profile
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

        const userId = url.searchParams.get("user");
        const displayName = url.searchParams.get("displayName");
        const sex = url.searchParams.get("sex");

        if (userId && displayName && sex && ["male", "female", "-"].includes(sex)) {
            super.handleUpgrade(request, socket, upgradeHead, (s, r) => {
                const connection: WSSConnection = {
                    socket: s as unknown as WebSocket,
                    roomId: url.searchParams.get("room"),
                    profile: { userId, displayName, sex: sex as Profile["sex"] }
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
