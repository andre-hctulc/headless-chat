import { useEffect, useMemo, useState } from "react";
import type { BaseMessage } from "./messages.types.js";
import type { MessageProducer, MessageTransportCapabilities } from "./messages.types.js";

export interface MessageStream<TMessage extends BaseMessage = BaseMessage> {
    /**
     * The list of messages in the stream.
     * Ordered from newest to oldest.
     */
    messages: TMessage[];
    /** Consumption state; distinct from the optional transport connection status. */
    status: "streaming" | "complete" | "error";
    /** The original producer error, when status is "error". */
    error: unknown;
    transport?: MessageTransportCapabilities;
}

interface MessageStreamOptions {
    tail?: number;
}

export function useMessageStream<TMessage extends BaseMessage = BaseMessage>(
    messageProducer: MessageProducer<TMessage>,
    defaultMessages?: TMessage[],
    options?: MessageStreamOptions,
) {
    const { tail } = options ?? {};
    const [messages, setMessages] = useState<TMessage[]>(defaultMessages ?? []);
    const [state, setState] = useState<{
        producer: MessageProducer<TMessage>;
        status: MessageStream<TMessage>["status"];
        error: unknown;
    }>({ producer: messageProducer, status: "streaming", error: null });

    useEffect(() => {
        const controller = new AbortController();
        setState({ producer: messageProducer, status: "streaming", error: null });
        (async () => {
            try {
                for await (const message of messageProducer(controller.signal)) {
                    if (controller.signal.aborted) break;
                    setMessages((prevMessages) => {
                        const newMessages = [message, ...prevMessages];
                        if (tail !== undefined) {
                            return newMessages.slice(0, tail);
                        }
                        return newMessages;
                    });
                }
                if (!controller.signal.aborted) {
                    setState({ producer: messageProducer, status: "complete", error: null });
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setState({ producer: messageProducer, status: "error", error });
                }
            }
        })();
        return () => {
            controller.abort();
        };
    }, [messageProducer, tail]);

    const stream = useMemo<MessageStream<TMessage>>(() => {
        return {
            messages,
            status: state.producer === messageProducer ? state.status : "streaming",
            error: state.producer === messageProducer ? state.error : null,
            transport: messageProducer.transport,
        };
    }, [messages, state, messageProducer]);

    return stream;
}
