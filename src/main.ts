import "./main.css";
import { createApp } from "vue";
import App from "./app.vue";
import { createRouter, createWebHistory } from "vue-router";
import HomePage from "./pages/home-page.vue";
import ProfileSettings from "./pages/profile-settings.vue";
import { WebSocketConnection } from "./lib/websocket-connection";
import { ServerConnection } from "./lib/server-connection";
import { ServerMockConnection } from "./lib/mock/server-mock-connection";
import { MockServer } from "./server/lib/mock-server";

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: "/nofilter", component: HomePage },
        { path: "/nofilter/profile", component: ProfileSettings },
        { path: "/:path(.*)*", redirect: "/" }
    ]
});

const isMockServer = true;
export const serverConnection: ServerConnection = isMockServer
    ? new ServerMockConnection(new MockServer())
    : new WebSocketConnection("localhost", 3000);

(async () => {
    createApp(App).use(router).mount("#app");
})();
