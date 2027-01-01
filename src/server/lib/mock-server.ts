import { NoFilterServer } from "./nofilter-server";
import { Connection, GameServer } from "./game-server";
import { NPCConnection } from "../../lib/mock/npc-connection";

export class MockServer implements NoFilterServer {
    gameServer = new GameServer();

    connectUser(roomId: string | null, connection: Omit<Connection, "room" | "status">) {
        if (connection.profile.userId.length > 10) {
            this.gameServer.addUserToRoom(roomId, connection);
            new NPCConnection(this).connectNPC();
            new NPCConnection(this).connectNPC();
        } else this.gameServer.addUserToRoom(roomId, connection);
    }

    close() {
        this.gameServer.close();
    }
}
