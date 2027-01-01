<script setup lang="ts">
import { RoomConnection } from "../lib/room-connection";
import { storage } from "../main";

const { room } = defineProps<{ room: RoomConnection }>();
</script>

<template>
    <div>Profile: {{ room.serverConnection.profile.displayName }}</div>
    <button @click="() => storage.clear()">Clear Profile</button>
</template>
