import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "mg-2xs",
        "mg-xs",
        "mg-xs-plus",
        "mg-sm",
        "mg-sm-plus",
        "mg-base",
        "mg-md",
        "mg-lg",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
