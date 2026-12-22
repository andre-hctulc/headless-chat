import type { FC, ReactNode } from "react";
import clsx from "clsx";

interface ChatBodyProps {
    className?: string;
    children?: ReactNode;
}

export const ChatBody: FC<ChatBodyProps> = ({ className, children }) => {
    return <div className={clsx("flex-1 min-h-0 overflow-y-auto", className)}>{children}</div>;
};
