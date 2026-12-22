import type { ComponentType } from "react";

export interface BaseMessage {
    type: string;
    id: string;
}

export interface MessageProps<TMessage extends BaseMessage = BaseMessage> {
    message: TMessage;
    className?: string;
    key?: string;
}

export type MessageComponent<TMessage extends BaseMessage = BaseMessage> = ComponentType<
    MessageProps<TMessage>
>;

export interface MessageRenderer<TMessage extends BaseMessage = BaseMessage> {
    /** List of message types this renderer can handle */
    canRender: string[];
    id: string;
    order?: number;
    Component: MessageComponent<TMessage>;
}

export type MessageConnectionStatus = "connecting" | "connected" | "reconnecting" | "disconnected";

export interface MessageTransportCapabilities {
    /**
     * Reconnects the transport behind the current stream. The adapter owns retry,
     * replay and error handling; calling this must not require a new iterator.
     */
    reconnect?: () => void | Promise<void>;
    /** A subscribable snapshot of the adapter's connection status. */
    connection?: {
        getSnapshot: () => MessageConnectionStatus;
        subscribe: (listener: () => void) => () => void;
    };
}

/**
 * Creates a fresh stream for each invocation. The producer must honor the signal,
 * including while waiting for the next message.
 */
export type MessageProducer<TMessage extends BaseMessage = BaseMessage> = ((
    signal: AbortSignal,
) => AsyncIterable<TMessage>) & {
    transport?: MessageTransportCapabilities;
};
