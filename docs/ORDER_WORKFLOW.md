# Order Workflow (frontend only)

There is no backend, database or payment gateway. Orders are **requested** through WhatsApp and confirmed manually by the seller.

```
Browse ─► choose size + qty ─┬─► Add to Bag ─► Bag drawer ─┬─► Cash on Delivery form ─► Confirm COD Order ─► WhatsApp opens with full order ─► customer presses Send ─► seller confirms
                              │                             └─► Order on WhatsApp (bag summary message)
                              ├─► Cash on Delivery (buy now, single product) ─► same COD form
                              └─► Order on WhatsApp (single product message)
```

## Shopping bag

- Zustand store persisted to `localStorage` key `veyrane:bag` (malformed data is discarded on load).
- Lines store only ids + quantity; **prices are always recalculated from local config** (`resolveBag`), so stale or tampered storage cannot change a price.
- Quantity 1–10; changing a size merges into an existing line of that size; clear requires confirmation.
- Delivery is an estimate by region; `null` charges display "To be confirmed" and are excluded from the total.

## Cash on Delivery form

Fields: full name, phone (Bangladesh mobile `01[3-9]XXXXXXXX`, optional `+88`), delivery address (must be reasonably complete), district/city, delivery area, optional notes (≤500 chars). Errors are announced inline, `aria-invalid` is set and focus moves to the first invalid field.

On **Confirm COD Order**:

1. A structured message is generated (`codOrderMessage`) from the actual bag lines and form.
2. `https://wa.me/<number>?text=<encodeURIComponent(message)>` is opened.
3. The dialog shows exactly: _"Your Cash on Delivery order details are ready. Please send the WhatsApp message to complete your order request."_
4. The full message is shown with **Open WhatsApp** and **Copy order details** fallbacks.
5. The bag is **not** cleared automatically; the customer can choose "I have sent the message — clear my bag".

No "order placed" message, order number, tracking or fake confirmation is ever shown.

## Message formats

Single product (`singleProductMessage`) and full order (`codOrderMessage`) follow the templates in the brief; the bag drawer's WhatsApp button sends a bag summary without customer details (`bagEnquiryMessage`). Prices in messages use `BDT 3,450` (plain text, renders in every WhatsApp client).

## Analytics events

`view_item`, `switch_product`, `add_to_bag`, `open_bag`, `open_cod_form`, `cod_order_request` (mapped to Meta `Lead`), `whatsapp_order_click` (Meta `Contact`). A purchase event is never sent. Vendors load only when an ID is configured **and** the visitor accepts the consent banner. All events are also recorded in `window.__veyraneEvents` for QA.
