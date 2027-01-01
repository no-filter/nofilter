<script setup lang="ts">
import { RoomConnection } from "../lib/room-connection";

const { room } = defineProps<{ room: RoomConnection }>();
</script>

<template>
    <div v-if="room.users.length > 1">
        <div v-if="!room.isHost()">Wir warten auf {{ room.getHostPlayer().displayName }}...</div>
        <div v-if="room.isHost()">
            <div>Wir warten auf dich...</div>
            <button class="primary" @click="room.clickNextQuestion">Nächste Frage</button>
        </div>
    </div>
    <div v-if="room.users.length <= 1">Du bist alleine...</div>
</template>
