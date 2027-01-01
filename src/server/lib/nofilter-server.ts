import { Connection } from "./game-server";

export interface NoFilterServer {
    connectUser(roomId: string | null, connection: Omit<Connection, "room" | "status">): void;
    close(): void;
}
