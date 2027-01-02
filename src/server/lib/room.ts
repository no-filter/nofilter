import questions from "../../../res/questions.json";
import { Connection, GameServer } from "./game-server";
import { Profile } from "../../lib/profile/storage";

export type RoomStatus =
    | {
          type: "start-screen";
      }
    | {
          type: "result-screen";
          question: string;
          options: string[];
          mainCharacter: { user: string; displayName: string; status: ClientStatus };
      }
    | {
          type: "question";
          question: string;
          options: string[];
          mainCharacter: { user: string; displayName: string };
          resultTime: number;
      };

export type ClientStatus = number | "ready" | "not ready";

export type RoomClientMsg =
    | { type: "press-continue" }
    | { type: "choose-option"; option: number }
    | { type: "skip-question" }
    | { type: "update-profile"; profile: Profile };
export type RoomServerMsg = {
    type: "room-info";
    users: { user: string; displayName: string; status: ClientStatus }[];
    roomId: string;
    status: RoomStatus;
};

export class Room {
    users = new Map<string, Connection>();
    status: RoomStatus = { type: "start-screen" };

    constructor(
        public id: string,
        public gameServer: GameServer
    ) {}

    update(now: number) {
        if (this.status.type == "question" && this.status.resultTime <= now) this.showResults();
    }

    onMessage(user: Connection, data: string) {
        const msg: RoomClientMsg = JSON.parse(data);
        const type = msg.type;
        switch (type) {
            case "press-continue":
                if (user.profile.userId != this.getHostPlayer().profile.userId) break;
                this.newQuestion();
                break;
            case "choose-option":
                this.setAnswer(user, msg);
                break;
            case "skip-question":
                if (user.profile.userId != this.getHostPlayer().profile.userId) break;
                if (this.status.type == "question") this.showResults();
                break;
            case "update-profile":
                if (user.profile.userId != msg.profile.userId) break;
                this.users.get(user.profile.userId)!.profile = msg.profile;
                this.broadcastRoomInfo();
                break;
            default:
                new Error(type satisfies never);
        }
        console.log(user.profile.userId, msg);
    }

    newQuestion() {
        for (const u of this.users.values()) u.status = "not ready";
        const mainCharacter = [...this.users.values()][Math.floor(Math.random() * this.users.size)];
        const q = { ...questions[Math.floor(Math.random() * questions.length)] };

        const otherPlayers = [...this.users.values()].filter((u) => u.profile.userId != mainCharacter.profile.userId);
        const guessingPlayer = otherPlayers[Math.floor(Math.random() * otherPlayers.length)];
        q.question = q.question.replaceAll(/{GUESSING_PLAYER}/g, guessingPlayer.profile.displayName);

        this.status = {
            type: "question",
            question: q.question,
            options: q.options,
            mainCharacter: { user: mainCharacter.profile.userId, displayName: mainCharacter.profile.displayName },
            resultTime: Date.now() + 50 * 1000
        };
        this.broadcastRoomInfo();
    }

    setAnswer(user: Connection, msg: RoomClientMsg & { type: "choose-option" }) {
        user.status = msg.option;
        if ([...this.users.values()].some((u) => u.status == "not ready")) this.broadcastRoomInfo();
        else this.showResults();
    }

    showResults() {
        const currentStatus = this.status as RoomStatus & { type: "question" };
        const currentMainCharacter = [...this.users.values()].find(
            (u) => u.profile.userId == currentStatus.mainCharacter.user
        );
        this.status = {
            type: "result-screen",
            question: currentStatus.question,
            options: currentStatus.options,
            mainCharacter: {
                ...currentStatus.mainCharacter,
                status: !currentMainCharacter ? "not ready" : currentMainCharacter.status
            }
        };
        this.broadcastRoomInfo(true);
    }

    addUser(connection: Connection) {
        this.users.set(connection.profile.userId, connection);
        connection.socket.on("message", (data: string) => this.onMessage(connection, data));
        connection.socket.on("close", () => this.gameServer.removeUserFromRoom(connection));
        this.broadcastRoomInfo();
    }

    removeUser(connection: Connection) {
        this.users.delete(connection.profile.userId);
        this.broadcastRoomInfo();
    }

    getHostPlayer() {
        return [...this.users.values()][0];
    }

    broadcastRoomInfo(showResults: true = false as true) {
        const userList = [...this.users.values()].map((u) => ({
            user: u.profile.userId,
            displayName: u.profile.displayName,
            status: showResults ? u.status : u.status === "not ready" ? "not ready" : "ready"
        }));
        console.log("users", userList);

        this.sendAll({ type: "room-info", users: userList, roomId: this.id, status: this.status });
    }

    isEmpty() {
        return this.users.size == 0;
    }

    send(user: Connection, msg: RoomServerMsg) {
        const msgString = typeof msg === "string" ? msg : JSON.stringify(msg);
        user.socket.send(msgString);
    }

    sendAll(msg: RoomServerMsg) {
        this.sendGroup([...this.users.values()], msg);
    }

    sendOthers(user: Connection, msg: RoomServerMsg) {
        this.sendGroup(
            [...this.users.values()].filter((u) => u.profile.userId != user.profile.userId),
            msg
        );
    }

    sendGroup(users: Connection[], msg: RoomServerMsg) {
        const msgString = JSON.stringify(msg) as unknown as RoomServerMsg;
        users.forEach((u) => this.send(u, msgString));
    }
}
