/**
 * Normalises an Indian mobile number to E.164 (+91XXXXXXXXXX). Accepts spaces, dashes, a leading
 * 0, or a 91 / +91 prefix. Returns null when the input is not a valid 10-digit mobile number.
 */
export function normalizeIndianMobile(input: string): string | null {
  let d = input.replace(/[\s\-()]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (!/^[6-9]\d{9}$/.test(d)) return null;
  return `+91${d}`;
}
