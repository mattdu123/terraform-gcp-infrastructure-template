export const formatFileSize = (size: number): string => {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'decimal',
    maximumFractionDigits: 2,
  });

  if (size < 1024) {
    return `${formatter.format(size)} B`;
  } else if (size < 1024 * 1024) {
    return `${formatter.format(size / 1024)} KB`;
  } else if (size < 1024 * 1024 * 1024) {
    return `${formatter.format(size / (1024 * 1024))} MB`;
  } else {
    return `${formatter.format(size / (1024 * 1024 * 1024))} GB`;
  }
};
