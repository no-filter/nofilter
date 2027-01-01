import { RoomServerMsg } from "../../server/lib/room";

export class MockSocket {
    messageListener?: (data: string) => void;
    closeListener?: (data: string) => void;

    constructor(private _onMessage: (msg: RoomServerMsg) => void) {}

    send(msg: string) {
        const data = JSON.parse(msg) as RoomServerMsg;
        this._onMessage(data);
    }

    on(event: "message" | "close", listener: (data: string) => void) {
        if (event == "message") this.messageListener = listener;
        if (event == "close") this.closeListener = listener;
    }
}
