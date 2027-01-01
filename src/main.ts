import "./main.css";
import { createApp } from "vue";
import App from "./app.vue";
import { createRouter, createWebHistory } from "vue-router";
import HomePage from "./pages/home-page.vue";
import ProfileSettings from "./pages/profile-settings.vue";
import { Storage } from "./lib/profile/storage";

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: "/nofilter", component: HomePage },
        { path: "/nofilter/profile", component: ProfileSettings },
        { path: "/:path(.*)*", redirect: "/" }
    ]
});

export const storage = new Storage();
(async () => {
    createApp(App).use(router).mount("#app");
})();
