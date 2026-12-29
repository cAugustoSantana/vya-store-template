import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { CartDrawer } from "./CartDrawer";
import { CartProvider, useCart } from "@/context/CartContext";
import { ProductsProvider } from "@/context/ProductsContext";
import { StoreSettingsProvider } from "@/context/StoreSettingsContext";
import { mockProducts, mockProductsFetch, mockPublicStoreSettings } from "@/test/mockProducts";
import "@/i18n";

beforeAll(() => {
  mockProductsFetch();
});

afterEach(() => {
  cleanup();
});

function CartHarness() {
  const { addLine } = useCart();
  return (
    <>
      <button
        type="button"
        onClick={() =>
          addLine({
            productId: "prod-1",
            variants: { size: "l", color: "black" },
            quantity: 1,
          })
        }
      >
        Add test item
      </button>
      <CartDrawer />
    </>
  );
}

describe("CartDrawer", () => {
  it("opens with subtotal, tax, and checkout link", async () => {
    render(
      <MemoryRouter>
        <ProductsProvider>
          <CartProvider>
            <CartHarness />
          </CartProvider>
        </ProductsProvider>
      </MemoryRouter>,
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Add test item/i }));

    expect(screen.getByRole("dialog", { name: /Your order|Tu pedido/i })).toBeInTheDocument();
    expect(screen.getByText(/Subtotal/i)).toBeInTheDocument();
    expect(screen.getByText(/Tax|Impuesto/i)).toBeInTheDocument();
    expect(screen.getByText(/TBC|Por confirmar/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Proceed to checkout|Ir al checkout/i }),
    ).toBeInTheDocument();
  });

  it("shows shipping as TBC and does not add the delivery fee to the cart total", async () => {
    const settings = mockPublicStoreSettings();
    settings.settings.shippingCost = 250;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo) => {
        const url = String(input);
        if (url.includes("/api/products")) {
          return new Response(JSON.stringify({ products: mockProducts }), { status: 200 });
        }
        if (url.includes("/api/settings")) {
          return new Response(JSON.stringify(settings), { status: 200 });
        }
        throw new Error(`Unmocked fetch: ${url}`);
      }),
    );

    render(
      <MemoryRouter>
        <StoreSettingsProvider>
          <ProductsProvider>
            <CartProvider>
              <CartHarness />
            </CartProvider>
          </ProductsProvider>
        </StoreSettingsProvider>
      </MemoryRouter>,
    );

    const user = userEvent.setup();
    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: /Add test item/i })).toHaveLength(1);
    });
    await user.click(screen.getByRole("button", { name: /Add test item/i }));

    expect(await screen.findByText(/TBC|Por confirmar/i)).toBeInTheDocument();
    expect(screen.queryByText(/250/)).not.toBeInTheDocument();
    expect(screen.getByText(/Shipping and discounts calculated at next step|Envío y descuentos se calculan en el siguiente paso/i)).toBeInTheDocument();
  });
});
