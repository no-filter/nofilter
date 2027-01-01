<script setup lang="ts">
import RoomComp from "../components/room-comp.vue";
import { RoomConnection } from "../lib/room-connection";

const { room } = defineProps<{ room: RoomConnection }>();
</script>

<template>
    <RoomComp :room="room" />
</template>
