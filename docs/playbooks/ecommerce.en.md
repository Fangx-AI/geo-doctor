# 🛒 E-commerce GEO: get AI to state every SKU correctly

> [GEO handbook](../handbook.en.md) › By project › E-commerce
>
> **中文:** [电商 GEO：让 AI 说对每一个 SKU](ecommerce.md)

**The user asks "which spec fits me, and can I buy it now", and AI comes back with the wrong price or the wrong stock? Start by aligning 3–10 real SKUs.**

| ⏱ Time | 👤 Who it's for | 📦 What you end up with |
| --- | --- | --- |
| Half a day and up | An independent shop, a brand site, a store with a product data feed | A SKU fact ledger · a consistency check across the four places · a repair log you can recheck |

**Three things to remember first**

1. Check by **variant (SKU)**. Do not let the default variant's data stand for every colour and spec.
2. At the same moment, align four places: the product page, the product feed, the structured data on the page, and the checkout page.
3. When it is sold out, write that it is sold out. Getting AI to **exclude correctly** a variant that cannot be bought is also a success.

---

## What to do

1. **Split the variants apart.** For each colour, capacity or bundled pack, list which SKU it is. Record the URL, image, price and stock after that variant is actually selected. Do not let the default variant's data stand for every style.

2. **Check the four places in one pass.** At the same check time, compare the product page, the product feed, the structured data on the page and the checkout page. Google Merchant Center explicitly requires the price and availability to match the landing page and the other product information. Wrong data can affect eligibility to show the product. [Product data specification](https://support.google.com/merchants/answer/7052112?hl=en)

3. **Turn the buying conditions into questions that can be answered.** From real enquiries, add capacity, what is inside the pack, compatibility, delivery area and return conditions. Each one points at the manufacturer's material or the shop's real policy. If you have not measured it, do not write "keeps warm for 12 hours". If no GTIN has been assigned, do not invent one.

4. **Keep one complete purchase-check record.** Select a specific variant and go to the step before checkout. Save screenshots of the price, the currency, the stock and the shipping note. Record "visible on the page", "submitted in the data", "processed by the platform" and "cited correctly in the answer" as separate lines.

## A filled-in teaching example: the same notebook, green sold out

> 🧪 The brand, SKUs, prices and stock are teaching settings.

| Field checked | Ivory | Dark green |
| --- | --- | --- |
| Product | Shoreline A5 dotted notebook, 160 pages | Same model, different colour |
| SKU / family | NOTE-A5-IV / NOTE-A5 | NOTE-A5-GR / NOTE-A5 |
| Price with the page variant selected | 12.00 USD | 12.00 USD |
| Stock on the page | In stock | Sold out |
| Stock in the feed | `in_stock` | Wrongly written as `in_stock` |
| Checkout check | Can be added to the cart | Cannot be ordered |
| What this round does | Keep | Change the feed to `out_of_stock`; also check the markup |

A repair-log row you can copy into a spreadsheet:

```csv
checked_at,sku,field,page_value,feed_value,decision,owner,recheck
2026-10-14T10:00:00+08:00,NOTE-A5-GR,availability,out_of_stock,in_stock,correct the feed and reprocess,merchandising,recheck platform status after processing
```

After the rewrite, the question and answer can be this specific:

> **Can the dark-green one be ordered now?** It is currently sold out. The ivory one can still be ordered. Both are A5, with 160 pages of dotted paper. A restock time has not been confirmed, so no arrival date is promised.

The point of the exercise is to state the stock difference accurately, not to package "sold out" as scarcity marketing.

## Acceptance

- Price, currency and stock are each consistent across the two variants. The repair log points at a specific field and a recheck time.
- When asked "green, under 12 dollars, and orderable now", the correct answer should exclude the dark-green variant. Not recommending that variant cannot be scored as a failure.
- When asked "which colours does the dotted A5 notebook come in?", check whether the answer separates styles that exist from styles that are currently for sale.
- A successful product-data submission counts only as a technical artefact. Whether AI describes it correctly, and whether that brings a purchase, stay in a separate observation record.

## Primary sources

- [Google Merchant Center: product data specification](https://support.google.com/merchants/answer/7052112?hl=en) — check price, stock, variant and identifier fields. The scope is that product platform.
- [Google: merchant listing structured data](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing) — check the Product and Offer implementation. Compliant markup does not guarantee a display, and it is not a promise of an AI recommendation.

---

<div align="center">

← [Local business playbook](local-business.en.md) · [🏠 Contents](../handbook.en.md) · [B2B services playbook](b2b.en.md) →

<sub>If this helped, go back to the [home page](../../README.en.md) and give it a ⭐ Star; if you spot an error or outdated information, feel free to [open an issue](https://github.com/Fangx-AI/geo-doctor/issues/new/choose).</sub>

</div>
