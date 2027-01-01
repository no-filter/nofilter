<script setup lang="ts">
import { onMounted } from "vue";
import { useRoute } from "vue-router";
import { v4 } from "uuid";
import { ServerConnection } from "./lib/server-connection";
import { ServerMockConnection } from "./lib/mock/server-mock-connection";
import { MockServer } from "./server/lib/mock-server";
import { WebSocketConnection } from "./lib/websocket-connection";
import { storage } from "./main";

if (window.matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.classList.add("dark");
else document.documentElement.classList.remove("dark");

const isMockServer = true;
const serverConnection: ServerConnection = isMockServer
    ? new ServerMockConnection(new MockServer())
    : new WebSocketConnection("localhost", 3000);

onMounted(async () => {
    let roomId = useRoute().query.room;
    if (typeof roomId != "string") roomId = v4();

    serverConnection.connect(roomId, storage.load());
});
</script>

<template>
    <div id="main-app" class="h-full border-black">
        <div class="px-10 py-4 max-h-full m-auto">
            <div class="flex flex-col flex-grow w-full h-full gap-2">
                <div v-if="serverConnection.hasRoom.value">
                    <router-view :room="serverConnection.room!" />
                </div>
            </div>
        </div>
    </div>
</template>
