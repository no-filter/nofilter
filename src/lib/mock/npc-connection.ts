import { ServerMockConnection } from "./server-mock-connection";
import { NoFilterServer } from "../../server/lib/nofilter-server";
import { RoomConnection } from "../room-connection";
import { NPCRoomConnection } from "./npc-room-connection";

export class NPCConnection extends ServerMockConnection {
    static counter = 0;

    constructor(server: NoFilterServer) {
        super(server);

        this.roomId = "0";
        const userId = NPCConnection.counter++;
        this.profile = { userId: "" + userId, displayName: "NPC_" + userId, sex: "-" };
    }

    connectNPC() {
        this.connect(this.roomId, this.profile);
    }

    override createRoomConnection(): RoomConnection {
        return new NPCRoomConnection(this);
    }
}
