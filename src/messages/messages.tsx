"use client";

import type { FC } from "react";
import { useMessageStream } from "./use-message-stream.js";
import { useChatContext } from "../frame/context.js";
import { NoMessageRenderer } from "./no-message-renderer.js";
import type { MessageProps } from "./messages.types.js";

export type SharedMessageProps = Partial<Omit<MessageProps, "message">>;

interface MessagesProps {
    /** Shared message props */
    messageProps?: SharedMessageProps;
}

export const Messages: FC<MessagesProps> = ({ messageProps }) => {
    const { messageProducer, messageRendererRegistry } = useChatContext();
    const { messages, status, error } = useMessageStream(messageProducer);

    if (status === "error") {
        throw error instanceof Error ? error : new Error("Message producer failed", { cause: error });
    }

    return (
        <>
            {messages.map((message) => {
                const renderer = messageRendererRegistry.match(message.type);
                if (!renderer) {
                    return <NoMessageRenderer message={message} />;
                }
                const Component = renderer.Component;
                return <Component key={message.id} message={message} {...messageProps} />;
            })}
        </>
    );
};
