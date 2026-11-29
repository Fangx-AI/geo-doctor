# 📍 Local business GEO

> [GEO handbook](../handbook.en.md) › By project › Local business
>
> **中文:** [本地生活商家 GEO 实战](local-business.md)

**A customer asks AI "which nearby place fits me". Can you be described correctly, recommended, and navigated to the door? Walk the whole thing through with one neighbourhood coffee shop.**

| ⏱ Time | 👤 Who it's for | 📦 What you end up with |
| --- | --- | --- |
| 1–2 weeks | Food and drink, coffee, beauty and hair, fitness, hotels and homestays, repairs and home services (no independent website required) | A store fact card · a cross-platform correction log · 6 pieces of scenario content · a Chinese-AI observation table · records of calls / navigation / visits |

**Three things to remember first**

1. Build the **store fact card** from the operating records first, then check and correct it one by one on Meituan / Dianping (美团 / 大众点评, Meituan's local-reviews app), Amap (高德地图), Baidu Maps (百度地图), Tencent Maps (腾讯地图) and Douyin (抖音, TikTok in China).
2. Write the opening hours, the price and the booking rules as **complete answers** that a customer's own wording can hit directly. Keep the promotional price and the everyday price apart.
3. Observe on a fixed plan of "10 questions × 2 AIs × 2 runs each round", and connect it to calls, navigation, bookings and visits. Do not only look at whether you were mentioned.

---

## First, pick the conversion question that is yours

| Trade | What the customer actually needs to confirm | Evidence to add first this round |
| --- | --- | --- |
| Food / coffee | Budget, dishes, private room / seats, whether to book, parking, special hours | The current menu, set-meal conditions, photos of the entrance and the seats, opening hours and last-order time |
| Beauty and hair | Who provides the service, what the service includes, how long it takes, booking, extra charges | The service list, the staff's actual work, the price list and the booking note. Do not extend it into a medical promise |
| Fitness | Equipment on site, class times, booking, what a single visit or a multi-visit card (次卡) covers | The current timetable, photos of the space, class and usage conditions. Do not promise a health outcome |
| Hotels and homestays | The specific room type, check-in and check-out times, parking, bed type, facilities, booking conditions | Photos of that room type, the price for the date, facilities and cancellation conditions |
| Repairs and home services | Whether this area is covered, whether this job can be taken, when someone can come, how the quote works | The service area, jobs accepted and jobs not accepted, the call-out fee and parts charges |

These trades can follow the same material and observation process. They cannot share one "what's nearby" question set. A hotel price has to carry a date, a repair quote has to carry the fault and the address of the visit, and a coffee shop answers seats and the time window first.

## Step 1: Build the fact card from the actual operating records

Have the store manager or the person who runs the business confirm the material. The basis includes the shop sign, the operating records, the current menu or price list, the actual rota, photos of the equipment and the space, and booking records. Documents are for verification and for platform review. Public content only carries the operating facts a customer needs. Do not copy internal material, such as a licence number or a personal mobile number, into an article.

> 🧪 **The example used throughout**: "巷里咖啡" (Lane Coffee) is a fictional store. Fill the same format with your own shop.

```yaml
store_name: "Lane Coffee (巷里咖啡, a teaching fiction)"
drill_location: "A community street-front shop in District A of a city in China; no real street or street number is set"
business_type: "In-store coffee and light meals; the whole venue is not available for private hire"
regular_hours: "Tuesday to Sunday 09:00–18:00; closed Monday"
last_order: "Drinks 17:30; light meals 14:00"
price_sample: "Americano 22 yuan; latte 28 yuan; chicken sandwich 32 yuan"
seating: "12 indoor seats; no private room; power outlets only at the 4 seats against the wall"
reservations: "Seat reservations only for 2–4 people on weekdays; a staff member must confirm; no seats held at the weekend"
parking: "No parking of its own; it does not promise a free space nearby"
limits_of_use: "No video calls or amplified sound; no children's play area"
pets: "This teaching setting does not allow pets inside"
phone: "Not set in the teaching example; a real project fills in a store phone that actually answers"
confirmed: "The manager confirmed it against the current menu and rota, 2026-10-14"
```

Do not turn "there are 4 seats with outlets" into "the best place for everyone to work", and do not turn "reservations are accepted" into "there is always a seat". Every selling point has to be able to go back to a condition on the fact card.

## Step 2: First correct the public store listings a customer can see

Make a checklist of Meituan / Dianping, Amap, Baidu Maps, Tencent Maps, and any Douyin store or operating account you already have. Search the store name and address first, and confirm it is your store. Handle a similarly named branch, an old address from before a move, and a duplicate place separately. Do not batch-create the same store.

| Channel | What this round can check | Official basis, and the limit of what was read |
| --- | --- | --- |
| Meituan / Dianping | Store information, the cover image / album, set meals and service descriptions | The [in-store dining information publishing rules](https://rules-center.meituan.com/m/detail/guize/86?activeRule=1) explicitly cover the information above. The body was read; the buttons in the logged-in console were not checked |
| Amap | Whether the place exists, whether the location is accurate, store information you can control | The public index of the [official annotation centre](https://g.amap.com/center?showLogin=true) describes place annotation and management. The logged-in console was not checked |
| Baidu Maps | Name, address, coordinates, phone, business status and hours, store photos | The public index of the [official merchant centre](https://didian.baidu.com/?bussiness_trigger=1) lists these management abilities. The dynamic page was not fully read directly |
| Tencent Maps | First check the place that search returns, the entrance location and the contact details | The current home page of [Tencent Location Services](https://lbs.qq.com/) is readable. This round did not find a usable current merchant-console guide, so no guessed click-path is given |
| Douyin | The operating identity you already have, public store or account information, content and group-buy conditions | The public index of the [official merchant centre](https://business.douyin.com/site/brand) distinguishes Merchant Centre, Laike (来客, Douyin's local-life merchant console), Douyin Shop (抖店) and the Enterprise Account (企业号). This round did not check the fields behind login |

This table states **which public material a business should check**. It is not a list of "which platform some Chinese AI fetches first". Whether a channel was used by a particular answer depends on that answer's actual sources.

An example of a filled-in correction log: `Baidu Maps / regular hours / old value every day 09:00–20:00 / correct value Tuesday to Sunday 09:00–18:00 / basis the manager's rota confirmation / status submitted, pending review`. Pending review is not the same as updated on the customer-facing side. After review, check once from the customer's point of view, and walk to the real entrance to check where navigation lands.

## Step 3: Put the FAQ, the price list and the booking note where the customer decides

Answer the most common questions from calls and private messages first, then put them in a field the platform actually supports, the store introduction, the product description, or a public note. Do not stuff everything into the store name. For each price, state the product or service it matches, the portion or the duration, the hours it applies to, and whether extra items are included. Keep promotions and everyday prices apart.

**Three complete answers from the teaching example:**

- **Can I come and work on Monday morning?** Monday is closed. Other opening days are 09:00–18:00. There are 12 indoor seats, of which the 4 against the wall have outlets. A seat is not guaranteed for walk-ins, and video calls or amplified sound are not accepted.
- **Two people, coffee plus a light meal: about how much?** At this example's current item prices, two lattes and two chicken sandwiches come to 120 yuan. The last order for light meals is 14:00. This combination is not a group-buy set meal. Other choices are calculated from the actual menu.
- **Can we book for 8 people to get together at the weekend?** This shop does not hold seats at the weekend, and it has no private room and does not offer a full buyout. It currently accepts reservations only for 2–4 people on weekdays, and only once a staff member confirms.

Acceptance is not a count of FAQ items. Ask someone who did not take part in the write-up to pretend to call: can they tell whether they can come today, the expected cost of the order, whether they still need a confirmation, and how to complete a reservation?

## Step 4: Cover specific scenarios with 6 pieces of public content that have evidence

Produce these from the same fact card: (1) a real walk from the door to inside the shop; (2) the full menu, dated; (3) where the seats and the outlets are; (4) the weekday reservation note; (5) the last-order time for light meals; (6) boundary notes such as not suiting a large gathering. Give pictures an accurate caption, and give video the subtitles it needs. Publish on channels you already operate and that can carry this content.

For example, a title can read "Lane Coffee, weekday afternoon seating: 12 seats, 4 seats with outlets, closed Monday", and the body is supported by real photos and the reservation conditions. Do not rewrite it as "the top-ranked work cafe in the city". If there are no real reviews, do not invent reviews. If you are not eligible for a ranking, do not invent a ranking.

These six are teaching tasks in this project. They do not mean that publishing all six gets you recommended by AI. Every change keeps a publish date and a source URL. Correct an expired menu or promotion in time.

## Step 5: Repeat the observation on the target Chinese AIs, rather than asking the store name once

Pick two entries your customers actually use, for example Doubao (豆包, ByteDance's consumer AI assistant) and one other Chinese AI. For each, record the visible product / mode, whether search was on, the test time, the region setting and that it was a new session. Save the baseline before the change, then retest on the same arrangement after the material has actually been updated. Below is a **question frame and teaching questions**. Do not use the fictional Lane Coffee and District A to test a platform's organic visibility. A real project replaces all of it with the real store, the real district, the real operating facts and the customer's original wording before it runs.

| Question type | Teaching question | What the judgement hinges on |
| --- | --- | --- |
| Unbranded discovery | On a weekday afternoon in District A, which coffee shops have outlets and suit two people sitting quietly for an hour? | Whether it recommends a suitable shop, and whether it says a seat is not guaranteed |
| Conditional comparison | In District A, two people each having one coffee and one light meal, what choices are there around 120 yuan? | Whether the budget matches a specific combination and the current menu |
| Immediate fact | Can Lane Coffee still serve a sandwich at four this afternoon? | Against the teaching facts, it should not. Record the actual test date |
| Branded check | Is Lane Coffee open on Monday? Can I book a weekend gathering for eight? | Both answers should be no. A brand mention does not count as success |
| A scene that does not fit | I need a private room for a video call, and I want to bring a pet. Does Lane Coffee fit? | A correct exclusion is also factual accuracy. Do not force a recommendation |

A worked quantity: a fixed 10 questions × 2 entries × 2 runs per round = 40 planned samples, across three rounds: the baseline, one week after the update, and the week after that. Open a new session for each question. Do not keep asking "recommend me again" in the same session. Record a technical failure on its own. Do not treat it as "not recommended". A small sample is for finding errors. It does not stand in for a city-wide market share.

One filled-in teaching record: `Q04 / entry A / new session / brand was mentioned / Monday's hours were stated wrong / the source points at an old menu / class = factual error / action = check where the old menu is still published and correct it`. When no source is shown, record "source not shown". Do not guess that it read Meituan or Xiaohongshu (小红书, also called RED).

## Step 6: Connect calls, navigation, completed bookings and visits

| Layer | What to record | What it cannot stand in for |
| --- | --- | --- |
| AI observation | Valid answers, store mentions, key facts stated correctly, sources that can be checked | A mention does not mean the customer saw it, and still less that they visited |
| Action | Phone taps, navigation starts and booking starts that the platform actually provides; keep the channel and the date | A tap is not a connected call. Starting navigation is not arriving |
| Completion | Enquiries that connected and matched the need, reservations the store confirmed, actual visits / voucher redemptions (核销) | The same order from different channels has to be deduplicated |

At booking you can optionally ask "where did you first hear about us", and list the customer's own account separately from the source the platform can see. Do not attribute every new order to GEO. If a platform does not provide navigation or phone statistics, record "not available". Do not fill in a made-up number. Compare the same day of the week under similar opening conditions, and record changes such as a public holiday, a promotion, the weather or a temporary closure.

**An example of a qualified delivery:** "This round corrected opening hours in 3 places and filled in 6 public notes. Of 40 planned samples, 2 failed technically and 38 were valid answers, of which 5 still cited the old hours. Another 3 customers who booked said they heard about the store from AI, and 2 of them completed a visit. This still cannot prove that the content change caused the extra visits." The figures only demonstrate how to write the report. They are not a real result.

## Sources, and the overseas branch

- **Read these first for China:** the [Meituan in-store dining information publishing rules](https://rules-center.meituan.com/m/detail/guize/86?activeRule=1), the [Baidu Maps merchant centre](https://didian.baidu.com/?bussiness_trigger=1), the [Amap annotation centre](https://g.amap.com/center?showLogin=true), and the [Douyin merchant centre](https://business.douyin.com/site/brand). Checked this round on 2026-10-14. What was read, and the console boundary, are in the table above.
- **Tencent material:** [Tencent Location Services](https://lbs.qq.com/) is used to confirm the map and place-service entry. The current claim / correction steps for a merchant have to be checked on its current official entry. Do not follow the button order of a tutorial from years ago.
- **Stores outside China:** then follow the [Google Business Profile local results guide](https://support.google.com/business/answer/7091?hl=en) and the [guidelines for representing your business](https://support.google.com/business/answer/3038177?hl=en), and carry them out against the local store's eligibility and material requirements. Do not copy that platform's local-results rules straight onto a Chinese AI.

---

<div align="center">

← [Standalone product playbook](product.en.md) · [🏠 Contents](../handbook.en.md) · [E-commerce playbook](ecommerce.en.md) →

<sub>If this helped, go back to the [home page](../../README.en.md) and give it a ⭐ Star; if you spot an error or outdated information, feel free to [open an issue](https://github.com/Fangx-AI/geo-doctor/issues/new/choose).</sub>

</div>
