export const clampIndex = (length: number, index: number) => {
  if (length === 0) return 0;
  if (index < 0) return 0;
  if (index >= length) return length - 1;
  return index;
};

export const px = (value: number) => `${value}px`;

