import type { FC, ReactNode } from "react";
import clsx from "clsx";

interface ChatBoxProps {
    className?: string;
    children?: ReactNode;
}

export const ChatBox: FC<ChatBoxProps> = ({ className, children }) => {
    return <div className={clsx("box-border", className)}>{children}</div>;
};
