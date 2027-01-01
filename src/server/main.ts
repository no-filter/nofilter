import * as http from "node:http";
import { createHttpServer } from "./http/server";
import { createWebSocketServer } from "./websocket/server";

const httpServer = http.createServer(createHttpServer());
createWebSocketServer(httpServer);

const PORT = 3000;

httpServer.listen(PORT, () => {
    console.log(`Server läuft auf http://localhost:${PORT}`);
});
