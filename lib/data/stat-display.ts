/** Shortens big counter values the same way everywhere: 1,500,000 → 1.5M, 1,000 → 1K. */
export function getStatDisplay(value: number, rawSuffix = '') {
  const cleanSuffix = rawSuffix || '';
  const alreadyFormatted = /[kmb]/i.test(cleanSuffix);

  if (alreadyFormatted || isNaN(value)) {
    return {
      target: value,
      decimals: value % 1 === 0 ? 0 : 1,
      suffix: cleanSuffix,
    };
  }

  if (value >= 1_000_000) {
    const num = value / 1_000_000;
    return {
      target: num,
      decimals: num % 1 === 0 ? 0 : 1,
      suffix: `M${cleanSuffix}`,
    };
  }

  if (value >= 1_000) {
    const num = value / 1_000;
    return {
      target: num,
      decimals: num % 1 === 0 ? 0 : 1,
      suffix: `K${cleanSuffix}`,
    };
  }

  return {
    target: value,
    decimals: value % 1 === 0 ? 0 : 1,
    suffix: cleanSuffix,
  };
}
