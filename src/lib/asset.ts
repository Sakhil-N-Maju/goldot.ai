/** Everything under /public goes through here, so the site can also run from a sub-folder. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_ASSETS ?? ""}/${path}`;
export const pic = (name: string, w: 800 | 1600 = 1600) => asset(`img/${name}-${w}.webp`);
