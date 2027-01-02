import { RoomConnection } from "./room-connection";
import { reactive, ref } from "vue";
import { RoomClientMsg, RoomServerMsg } from "../server/lib/room";
import { Profile } from "./profile/storage";
import { storage } from "../main";

export abstract class ServerConnection {
    room?: RoomConnection;
    hasRoom = ref(this.room != undefined);

    roomId!: string;
    profile!: Profile;

    connect(roomId: string, profile: Profile) {
        this.roomId = roomId;
        this.setProfile(profile);

        this.setupSocket();
    }

    setProfile(profile: Profile) {
        this.profile = profile;
        this.room?.updateProfile(profile);
        storage.store(profile);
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
