// The customer's delivery details for a cart order: checked before the order
// is sent on WhatsApp, and kept in this browser so a returning customer does
// not type them again.

export type DeliveryDetails = { name: string; phone: string; address: string; pincode: string };
export type DeliveryField = keyof DeliveryDetails;
export type DeliveryErrors = Partial<Record<DeliveryField, "required" | "invalid">>;

export const EMPTY_DELIVERY: DeliveryDetails = { name: "", phone: "", address: "", pincode: "" };
const KEY = "mfh-delivery";

/** The phone's digits without +91 / a leading 0: an Indian mobile has 10 digits starting 6–9. */
function phoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

/** "+91 98765 43210" for the message (or the number as typed, if it is not a 10-digit mobile). */
export function formatPhone(phone: string): string {
  const d = phoneDigits(phone);
  return /^[6-9]\d{9}$/.test(d) ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : phone.trim();
}

/** Every field is required; the phone must be an Indian mobile and the pincode 6 digits. */
export function checkDelivery(d: DeliveryDetails): DeliveryErrors {
  const errors: DeliveryErrors = {};
  if (!d.name.trim()) errors.name = "required";
  if (!d.phone.trim()) errors.phone = "required";
  else if (!/^[6-9]\d{9}$/.test(phoneDigits(d.phone))) errors.phone = "invalid";
  if (!d.address.trim()) errors.address = "required";
  else if (d.address.trim().length < 10) errors.address = "invalid";
  if (!d.pincode.trim()) errors.pincode = "required";
  else if (!/^[1-9]\d{5}$/.test(d.pincode.trim())) errors.pincode = "invalid";
  return errors;
}

export function loadDelivery(): DeliveryDetails {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      name: typeof saved.name === "string" ? saved.name : "",
      phone: typeof saved.phone === "string" ? saved.phone : "",
      address: typeof saved.address === "string" ? saved.address : "",
      pincode: typeof saved.pincode === "string" ? saved.pincode : "",
    };
  } catch {
    return EMPTY_DELIVERY;
  }
}

export function saveDelivery(d: DeliveryDetails) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    // storage blocked: the order is still sent
  }
}
