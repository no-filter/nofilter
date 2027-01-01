import express from "express";

export function createHttpServer() {
    const app = express();
    app.use(express.json());

    app.get("/", (_, res) => {
        res.json({ message: "HTTP Server is running." });
    });

    return app;
}
