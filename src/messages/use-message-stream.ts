import { useEffect, useMemo, useState } from "react";
import type { BaseMessage } from "./messages.types.js";
import type { MessageProducer } from "./messages.types.js";

export interface MessageStream<TMessage extends BaseMessage = BaseMessage> {
    /**
     * The list of messages in the stream.
     * Ordered from newest to oldest.
     */
    messages: TMessage[];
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

    useEffect(() => {
        let cancelled = false;
        (async () => {
            for await (const message of messageProducer) {
                if (cancelled) break;
                setMessages((prevMessages) => {
                    const newMessages = [message, ...prevMessages];
                    if (tail !== undefined) {
                        return newMessages.slice(0, tail);
                    }
                    return newMessages;
                });
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [messageProducer, tail]);

    const stream = useMemo<MessageStream<TMessage>>(() => {
        return {
            messages,
        };
    }, [messages]);

    return stream;
}
