<script setup lang="ts">
import { websocket } from "../lib/websocket";

const room = websocket.room;
</script>

<template>
    <div>Profile: {{ websocket.displayName }}</div>
</template>
