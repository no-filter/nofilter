import type { Config } from "tailwindcss";

export default {
    darkMode: "class",
    content: ["./index.html", "./src/**/*.{vue,js,ts}"],
    theme: {
        extend: {
            colors: {
                primary: "#5c6ac4",
                secondary: "#ecc94b",
                danger: "#ef4444"
            },
            fontFamily: {
                mono: ["monospace"]
            }
        }
    }
} satisfies Config;
