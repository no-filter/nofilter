<script setup lang="ts">
if (window.matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.classList.add("dark");
else document.documentElement.classList.remove("dark");
</script>

<template>
    <div id="main-app" class="h-full border-black">
        <router-view />
    </div>
</template>
