import { RoomClientMsg, RoomServerMsg } from "../server/lib/room";
import { ServerConnection } from "./server-connection";

export class WebSocketConnection extends ServerConnection {
    private socket?: WebSocket;

    constructor(
        public ip: string,
        public port: number
    ) {
        super();
    }

    setupSocket(): void {
        if (this.socket) return;
        this.socket = new WebSocket(
            `ws://${this.ip}:${this.port}?room=${this.roomId}&userId=${this.profile.userId}&displayName=${this.profile.displayName}&sex=${this.profile.sex}`
        );

        this.socket.onopen = () => {
            console.log("Verbunden");
        };

        this.socket.onmessage = (event) => {
            const data = JSON.parse(event.data) as RoomServerMsg;
            this._onMessage(data);
        };

        this.socket.onclose = () => {
            console.log("Getrennt");
            this.socket = undefined;
        };

        this.socket.onerror = (error) => {
            console.error(error);
        };

        const disconnectFunction = () => {
            this.socket?.close();
            window.removeEventListener("beforeunload", disconnectFunction);
        };
        //onBeforeRouteLeave(() => disconnectFunction());
        window.addEventListener("beforeunload", disconnectFunction);
    }

    _send(data: RoomClientMsg) {
        this.socket?.send(JSON.stringify(data));
    }
}
