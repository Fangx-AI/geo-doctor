# 💬 WeChat Mini Program GEO

> [GEO handbook](../handbook.en.md) › By project › Mini program
>
> **中文:** [微信小程序 GEO 实战](mini-program.md)

**The service all lives in a WeChat Mini Program (微信小程序, an app that runs inside WeChat). AI does not know what you sell, and users cannot find the way in? Open "can be read" and "can be entered" as two separate paths.**

| ⏱ Time | 👤 Who it's for | 📦 What you end up with |
| --- | --- | --- |
| 7 days | A booking / retail / tool / education WeChat Mini Program | A public service description · a content-to-mini-program path map · entry-test records in four environments |

**Three things to remember first**

1. An outside AI generally cannot read pages inside the mini program. You need a service description that is **publicly readable**. A single page on your site, or a WeChat Official Account article (微信公众号) that has body text, will do.
2. Every fact on the public page maps to a specific mini-program path (the store page, the booking page). Do not send all of them to the mini-program home page.
3. The entry has to be tested in 4 environments: inside WeChat, outside WeChat, a desktop browser, and installed but not logged in. Investigate "an exposure problem" and "a conversion problem" separately.

![The mini program's public-information discovery path and the actual conversion path need to be checked separately](../../assets/mini-program-path.png)

---

## Step 1: First decide which system should discover what

| Layer | The object to check | What you can conclude / what you cannot |
| --- | --- | --- |
| Discovery inside WeChat | The actual WeChat search results, and the mini program's current console configuration | Being found in WeChat search does not mean ChatGPT or another AI can read the mini-program page directly |
| Public information | The site, public help, product or service descriptions, Official Account articles | Being readable in a browser does not mean it has entered any particular AI's retrieval set |
| The AI answer | The source URLs this run of the target AI actually cited | An AI citing an Official Account article only proves that this round used that article |
| Using the mini program | The entry, the target path, login, booking / purchase / activation | Opening the mini program successfully does not mean the business goal was completed |

**Official material this round can check:** WeChat's official [sitemap example in miniprogram-demo](https://github.com/wechat-miniprogram/miniprogram-demo/blob/master/sitemap.json) includes `rules`, `action` and `page` configuration. The official [API type definitions](https://github.com/wechat-miniprogram/api-typings/blob/master/types/wx/lib.wx.app.d.ts) list the open path, query, scene value, and the URL Link entry. This material does not prove that a public AI can read all mini-program content, and it does not prove that Yuanbao (元宝, Tencent's AI assistant) has indexed your mini program directly.

**Recheck in your own console before you implement:** this round's tooling could not retrieve the body of the [URL Link documentation](https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/url-link.html). The official sitemap page (`developers.weixin.qq.com/miniprogram/dev/framework/sitemap.html`) returned 404 when checked on 2026-11-16. For the configuration fields, follow the `sitemap.json` in miniprogram-demo above, and the actual errors from WeChat DevTools. Account eligibility, jump conditions, quotas and the latest limits follow the actual console and the official page. The rest of this page does not assume every account can use the same external jump method.

## Step 2: What to do with a site, without a site, and with only an Official Account

| What you have | The smallest plan you can carry out | How to verify it |
| --- | --- | --- |
| A website | Add one public product or service detail page. Finish the factual explanation on that page, then send people to the mini program | Use the [website playbook](website.en.md) to check the response and the body. Actually click the mini-program entry |
| Only a mini program | Build one public description you can keep maintaining. If there is not much content, a single page is enough. Do not build a whole content site first | An outside browser, not logged in, can understand the product, the conditions, how the fee is defined, and the steps to use it |
| Only an Official Account | Publish instructions that have text in the body, and test each shared link for access outside WeChat | Open it once in a private window and once in a phone browser that is not WeChat. Record body / captcha / login / error |
| The product or service requires login | Publish the general description and the conditions of use. Account records and live private data stay behind login | A stranger can judge whether it fits, and cannot read any customer's personal data |

If an Official Account article shows a verification step or will not open in some environment, record that condition. Do not call it "crawlable across the whole web". If the target AI actually cited the article, open the cited link and check the full content. An official product description that mentions "Official Account resources" is still not enough to confirm that a particular article has been included.

## Step 3: Use one concrete example to connect the public page and the mini-program page

> 🧪 **The example used throughout**: a fictional booking mini program for "海湾自习室" (Harbor Study Room). The user's question is "is there a quiet study room nearby that is open at the weekend and allows a laptop".

| What the user actually asks | Facts the public page needs to answer | Where the mini program takes over | Who maintains it |
| --- | --- | --- | --- |
| Where it is, and whether it is open at the weekend | Store name, address, written directions, weekend opening hours, a store photo with a clear date taken | `pages/store/detail?id=harbor-01` | Store operations |
| Can I bring a laptop? | Which seating area allows it, power outlets, the rules on phone calls. Do not only put up a "fully equipped" icon | The seating-type notes for the same store | The store manager |
| How much, and can I cancel? | Hourly / daily pricing, where a discount applies, the cancellation conditions. Live availability is confirmed in the mini program | `pages/booking/create?store=harbor-01` | The person responsible for price / orders |
| How do I book? | Choose a store → choose a date and a seat → confirm the rules → pay. A real screenshot of each step | The matching store or booking page. Avoid dropping everything on the mini-program home page | The product owner |

