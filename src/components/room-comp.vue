<script setup lang="ts">
import { RoomConnection } from "../lib/room-connection";
import ResultScreen from "./result-screen.vue";
import QuestionScreen from "./question-screen.vue";
import { Icon } from "@iconify/vue";
import StartScreen from "./start-screen.vue";
import { useRoute } from "vue-router";
import { serverConnection } from "../main";

const { room } = defineProps<{ room: RoomConnection }>();
const route = useRoute();

function getRoomLink() {
    return `${route.path}?room=${room.roomId}`;
}
</script>

<template>
    <div class="mb-10">
        <div class="flex justify-between">
            <a :href="getRoomLink()">Link zum Einladen</a>
            <RouterLink
                :to="`/nofilter/profile?${Object.entries(route.query)
                    .map((e) => e[0] + '=' + e[1])
                    .join('&')}`"
                >Settings</RouterLink
            >
        </div>
        <div
            v-for="u of room.users"
            :key="u.user"
            class="flex gap-2 items-center"
            :class="{
                'text-green-400': u.status == 'ready',
                'text-orange-400': u.status == 'not ready',
                'text-blue-400': typeof u.status == 'number'
            }"
        >
            <span class="w-4 h-4 flex justify-center items-center"
                ><Icon
                    v-if="typeof u.status != 'number'"
                    :icon="{ 'not ready': 'lucide:clock', ready: 'lucide:check-circle' }[u.status]!"
                />{{ typeof u.status == "number" ? u.status : "" }}</span
            >
            {{ u.displayName }} {{ room.getHostPlayer().user == u.user ? "(Host)" : "" }}
            {{ serverConnection.user == u.user ? "(Du)" : "" }}
        </div>
    </div>

    <StartScreen :room="room" />
    <QuestionScreen :room="room" />
    <ResultScreen :room="room" />
</template>
