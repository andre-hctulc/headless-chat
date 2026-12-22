import type { ComponentType, ReactNode } from "react";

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

export type MessageProducer<TMessage extends BaseMessage = BaseMessage> = AsyncIterable<TMessage>;
