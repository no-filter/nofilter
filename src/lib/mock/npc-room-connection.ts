import { RoomConnection } from "../room-connection";
import { RoomServerMsg, RoomStatus } from "../../server/lib/room";
import { ServerConnection } from "../server-connection";

export class NPCRoomConnection extends RoomConnection {
    lastRoomStatus!: RoomStatus["type"];
    timeouts: ReturnType<typeof setTimeout>[] = [];

    constructor(serverConnection: ServerConnection) {
        super(serverConnection);
    }

    onRoomChangedStatus(roomInfo: RoomServerMsg & { type: "room-info" }) {
        if (roomInfo.status.type == "start-screen" || roomInfo.status.type == "result-screen")
            this.addTimeout(() => this.clickNextQuestion(), 2000, 800);

        if (roomInfo.status.type == "question") {
            this.addTimeout(() => this.skipQuestion(), 10000, 800);

            const option = Math.floor(Math.random() * roomInfo.status.options.length);
            this.addTimeout(() => this.answerQuestion(option), 2000, 1000);
        }
    }

    override setRoomInfo(roomInfo: RoomServerMsg & { type: "room-info" }) {
        super.setRoomInfo(roomInfo);

        if (roomInfo.status.type == this.lastRoomStatus) return;
        this.lastRoomStatus = roomInfo.status.type;

        this.clearTimeouts();
        this.onRoomChangedStatus(roomInfo);
    }

    addTimeout(callback: () => void, delay: number, variation: number) {
        this.timeouts.push(setTimeout(callback, delay - variation / 2 + Math.random() * variation));
    }

    clearTimeouts() {
        for (const t of this.timeouts) clearTimeout(t);
    }
}
