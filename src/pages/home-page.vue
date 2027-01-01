<script setup lang="ts">
import { onMounted } from "vue";
import { websocket } from "../lib/websocket";
import { useRoute } from "vue-router";
import { v4 } from "uuid";
import RoomComp from "../components/room-comp.vue";

onMounted(async () => {
    const params = useRoute();
    let roomId = params.query.room;
    if (typeof roomId != "string") roomId = v4();

    let userId = params.query.user;
    if (!userId || typeof userId != "string") userId = localStorage.getItem("userId");
    if (!userId) {
        userId = v4();
        localStorage.setItem("userId", userId);
    }

    let displayName = params.query.displayName;
    if (!displayName || typeof displayName != "string") displayName = prompt("Wie willst du heißen?") || "Bastard";

    websocket.connect(roomId, userId, displayName);
});
</script>

<template>
    <div class="px-10 py-4 max-h-full m-auto">
        <div class="flex flex-col flex-grow w-full h-full gap-2">
            <div v-if="websocket.hasRoom.value">
                <RoomComp :room="websocket.room!" />
            </div>
        </div>
    </div>
</template>
