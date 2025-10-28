import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getChartColors() {
  const root = getComputedStyle(document.documentElement);
  const colors = [];
  for (let i = 1; i <= 10; i++) {
    colors.push(`hsl(${root.getPropertyValue(`--chart-${i}`)})`);
  }
  return colors;
}


export function formatMoney(value: string | number): string {
  // pastikan input jadi string dan hapus karakter non-digit
  const numericString = value.toString().replace(/\D/g, "");
  // tambahkan titik setiap 3 digit dari belakang
  return numericString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}