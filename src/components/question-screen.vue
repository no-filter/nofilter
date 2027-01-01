<script setup lang="ts">
import { RoomConnection } from "../lib/room-connection";
import { onUnmounted, ref } from "vue";

const { room } = defineProps<{ room: RoomConnection }>();

const now = ref(Date.now());
const nowInterval = setInterval(() => {
    now.value = Date.now();
}, 120);
onUnmounted(() => clearInterval(nowInterval));
</script>

<template>
    <div v-if="room.status.type == 'question'">
        <button v-if="room.isHost()" @click="room.skipQuestion()">Skip</button>

        <div>{{ Math.max(Math.floor((room.status.resultTime - now) / 1000), 0) }}</div>
        <div>
            {{
                room.isMainCharacter()
                    ? "Wähle deine Antwort."
                    : `Was würde ${room.status.mainCharacter.displayName} wählen?`
            }}
        </div>

        <h1>{{ room.status.question }}</h1>
        <button
            v-for="(o, i) of room.status.options"
            :key="o"
            @click="room.answerQuestion(i)"
            :class="{ primary: i == room.chosenOption }"
        >
            {{ o }}
        </button>
    </div>
</template>
