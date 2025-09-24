import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

declare module "jspdf" {
    interface jsPDF {
        autoTable: (options: any) => jsPDF;
        previousAutoTable: {
            finalY?: number;
        };
    }
}