**Before:** "A beautiful setting, fully equipped, the first choice for study. Scan the code to learn more."

**After:**

> The laptop area at Harbor Study Room allows a notebook, and the seats have power. The quiet area is not suitable for an online meeting; to take a call you leave the seating area. When you book, first choose "laptop area", then look at open seats and the price for the specific date. Weekend hours, the store address and the cancellation rules are on this page. "See this store's open seats" enters the matching store. You do not have to search the name again.

Use three pictures that actually teach something: **the real store entrance, a seat in the laptop area, and a screenshot of the mini-program booking path**. The caption states when the photo or screenshot was taken and which step it matches. The body text states the key information as well. Next to the QR code, keep the mini program's exact name and the necessary written steps. A phone user may not be able to scan the current screen conveniently.

## Step 4: Test the entry. Generating a link is not done

1. Have the console, or a developer, generate the target entry by a method the account is currently allowed to use. URL Link, a QR code and an in-WeChat card are different entries. Test them separately. Do not copy someone else's plan for an entry you do not have permission to use.
2. Set your own source marks on the jump from the public page to the mini program, for example `source=public_guide` and `campaign=studyroom_202610`. Use only business marks that contain no personal information, and first confirm that this entry is allowed to carry parameters.
3. After the mini program receives the path and the query, verify that the store ID exists, the page is published, and the parameters were not dropped. Do not fall back to the home page on a bad parameter without recording the error.
4. Test at least four conditions: inside WeChat on a phone, outside WeChat on a phone, a desktop browser, and installed but not logged in. Record the device and the WeChat version. For a condition that is not supported, provide an alternative path a person can understand.
5. Test from "see open seats" all the way to the confirmation page. The test account is for testing. Do not create a real charge in order to verify. The store, the date and the price have to stay consistent the whole way through.

The official type definitions support recording `path`, `query` and `scene` on entry. Those fields do not themselves tell you "this visit was brought by some AI". `scene` is a WeChat entry scene, and it cannot simply be renamed into an AI source. [WeChat's official open-parameter definitions](https://github.com/wechat-miniprogram/api-typings/blob/master/types/wx/lib.wx.app.d.ts)

## Step 5: In one week, close the loop from one public page to a booking

| Day | What to do | Deliverable |
| --- | --- | --- |
| 1 | Export or hand-compile 10 anonymised lines from customer support, and pick one store and one booking task | A question table: the wording, the missing fact, who can confirm it |
| 2 | Check the address, opening hours, seating rules and cancellation rules. Take real photos | A fact card with an owner and an update time |
| 3 | Publish one readable public description, or revise the existing one | One public URL, and a record of the body-readability test |
| 4 | Generate an allowed mini-program entry. Write the target path and the source map | A table of URL / QR code → page path → business event |
| 5 | Finish the entry test under the four conditions. Fix entries that fail or land on the wrong store | Screenshots, the test time, and whether it reached the correct page |
| 6 | Run the fixed questions in the target AI's online entry, and save the real citations | An archive of answers and sources. Record it when there is no citation too |
| 7 | Check public-page reads, entry clicks, mini-program arrivals and completed bookings | A funnel report. Next week, fix only the largest drop first |

## Acceptance and troubleshooting: handle exposure problems and conversion problems separately

| Symptom | How to locate it | Next step |
| --- | --- | --- |
| AI does not know the mini program at all | Check whether there are product facts that can be read in public, and what the search results and the AI citations actually are | Add a real public description and the related material. Do not promise that one submission gets it indexed |
| AI can answer, but gives no entry | See whether the cited page has a clear name, the entry that applies, and the steps | Add "how to use it" on that page. Do not only repeat the brand words |
| The external article is readable, but the click will not open | Compare account permission, whether the entry is still valid, the device and the environment | Adjust the entry to the current official conditions, and keep an alternative explanation |
| It opens, but lands on the home page | Check the target path, the query, the published version and parameter handling | Restore the matching store or product. Record why it fell back |
| Many mini-program arrivals, few bookings | Look at price differences, full occupancy, when the phone-number permission is asked, payment and the cancellation rules | Fix the conversion flow. Do not infer directly that GEO had no effect |

Report separately: **correct mentions / citations in the AI answer, public-page visits, jump-button clicks, mini-program arrivals, and completed orders after deduplication**. Keep the downstream business definition and the time window. AI may not send a referrer, and a QR code may be forwarded. A source parameter can only identify this entry. It cannot prove that every visit came from AI. Write "unknown" for a source you cannot determine. A voluntary "where did you hear about us" can be used alongside it.

---

<div align="center">

← [Website playbook](website.en.md) · [🏠 Contents](../handbook.en.md) · [Standalone product playbook](product.en.md) →

<sub>If this helped, go back to the [home page](../../README.en.md) and give it a ⭐ Star; if you spot an error or outdated information, feel free to [open an issue](https://github.com/Fangx-AI/geo-doctor/issues/new/choose).</sub>

</div>
