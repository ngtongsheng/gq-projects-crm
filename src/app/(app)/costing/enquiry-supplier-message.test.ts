import { describe, expect, it } from "vitest";
import { enquirySupplierMessage } from "./enquiry-supplier-message";

const enquiry = {
  product: "Carpet tile 50x50",
  sizes: "",
  qty: 500,
  unit: "m2" as const,
  currency: "USD" as const,
};

describe("enquirySupplierMessage", () => {
  it("asks for the FOB price in the enquiry's currency and unit", () => {
    expect(enquirySupplierMessage(enquiry)).toBe(
      "Hi, GQ Projects here. May we have your FOB price for:\nProduct: Carpet tile 50x50\nQuantity: 500 m²\nPlease quote in USD per m². Thank you.",
    );
  });

  it("adds the size list and leaves out a blank quantity", () => {
    const text = enquirySupplierMessage({
      ...enquiry,
      qty: null,
      sizes: "1.83x1.5 x 799",
    });
    expect(text).toContain("Sizes:\n1.83x1.5 x 799");
    expect(text).not.toContain("Quantity");
  });
});
