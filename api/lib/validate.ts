import type { FulfillmentMethod, Locale } from "../../shared/types.js";
import {
  chargedShippingCost,
  parseFulfillmentMethod,
} from "../../shared/fulfillment.js";
import { storeConfig } from "../../shared/store.config.js";
import { convertHeifToJpeg, isHeifImage } from "./heifImage.js";
import { getStoreConfig } from "./storeSettings.js";
import { getProductById } from "./products.js";
import type { Product } from "../../shared/product.types.js";
import type { StoreSettingsData } from "../../shared/storeSettings.types.js";
import {
  buildVariantKey,
  hasVariantInventory,
  resolveProductLinePrice,
  variantStock,
} from "../../shared/productVariants.js";

export type CartLineInput = {
  productId: string;
  variants: Record<string, string>;
  quantity: number;
};

export type ValidatedCartLine = {
  productId: string;
  productName: string;
  variants: Record<string, string>;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type CheckoutInput = {
  locale: string;
  buyer: { name: string; phone: string; email: string };
  fulfillment?: FulfillmentMethod | string;
  shipping?: { address?: string; city?: string; postalCode?: string };
  items: CartLineInput[];
  honeypot?: string;
};

export type ProductLookup = (productId: string) => Promise<Product | null>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_QUANTITY = 99;
const MAX_LINES = 20;

export function normalizePhone(raw: string, config: StoreSettingsData): string {
  const digits = raw.replace(/\D/g, "");
  const { defaultCountryCode, localDigits } = config.phone;

  if (digits.length === localDigits) {
    return `${defaultCountryCode}${digits}`;
  }
  return digits;
}

export function isValidPhone(digits: string): boolean {
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

export function isSupportedLocale(locale: string, config: StoreSettingsData): locale is Locale {
  return (config.supportedLocales as readonly string[]).includes(locale);
}

function validateVariants(
  product: Product,
  variants: Record<string, string>,
): Record<string, string> {
  const groups = Object.keys(product.variantOptions);
  const normalized: Record<string, string> = {};

  for (const groupKey of groups) {
    const valueKey = variants[groupKey];
    if (!valueKey) {
      throw new Error("missing_variant");
    }
    const group = product.variantOptions[groupKey];
    const values = group?.values;
    if (!values?.[valueKey]) {
      throw new Error("invalid_variant");
    }
    normalized[groupKey] = valueKey;
  }

  for (const key of Object.keys(variants)) {
    if (!groups.includes(key)) {
      throw new Error("invalid_variant");
    }
  }

  return normalized;
}

export async function validateCheckout(
  input: CheckoutInput,
  lookup: ProductLookup = getProductById,
): Promise<{
  locale: Locale;
  buyer: { name: string; phone: string; email: string };
  fulfillment: FulfillmentMethod;
  shipping: { address: string; city: string; postalCode: string };
  lines: ValidatedCartLine[];
  shippingCost: number;
  total: number;
}> {
  const config = await getStoreConfig();

  if (input.honeypot) {
    throw new Error("honeypot");
  }

  if (!isSupportedLocale(input.locale, config)) {
    throw new Error("invalid_locale");
  }

  const name = input.buyer?.name?.trim();
  const email = input.buyer?.email?.trim();
  const phoneDigits = normalizePhone(input.buyer?.phone ?? "", config);

  if (!name) throw new Error("invalid_name");
  if (!isValidEmail(email ?? "")) throw new Error("invalid_email");
  if (!isValidPhone(phoneDigits)) throw new Error("invalid_phone");

  const fulfillment = parseFulfillmentMethod(input.fulfillment);
  const address = input.shipping?.address?.trim() ?? "";
  const city = input.shipping?.city?.trim() ?? "";
  const postalCode = input.shipping?.postalCode?.trim() ?? "";

  if (fulfillment === "delivery") {
    if (!address) throw new Error("invalid_shipping_address");
    if (!city) throw new Error("invalid_shipping_city");
    if (!postalCode) throw new Error("invalid_shipping_postal_code");
  }

  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error("empty_cart");
  }
  if (input.items.length > MAX_LINES) {
    throw new Error("cart_too_large");
  }

  const lines: ValidatedCartLine[] = [];
  const qtyByVariant = new Map<string, number>();
  let total = 0;

  for (const item of input.items) {
    const product = await lookup(item.productId);
    if (!product || product.active === false) throw new Error("invalid_product");

    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QUANTITY) {
      throw new Error("invalid_quantity");
    }

    const variants = validateVariants(product, item.variants ?? {});
    const variantKey = hasVariantInventory(product)
      ? `${product.id}:${buildVariantKey(variants)}`
      : product.id;
    const stock = variantStock(product, variants);
    const requested = (qtyByVariant.get(variantKey) ?? 0) + qty;
    if (requested > stock) {
      throw new Error("insufficient_stock");
    }
    qtyByVariant.set(variantKey, requested);

    const unitPrice = resolveProductLinePrice(product, variants);
    const lineTotal = unitPrice * qty;
    total += lineTotal;

    lines.push({
      productId: product.id,
      productName: product.name,
      variants,
      quantity: qty,
      unitPrice,
      lineTotal,
    });
  }

  const shippingCost = chargedShippingCost(fulfillment, config.shippingCost, lines.length > 0);
  const amountDue = Math.round((total + shippingCost) * 100) / 100;

  return {
    locale: input.locale,
    buyer: { name, phone: phoneDigits, email: email! },
    fulfillment,
    shipping:
      fulfillment === "pickup"
        ? { address: "", city: "", postalCode: "" }
        : { address, city, postalCode },
    lines,
    shippingCost,
    total: amountDue,
  };
}

export function isValidOrderStatus(status: string): boolean {
  return (storeConfig.orderStatuses as readonly string[]).includes(status);
}

// Keep under Vercel's ~4.5MB request limit (base64 adds ~33% overhead in JSON).
export const PROOF_MAX_BYTES = 3 * 1024 * 1024;

const PNG = [0x89, 0x50, 0x4e, 0x47];
const JPEG = [0xff, 0xd8, 0xff];

export type PreparedUploadImage = {
  buffer: Buffer;
  contentType: "image/png" | "image/jpeg";
};

function hasMagic(buffer: Buffer, magic: number[]): boolean {
  return magic.every((byte, index) => buffer[index] === byte);
}

export async function validateProofImage(
  buffer: Buffer,
  mimeType?: string,
): Promise<PreparedUploadImage> {
  if (buffer.length > PROOF_MAX_BYTES) {
    throw new Error("file_too_large");
  }

  if (hasMagic(buffer, PNG)) return { buffer, contentType: "image/png" };
  if (hasMagic(buffer, JPEG)) return { buffer, contentType: "image/jpeg" };

  // iPhone photos are HEIC. Safari used to transcode them to JPEG in the file
  // picker; it now often uploads the original container, sometimes as image/jpeg.
  if (isHeifImage(buffer)) {
    try {
      const jpeg = await convertHeifToJpeg(buffer);
      if (!hasMagic(jpeg, JPEG)) throw new Error("invalid_image_type");
      return { buffer: jpeg, contentType: "image/jpeg" };
    } catch (err) {
      if (err instanceof Error && err.message === "invalid_image_type") throw err;
      throw new Error("invalid_image_type", { cause: err });
    }
  }

  if (mimeType === "image/png" || mimeType === "image/jpeg") {
    throw new Error("invalid_image_magic");
  }
  throw new Error("invalid_image_type");
}
