<script setup lang="ts">
import { serverConnection } from "../main";

const room = serverConnection.room;
</script>

<template>
    <div>Profile: {{ serverConnection.displayName }}</div>
</template>
