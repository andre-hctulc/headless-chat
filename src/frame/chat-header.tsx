import type { FC, ReactNode } from "react";
import clsx from "clsx";

interface ChatHeaderProps {
    className?: string;
    children?: ReactNode;
}

export const ChatHeader: FC<ChatHeaderProps> = ({ className, children }) => {
    return <div className={clsx("min-h-0 shrink-0", className)}>{children}</div>;
};
