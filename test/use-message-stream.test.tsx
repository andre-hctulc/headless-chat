import { afterAll, afterEach, beforeAll, expect, test } from "@jest/globals";
import { act, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { BaseMessage, MessageProducer } from "../src/messages/messages.types.js";
import { useMessageStream, type MessageStream } from "../src/messages/use-message-stream.js";

type Props = {
    producer: MessageProducer;
    initial?: BaseMessage[];
    tail?: number;
};

let renderer: Root | undefined;
let container: HTMLDivElement | undefined;
let current: MessageStream;

function Harness({ producer, initial, tail }: Props) {
    current = useMessageStream(producer, initial, { tail });
    return null;
}

async function mount(props: Props, strict = false) {
    await act(async () => {
        container = document.createElement("div");
        document.body.appendChild(container);
        renderer = createRoot(container);
        const element = <Harness {...props} />;
        renderer.render(strict ? <StrictMode>{element}</StrictMode> : element);
    });
}

async function update(props: Props) {
    await act(async () => {
        renderer!.render(<Harness {...props} />);
    });
}

async function unmount() {
    await act(async () => {
        renderer?.unmount();
        renderer = undefined;
        container?.remove();
        container = undefined;
    });
}

beforeAll(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
});

afterEach(async () => {
    await unmount();
});

afterAll(() => {
    Reflect.deleteProperty(globalThis, "IS_REACT_ACT_ENVIRONMENT");
});

test("collects messages newest first, respects the tail, and exposes transport capabilities", async () => {
    let receivedSignal: AbortSignal | undefined;
    const producer: MessageProducer = async function* (signal) {
        receivedSignal = signal;
        yield { id: "1", type: "message" };
        yield { id: "2", type: "message" };
    };
    producer.transport = { reconnect: () => {} };

    await mount({ producer, tail: 1 });
    expect(current.messages.map((message) => message.id)).toEqual(["2"]);
    expect(current.status).toBe("complete");
    expect(current.error).toBeNull();
    expect(current.transport).toBe(producer.transport);
    expect(receivedSignal?.aborted).toBe(false);
    await unmount();
    expect(receivedSignal?.aborted).toBe(true);
});

test("aborts pending streams on producer replacement and unmount", async () => {
    const signals: AbortSignal[] = [];
    const producer: MessageProducer = (signal) => {
        signals.push(signal);
        return {
            async *[Symbol.asyncIterator]() {
                await new Promise<void>((resolve) => {
                    signal.addEventListener("abort", () => resolve(), { once: true });
                });
                throw new Error("cancelled");
            },
        };
    };
    const replacement: MessageProducer = (signal) => {
        signals.push(signal);
        return {
            async *[Symbol.asyncIterator]() {
                await new Promise<void>((resolve) => {
                    signal.addEventListener("abort", () => resolve(), { once: true });
                });
            },
        };
    };

    await mount({ producer });
    await update({ producer: replacement });
    expect(signals).toHaveLength(2);
    expect(signals[0].aborted).toBe(true);
    expect(current.status).toBe("streaming");
    expect(current.error).toBeNull();
    await unmount();
    expect(signals[1].aborted).toBe(true);
});

test("restarts the stream when the tail changes", async () => {
    const signals: AbortSignal[] = [];
    const producer: MessageProducer = async function* (signal) {
        signals.push(signal);
        await new Promise<void>((resolve) => {
            signal.addEventListener("abort", () => resolve(), { once: true });
        });
    };

    await mount({ producer, tail: 1 });
    await update({ producer, tail: 2 });
    expect(signals).toHaveLength(2);
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(false);
    expect(current.status).toBe("streaming");
});

test("ignores late messages and completion from a replaced stream", async () => {
    let release!: () => void;
    const oldProducer: MessageProducer = async function* () {
        await new Promise<void>((resolve) => {
            release = resolve;
        });
        yield { id: "stale", type: "message" };
    };
    const newProducer: MessageProducer = async function* () {
        yield { id: "current", type: "message" };
    };

    await mount({ producer: oldProducer });
    await update({ producer: newProducer });
    await act(async () => {
        release();
    });
    expect(current.messages.map((message) => message.id)).toEqual(["current"]);
    expect(current.status).toBe("complete");
});

test("exposes synchronous and asynchronous producer errors", async () => {
    const error = new Error("connection failed");
    const synchronous: MessageProducer = () => {
        throw error;
    };
    await mount({ producer: synchronous });
    expect(current.status).toBe("error");
    expect(current.error).toBe(error);

    const asynchronous: MessageProducer = async function* () {
        yield { id: "1", type: "message" };
        throw error;
    };
    await update({ producer: asynchronous });
    expect(current.status).toBe("error");
    expect(current.error).toBe(error);
    expect(current.messages[0].id).toBe("1");
});

test("creates a fresh subscription after React Strict Mode cleanup", async () => {
    const signals: AbortSignal[] = [];
    const producer: MessageProducer = async function* (signal) {
        signals.push(signal);
        await new Promise<void>((resolve) => {
            signal.addEventListener("abort", () => resolve(), { once: true });
        });
    };

    await mount({ producer }, true);
    expect(signals).toHaveLength(2);
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(false);
    await unmount();
    expect(signals[1].aborted).toBe(true);
});
