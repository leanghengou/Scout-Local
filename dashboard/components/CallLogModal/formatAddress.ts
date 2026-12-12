// Short form of a full address: street and city only.
// "1470 Rue Peel local 352, Tour A, 3e étage, Montréal, QC H3A 1T1, Canada" -> "1470 Rue Peel, Montréal"
export function formatAddress(address: string): string {
  const parts = address
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part && !/^canada$/i.test(part));

  if (parts.length === 0) return address;

  // Street: drop unit details such as "local 352", "suite #410" or "bureau 2".
  const street = parts[0]
    .replace(/\s+(local|suite|bureau|unit|apt\.?)\b.*$/i, '')
    .trim();

  // City: the last segment that isn't a postal code or a province code.
  const city = [...parts.slice(1)]
    .reverse()
    .find((part) => !/^[A-Z]{2}\b/.test(part) && !/[A-Z]\d[A-Z]\s?\d[A-Z]\d/i.test(part));

  return city ? `${street}, ${city}` : street;
}
