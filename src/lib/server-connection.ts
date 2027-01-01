import { RoomConnection } from "./room-connection";
import { reactive, ref } from "vue";
import { RoomClientMsg, RoomServerMsg } from "../server/lib/room";

export abstract class ServerConnection {
    room?: RoomConnection;
    hasRoom = ref(this.room != undefined);

    roomId!: string;
    user!: string;
    displayName!: string;

    connect(roomId: string, user: string, displayName: string) {
        this.roomId = roomId;
        this.user = user;
        this.displayName = displayName;

        this.setupSocket();
    }

    abstract setupSocket(): void;

    _onMessage(msg: RoomServerMsg) {
        if (this.room) this.room.onMessage(msg);
        else if (msg.type == "room-info") {
            this.room = reactive(this.createRoomConnection()) as unknown as RoomConnection;
            this.room.setRoomInfo(msg);
            this.hasRoom.value = true;
        }
    }

    createRoomConnection(): RoomConnection {
        return new RoomConnection(this);
    }

    abstract _send(msg: RoomClientMsg): void;
}
