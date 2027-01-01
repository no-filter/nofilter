<script setup lang="ts">
import { RoomConnection } from "../lib/room-connection";
import WaitingForHost from "./waiting-for-host.vue";

const { room } = defineProps<{ room: RoomConnection }>();
</script>

<template>
    <div v-if="room.status.type == 'start-screen'">
        <WaitingForHost :room="room" />
    </div>
</template>
