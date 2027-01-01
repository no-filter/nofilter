<script setup lang="ts">
import { RoomConnection } from "../lib/room-connection";
import WaitingForHost from "./waiting-for-host.vue";

const { room } = defineProps<{ room: RoomConnection }>();
</script>

<template>
    <div v-if="room.status.type == 'result-screen'">
        <h1>Unsere Antworten:</h1>
        <div>{{ `Was würde ${room.status.mainCharacter.displayName} wählen?` }}</div>
        <h3>{{ room.status.question }}</h3>

        <div class="flex gap-2">
            <div v-for="(o, i) of room.status.options" :key="i">
                <h3
                    :class="{
                        'text-green-400': i == room.status.mainCharacter.status,
                        'text-red-400':
                            i != room.status.mainCharacter.status && room.status.mainCharacter.status != 'not ready'
                    }"
                >
                    {{ o }}
                </h3>
                <div
                    v-for="user of room.users.filter((u) => u.status == i)"
                    :key="user.user"
                    :class="{
                        'text-green-400': user.user == room.status.mainCharacter.user,
                        'font-bold': user.user == room.status.mainCharacter.user
                    }"
                >
                    {{ user.displayName }}
                </div>
            </div>
        </div>
        <div class="mt-5" v-if="room.users.filter((u) => u.status == 'not ready').length > 0">
            <div class="text-orange-400 font-bold">not ready</div>
            <div
                v-for="user of room.users.filter((u) => u.status == 'not ready')"
                :key="user.user"
                :class="{
                    'text-green-400': user.user == room.status.mainCharacter.user,
                    'font-bold': user.user == room.status.mainCharacter.user
                }"
            >
                {{ user.displayName }}
            </div>
        </div>

        <div class="pt-10">
            <WaitingForHost :room="room" />
        </div>
    </div>
</template>
