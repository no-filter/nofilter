import { RoomClientMsg } from "../../server/lib/room";
import { ServerConnection } from "../server-connection";
import { MockSocket } from "./mock-socket";
import { NoFilterServer } from "../../server/lib/nofilter-server";

export class ServerMockConnection extends ServerConnection {
    mockSocket?: MockSocket;

    constructor(public server: NoFilterServer) {
        super();
    }

    setupSocket(): void {
        if (this.mockSocket) return;
        this.mockSocket = new MockSocket((msg) => this._onMessage(msg));

        this.server.connectUser("0", {
            socket: this.mockSocket,
            user: this.user,
            displayName: this.displayName
        });
    }

    _send(data: RoomClientMsg) {
        this.mockSocket?.messageListener?.(JSON.stringify(data));
    }
}
