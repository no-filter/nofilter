<script setup lang="ts">
import { RoomConnection } from "../lib/room-connection";
import { storage } from "../main";
import { ref } from "vue";
import { onBeforeRouteLeave } from "vue-router";

const { room } = defineProps<{ room: RoomConnection }>();

const newProfile = ref({ ...room.serverConnection.profile });

onBeforeRouteLeave(() => {
    room.serverConnection.setProfile(newProfile.value);
});

function clearProfile() {
    storage.clear();
    window.location.reload();
}

function updateDisplayName(value: string) {
    if (value.trim() !== "") newProfile.value.displayName = value;
}
</script>

<template>
    <h1>Profile</h1>

    <label>Name</label>
    <input
        type="text"
        :value="newProfile.displayName"
        @input="(e) => updateDisplayName((e.target as HTMLInputElement).value)"
    />

    <hr />

    <label>Geschlecht</label>
    <select v-model="newProfile.sex">
        <option value="-">-</option>
        <option value="male">männlich</option>
        <option value="female">weiblich</option>
    </select>

    <hr />

    <button class="danger" @click="() => clearProfile()">Clear Profile</button>
</template>
