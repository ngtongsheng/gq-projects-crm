import { formatQuantity } from "@/lib/format/quantity";
import { EnquiryUnitLabel, type EnquiryView } from "./enquiry-view";

/**
 * The price request purchasing sends a supplier on WhatsApp. It carries only what the supplier
 * needs: never the salesperson, quotation number, client or our notes.
 */
export function enquirySupplierMessage(
  enquiry: Pick<EnquiryView, "product" | "sizes" | "qty" | "unit" | "currency">,
): string {
  const { product, sizes, qty, unit, currency } = enquiry;
  return [
    "Hi, GQ Projects here. May we have your FOB price for:",
    `Product: ${product}`,
    qty === null
      ? null
      : `Quantity: ${formatQuantity(qty)} ${EnquiryUnitLabel[unit]}`,
    sizes ? `Sizes:\n${sizes}` : null,
    `Please quote in ${currency} per ${EnquiryUnitLabel[unit]}. Thank you.`,
  ]
    .filter((line) => line !== null)
    .join("\n");
}
