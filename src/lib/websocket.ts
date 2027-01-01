import { RoomConnection } from "./room-connection";
import { reactive, ref } from "vue";
import { RoomServerMsg } from "../server/websocket/room";

class WebSocketService {
    private socket?: WebSocket;
    room?: RoomConnection;
    hasRoom = ref(this.room != undefined);

    user!: string;
    displayName!: string;

    constructor(
        public ip: string,
        public port: number
    ) {}

    connect(roomId: string, user: string, displayName: string) {
        if (this.socket) return;

        this.user = user;
        this.displayName = displayName;

        this.socket = new WebSocket(
            `ws://${this.ip}:${this.port}?room=${roomId}&user=${this.user}&displayName=${this.displayName}`
        );

        this.socket.onopen = () => {
            console.log("Verbunden");
        };

        this.socket.onmessage = (event) => {
            const data = JSON.parse(event.data) as RoomServerMsg;
            if (this.room) this.room.onMessage(data);
            else if (data.type == "room-info") {
                this.room = reactive(new RoomConnection(data));
                this.hasRoom.value = true;
            }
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

    _send(data: unknown) {
        this.socket?.send(JSON.stringify(data));
    }
}

export const websocket = new WebSocketService("localhost", 3000);
