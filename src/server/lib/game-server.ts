import { v4 } from "uuid";
import { Room } from "./room";
import { Profile } from "../../lib/profile/storage";

export type Connection = {
    socket: {
        send: (msg: string) => void;
        on: (event: "message" | "close", listener: (data: string) => void) => void;
    };
    room: Room;
    profile: Profile;
    status: number | "ready" | "not ready";
};

export class GameServer {
    rooms = new Map<string, Room>();
    roomUpdateInterval;

    constructor() {
        this.roomUpdateInterval = setInterval(() => {
            const now = Date.now();
            for (const r of this.rooms.values()) r.update(now);
        }, 120);
    }

    addUserToRoom(roomId: string | null, connection: Omit<Connection, "room" | "status">) {
        const con = connection as Connection;
        con.room = this.getRoom(roomId);
        con.status = "not ready";
        con.room.addUser(con);
    }

    getRoom(roomId: string | null): Room {
        if (!roomId) roomId = v4();
        if (!this.rooms.has(roomId)) this.rooms.set(roomId, new Room(roomId, this));

        console.log(this.toString());
        return this.rooms.get(roomId)!;
    }

    removeUserFromRoom(connection: Connection) {
        connection.room.removeUser(connection);
        if (connection.room.isEmpty()) this.rooms.delete(connection.room.id);

        console.log(this.toString());
    }

    toString() {
        return "room size " + [...this.rooms.values()].map((r) => r.id);
    }

    close() {
        clearInterval(this.roomUpdateInterval);
    }
}
