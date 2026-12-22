import type { FC, ReactNode } from "react";
import clsx from "clsx";

interface ChatFooterProps {
    className?: string;
    children?: ReactNode;
}

export const ChatFooter: FC<ChatFooterProps> = ({ className, children }) => {
    return <div className={clsx("min-h-0 shrink-0", className)}>{children}</div>;
};
