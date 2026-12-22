import type { FC } from "react";
import type { BaseMessage } from "./messages.types";
import clsx from "clsx";

interface NoMessageRendererProps {
    className?: string;
    message?: BaseMessage;
}

export const NoMessageRenderer: FC<NoMessageRendererProps> = ({ className, message }) => {
    return (
        <div className={clsx("", className)}>
            <p className="text-sm text-red-500">
                No renderer available{message ? ` for message ${message.type}/${message.id}` : ""}
            </p>
        </div>
    );
};
