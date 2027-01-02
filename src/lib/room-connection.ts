import { ClientStatus, RoomClientMsg, RoomServerMsg, RoomStatus } from "../server/lib/room";
import { ServerConnection } from "./server-connection";
import { Profile } from "./profile/storage";

export class RoomConnection {
    roomId!: string;
    users!: { user: string; displayName: string; status: number | "ready" | "not ready" }[];
    status!: RoomStatus;

    chosenOption: ClientStatus = "not ready";

    constructor(public serverConnection: ServerConnection) {}

    setRoomInfo(roomInfo: RoomServerMsg & { type: "room-info" }) {
        if (this.status?.type != roomInfo.status.type) this.chosenOption = "not ready";

        this.roomId = roomInfo.roomId;
        this.users = roomInfo.users;
        this.status = roomInfo.status;
    }

    onMessage(msg: RoomServerMsg) {
        console.log(msg);
        const type = msg.type;
        switch (type) {
            case "room-info":
                this.setRoomInfo(msg);
                break;
            default:
                new Error(type satisfies never);
        }
    }

    send(msg: RoomClientMsg) {
        this.serverConnection._send(msg);
    }

    getHostPlayer() {
        return this.users[0];
    }

    isHost() {
        return this.serverConnection.profile.userId == this.getHostPlayer().user;
    }

    isMainCharacter() {
        if (this.status.type != "question") return undefined;
        return this.status.mainCharacter.user == this.serverConnection.profile.userId;
    }

    clickNextQuestion() {
        this.send({ type: "press-continue" });
    }

    answerQuestion(optionNr: number) {
        this.send({ type: "choose-option", option: optionNr });
        this.chosenOption = optionNr;
    }

    skipQuestion() {
        this.send({ type: "skip-question" });
    }

    updateProfile(profile: Profile) {
        this.send({ type: "update-profile", profile });
    }
}
