import { useRoute } from "vue-router";
import { v4 } from "uuid";

export type Profile = {
    userId: string;
    displayName: string;
    sex: "male" | "female" | "-";
};

export class Storage {
    load(): Profile {
        return {
            userId: this.getProp("userId", v4()),
            displayName: this.getProp("displayName", "Bastard"),
            sex: this.getProp("sex", "-") as Profile["sex"]
        };
    }

    store(profile: Profile) {
        for (const [k, v] of Object.entries(profile)) this.set(k, v);
    }

    clear() {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key?.startsWith(this.getStoragePrefix())) localStorage.removeItem(key);
        }
    }

    private getProp(propName: string, defaultValue: string) {
        let value = useRoute()?.query[propName];
        if (!value || typeof value != "string") value = this.get(propName);
        if (!value) value = defaultValue;
        this.set(propName, value);

        return value;
    }

    private get(propName: string) {
        return localStorage.getItem(this.getStorageKey(propName));
    }

    private set(propName: string, v: string) {
        localStorage.setItem(this.getStorageKey(propName), v);
    }

    private getStorageKey(propName: string) {
        return this.getStoragePrefix() + propName;
    }

    private getStoragePrefix() {
        return "nofilter/";
    }
}
