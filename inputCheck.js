function normalizeText(text) {
  return String(text)
    .toLowerCase()
    .replace(/&/g, "et") //
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // range de valeurs représentant les accents
    .replace(/[^\p{L}\p{N}]/gu, ""); // les charactères spéciaux (tout sauf A-Z 1-9 normalement)
}

function levenshteinDistance(a, b) {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let previousRow = Array.from({ length: b.length + 1 }, (_, i) => i);

  for (let i = 1; i <= a.length; i++) {
    const currentRow = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      currentRow[j] = Math.min(
        previousRow[j] + 1,
        currentRow[j - 1] + 1,
        previousRow[j - 1] + cost
      );
    }
    previousRow = currentRow;
  }

  return previousRow[b.length];
}

function isMatch(actual, expected, maxMistakes = 2) {
  const cleanActual = normalizeText(actual);
  const cleanExpected = normalizeText(expected);

  if (cleanActual.length === 0 || cleanExpected.length === 0) {
    return false;
  }

  return levenshteinDistance(cleanActual, cleanExpected) <= maxMistakes;
}