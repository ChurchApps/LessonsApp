import type { PlaylistResponseInterface, PresenterSlideInterface } from "./interfaces";

// Every file in play order, each remembering the section it belongs to.
export function presenterSlides(playlist?: PlaylistResponseInterface | null): PresenterSlideInterface[] {
  return (playlist?.messages || []).flatMap(message => (message.files || []).map(file => ({ ...file, section: message.name })));
}

// Presentation clickers send PageUp and PageDown.
const STEPS: Record<string, number> = { ArrowLeft: -1, PageUp: -1, ArrowRight: 1, PageDown: 1, " ": 1 };

export const keyStep = (key: string): number => STEPS[key] ?? 0;

export const moveSlide = (index: number, step: number, count: number) => Math.max(0, Math.min(count - 1, index + step));
