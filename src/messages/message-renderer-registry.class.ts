import type { MessageRenderer } from "./messages.types.js";

export class MessageRendererRegistry {
    #typeMap: Map<string, Map<string, MessageRenderer>> = new Map();
    #untypedMap = new Map<string, MessageRenderer>();

    constructor(initialMessages: MessageRenderer[] = []) {
        this.add(...initialMessages);
    }

    add(...renderers: MessageRenderer[]): void {
        for (const renderer of renderers) {
            renderer.canRender.forEach((type) => {
                if (type === "*") {
                    this.#untypedMap.set(renderer.id, renderer);
                    return;
                }
                if (!this.#typeMap.has(type)) {
                    this.#typeMap.set(type, new Map());
                }
                this.#typeMap.get(type)?.set(renderer.id, renderer);
            });
        }
    }

    remove(...rendererIds: string[]): void {
        for (const map of this.#typeMap.values()) {
            for (const id of rendererIds) {
                map.delete(id);
            }
        }
        for (const id of rendererIds) {
            this.#untypedMap.delete(id);
        }
    }

    all(): MessageRenderer[] {
        const allRenderers: MessageRenderer[] = [];
        for (const renderers of this.#typeMap.values()) {
            allRenderers.push(...renderers.values());
        }
        allRenderers.push(...this.#untypedMap.values());
        return allRenderers;
    }

    matchMany(type: string): MessageRenderer[] {
        return [...(this.#typeMap.get(type)?.values() ?? []), ...this.#untypedMap.values()];
    }

    match(type: string): MessageRenderer | undefined {
        return this.matchMany(type)[0];
    }

    clear(): void {
        this.#typeMap.clear();
        this.#untypedMap.clear();
    }

    get(rendererId: string): MessageRenderer | undefined {
        if (this.#untypedMap.has(rendererId)) {
            return this.#untypedMap.get(rendererId);
        }
        for (const renderers of this.#typeMap.values()) {
            const renderer = renderers.get(rendererId);
            if (renderer) {
                return renderer;
            }
        }
    }

    has(rendererId: string): boolean {
        return this.get(rendererId) !== undefined;
    }

    canRender(type: string): boolean {
        return this.#untypedMap.size > 0 || (this.#typeMap.has(type) && this.#typeMap.get(type)!.size > 0);
    }
}
