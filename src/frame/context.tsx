"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";
import type { BaseMessage, MessageRenderer } from "../messages/messages.types.js";
import type { MessageProducer } from "../messages/messages.types.js";
import { MessageRendererRegistry } from "../messages/message-renderer-registry.class.js";

interface ChatContext<TMessage extends BaseMessage = BaseMessage> {
    messageProducer: MessageProducer<TMessage>;
    messageRendererRegistry: MessageRendererRegistry;
}

const Context = createContext<ChatContext | undefined>(undefined);

export function useChatContext<TMessage extends BaseMessage = BaseMessage>(): ChatContext<TMessage> {
    const context = useContext(Context);
    if (!context) {
        throw new Error("`useChatContext` must be used within a `ChatProvider`");
    }
    return context as any;
}

interface ChatProviderProps<TMessage extends BaseMessage = BaseMessage> {
    children?: ReactNode;
    messageProducer: MessageProducer<TMessage>;
    messageRenderers: MessageRenderer[];
}

export function ChatProvider<T extends BaseMessage = BaseMessage>({
    children,
    messageProducer,
    messageRenderers,
}: ChatProviderProps<T>) {
    const messageRendererRegistry = useMemo(() => {
        return new MessageRendererRegistry(messageRenderers);
    }, [messageRenderers]);
    return (
        <Context.Provider value={{ messageProducer, messageRendererRegistry }}>{children}</Context.Provider>
    );
}
