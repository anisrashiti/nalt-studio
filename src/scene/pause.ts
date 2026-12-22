/** Lets the browser handle input and paint before the next piece of start-up work. */
export const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
