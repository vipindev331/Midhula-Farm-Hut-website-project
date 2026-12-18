import type { CartItem } from "./cart";
import type { DeliveryDetails } from "./delivery";
import { formatPhone } from "./delivery";

const rupees = (n: number) => `₹${new Intl.NumberFormat("en-IN").format(n)}`;
const stockText = { in_stock: "In stock", low_stock: "Few left", out_of_stock: "Out of stock" } as const;

/**
 * The cart as a WhatsApp message: one numbered block per item (name,
 * quantity and price, stock, link), then the totals, then where to deliver.
 * *text* is bold in WhatsApp. Always in English so the farm reads every order
 * the same way (the customer's details stay as they typed them).
 */
export function cartMessage(siteName: string, items: CartItem[], siteUrl: string, delivery?: DeliveryDetails): string {
  const lines = [`Hi ${siteName}, I'd like to order these items:`, ""];

  items.forEach((item, i) => {
    lines.push(`*${i + 1}. ${item.name.en}*`);
    if (item.price) {
      const unit = item.price.unit ? ` ${item.price.unit}` : "";
      lines.push(`Qty: ${item.qty} × ${rupees(item.price.amount)}${unit} = *${rupees(item.price.amount * item.qty)}*`);
    } else {
      lines.push(`Qty: ${item.qty} · Price: please confirm`);
    }
    lines.push(`Status: ${stockText[item.stock]}`);
    if (siteUrl) lines.push(`${siteUrl}/products/${item.slug}`);
    lines.push("");
  });

  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((sum, i) => sum + (i.price ? i.price.amount * i.qty : 0), 0);
  const unpriced = items.filter((i) => !i.price).length;

  lines.push("------------------------------");
  lines.push(`*Items:* ${count}`);
  lines.push(
    `*Total:* ${rupees(total)}${unpriced ? ` + ${unpriced} item${unpriced > 1 ? "s" : ""} with price to confirm` : ""}`,
  );
  lines.push("------------------------------", "");
  if (delivery) {
    lines.push("*Delivery details*");
    lines.push(`Name: ${delivery.name.trim()}`);
    lines.push(`Phone: ${formatPhone(delivery.phone)}`);
    lines.push(`Address: ${delivery.address.trim().replace(/\s*\n\s*/g, ", ")}`);
    lines.push(`Pincode: ${delivery.pincode.trim()}`);
    lines.push("");
  }
  lines.push("Please confirm availability and the delivery charges. Thank you!");
  return lines.join("\n");
}
