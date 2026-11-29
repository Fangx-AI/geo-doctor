# 🌐 Website GEO: one full round in 7 days

> [GEO handbook](../handbook.en.md) › By project › Website
>
> **中文:** [网站 GEO 实战：7 天跑通一轮](website.md)

**The site is live, but AI cannot find it, cites old content, or describes the product wrong? Follow this page for 7 days.**

| ⏱ Time | 👤 Who it's for | 📦 What you end up with |
| --- | --- | --- |
| 7 days × about 1 hour a day | An official site / blog / WordPress / Webflow / React or Vue site | An access diagnosis · one revised page · a pre-publish baseline table |

**Three things to remember first**

1. Get the **raw HTML** first, and confirm the body is really in it. A status code of 200 does not mean AI can read the content. It may be a login box, a captcha, or an empty shell.
2. The most common "three ways to block yourself": a mistaken `robots.txt` block, a leftover `noindex`, and a `canonical` that points at the wrong page. Check these three first.
3. Turn "premium, complete, a bargain" into headcount, equipment, time windows, how the price is defined, and the limits. What AI and users can cite is the specific fact.

> 💡 Want a quick audit first? `npx github:Fangx-AI/geo-doctor <your-url>` runs steps 2 and 3 in one line (Node.js 18+; without Node, use [`geo-audit.sh`](../../toolkit/geo-audit.sh) or [`geo-audit.ps1`](../../toolkit/geo-audit.ps1)). The commands below are the manual version, in PowerShell, for anyone who wants to see each step.

---

## Step 1: Choose an entry point from the site's current state

| Current situation | The first thing to do | What not to do yet |
| --- | --- | --- |
| A new site, with only a home page | Make one product or service page that answers a real buying question, and link to it directly from the home page | Do not start by generating hundreds of blog posts |
| An old site, already indexed, with search traffic | From pages that already get traffic, or pages sales often sends, pick one important page whose answer is incomplete | Do not start by changing every URL and rewriting all the content, or you lose the comparison |
| A JavaScript site such as React or Vue | Compare the raw HTML, the body after the browser renders it, and what the target platform actually does | Do not treat "it uses React" as proof that it cannot be fetched |
| Only an application behind login | Put the product description, help, price and limits that can be public at an address that does not require login | Do not publish user files, account pages or private workspaces |
| It can be found, but the AI answer is wrong | Find the cited source behind the wrong sentence, and check the old price, the old version and a product of the same name | Do not only add "we are the best" to the home page |

> 🧪 **The example used throughout**: a fictional meeting-room booking site. Replace the URLs in the commands with your own public page. The commands below are Windows PowerShell (using `curl.exe` to avoid the alias). If you only want the conclusion, run the one-line script.

## Step 2: Get the real response, and keep the evidence from before the fix

Run this in the project directory. The script only downloads the public page. Output files go in a new timestamped folder:

```powershell
$geoUrl = 'https://example.com/meeting-rooms/small-team'
$geoOrigin = ([uri]$geoUrl).GetLeftPart([System.UriPartial]::Authority)
$geoAuditDir = Join-Path (Get-Location) ('geo-audit-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $geoAuditDir | Out-Null
$geoHeaders = Join-Path $geoAuditDir 'headers.txt'
$geoHtml = Join-Path $geoAuditDir 'page.html'
$geoRobots = Join-Path $geoAuditDir 'robots.txt'

# GET and follow redirects; keep each hop's response headers and the final body
curl.exe -sS -L --max-redirs 5 --connect-timeout 10 --max-time 30 `
  -D $geoHeaders -o $geoHtml `
  -w "status=%{http_code} final=%{url_effective} type=%{content_type}\n" $geoUrl
if ($LASTEXITCODE -ne 0) { throw 'Request failed; check the network, certificate or redirects first, and do not analyse a partial result.' }

curl.exe -sS --connect-timeout 10 --max-time 30 `
  -o $geoRobots -w "robots_status=%{http_code}\n" ($geoOrigin + '/robots.txt')
if ($LASTEXITCODE -ne 0) { throw 'The robots request failed; record the error and investigate it on its own.' }
Get-Content -LiteralPath $geoHeaders
Get-Content -LiteralPath $geoRobots

# A first pass over the tags. This is not an HTML parser; you still check the full tags and which page they belong to
$geoSource = Get-Content -LiteralPath $geoHtml -Raw -Encoding UTF8
[regex]::Matches($geoSource, '(?is)<(?:meta|link)\b[^>]*(?:robots|googlebot|canonical)[^>]*>') |
  ForEach-Object { $_.Value }
# Replace this with a distinctive sentence of real body text from the page, and check that the raw response contains it
$geoSource.Contains('a private meeting room suitable for 4 to 6 people')
```

**How to read the result:** `status=200` only means the final response succeeded. You still open the saved `page.html` and see whether it is the business body, a login box, a captcha, or "page not found". Google explicitly distinguishes a normal page from an error page that returns 200. A 2xx does not guarantee indexing. [HTTP status codes and soft 404s](https://developers.google.com/crawling/docs/troubleshooting/http-status-codes)

If the printed `final` has changed host, for example from the bare domain to `www`, set `$geoUrl` to that final address and check again, so you are reading the robots file of the right host. A robots response of 404 does not mean the whole site forbids fetching. If it redirects or the request errors, keep checking the actual rules. Do not treat an error page as the robots body.

| What you observe | Where you usually look | How you accept it after the fix |
| --- | --- | --- |
| A final 301 / 302, a loop, or more than 5 redirects | Domain, HTTPS, trailing-slash and language-redirect rules | Test again with the final public URL. Important links point directly at the canonical address |
| 401 / 403, or the body is a captcha | Login middleware, CDN / WAF rules, regional restrictions | An anonymous request can get the public body. Then check the real bot request logs |
| 404 / 410 | The page was deleted, path case, CMS publish state | Restore a page that should stay. A page that really was deleted keeps a suitable status, and is not all redirected to the home page |
| 429 / 5xx | Rate limits, a service failure, an upstream timeout | Fix stability first, then talk about content experiments |
| 200, but only an empty `root` / `app` container | Whether the body depends on JS, a login API, or browser-local state | Compare with the rendered body. For important public content, consider server rendering or prerendering |
| 200, and the body is complete | Go on to index controls, content coverage and actual citations | Do not treat a successful download as "already indexed by some AI" |

An ordinary request cannot prove that a particular crawler can reach the page. If the CDN logs show the real bot was blocked, check the IP or other verification against that platform's current official method. Changing the User-Agent to a crawler's name by hand only tests the string rule. It does not prove the real crawler has visited.

## Step 3: Check the three places that are easiest to misconfigure

**1. `robots.txt`.** Look in the target bot's group, or the wildcard group, for a rule that disallows this path. `Disallow: /` may be a staging config that was deployed to production by mistake. Before you change it, confirm this is a public page. robots governs fetching. It does not protect private data for you, and it cannot by itself guarantee that a URL disappears from search results. [Official robots documentation](https://developers.google.com/search/docs/crawling-indexing/robots/intro)

**2. `noindex`.** Check both the robots meta in the HTML and the `X-Robots-Tag` response header. The example below often comes from a CMS "block search engines" switch, or from a deploy environment that inherited it:

```html
<!-- On a product page you intend to have indexed: confirm what it is for, then remove a noindex that was added by mistake -->
<meta name="robots" content="noindex, nofollow">
```

Do not delete every `noindex` on the site. Login, checkout and internal search pages may be pages that should not be indexed. Google has to be able to fetch the page before it has a chance to read the `noindex` in it. [When noindex takes effect](https://developers.google.com/search/docs/crawling-indexing/block-indexing)

**3. `canonical`.** An independent product page that points at the home page sends an inconsistent signal. The tracking-parameter versions of the same page should usually point at the clean address you chose. A canonical is a consolidation signal, not a forced command. [Official canonical URL documentation](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)

```html
<!-- The canonical address chosen for this teaching page; it should match in-site links and the sitemap -->
<link rel="canonical" href="https://example.com/meeting-rooms/small-team">
```

For a JS page, check the final DOM in the browser, and see whether script rewrote `title`, canonical, robots or the body. If you have Search Console access, also check the HTML that Google's live test renders. Missing body text in the raw response, with body text present in the browser, only proves a rendering dependency. Google can run JS, and that does not mean every AI fetcher has the same ability. [JavaScript fetching, rendering and indexing](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)

## Step 4: Turn one selling line into content a user can decide with

**Before:** "A premium meeting room, fully equipped, great prices, meeting every kind of business need."

**After:**

> This private meeting room suits interviews or discussions for 4 to 6 people. The room has a display that can connect over HDMI, a whiteboard and its own power; it does not provide a video-conference camera. It can be booked on weekdays from 9:00—18:00, billed by the hour, with a minimum of 1 hour. If you need a remote meeting, bring your own camera and test the equipment in advance. The live price and open slots are confirmed on the booking page.

Then add three pieces of evidence: **one photo of the actual room taken by you, one real procedure for connecting a screen, and the public cancellation rule**. Under the photo, write the place and the date it was taken. Put the key price, the number of people and the limits in the body text; do not hide them only in a poster. The picture shows a fact. Do not use a stock photo and pass it off as that room.

Add an ordinary link into the page from the category page, for example `<a href="/meeting-rooms/small-team">Meeting room for 4 to 6 people, and the equipment</a>`. Do not leave the discovery path as "an address that appears only after a JS button is clicked". [Crawlable links and anchor text](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)

## Step 5: Follow this 7-day list

| Day | The task | What you deliver that day / the bar to pass |
| --- | --- | --- |
| 1 | Pick 10 questions from customer enquiries. Keep branded and unbranded questions separate. Save the current answers from the target AI's online entry | The original wording of the 10 questions, the entry point, the time, whether search was on, the cited URLs, and whether the business facts are correct |
| 2 | Run the checks above on the target page and the home page. Check robots, noindex, canonical and rendering | The response headers and the HTML files. Every blocker has an owner and a place to fix it |
| 3 | Confirm the key facts from the contract, the admin backend or the actual product, and add a content list | Headcount, equipment, times, how the price is defined, and limits each have a fact source |
| 4 | Rewrite one page of body text, take one real photo, and write clearly how to get there or how to use it | Someone who does not know the business can answer "does this fit me, and what do I do next" |
| 5 | Publish. Add links from related pages. Update the sitemap entries you actually changed | The public URL is reachable. The source, the links and the canonical address agree. Keep the publish diff |
| 6 | Check the URL in webmaster tools you have already verified. Submit a recrawl only where that feature applies | Record "submit succeeded / crawled / indexed" as separate states. Do not merge them |
| 7 | Run the question set again. Inspect the enquiry and booking entries. Schedule a later weekly retest under the same conditions | One technical acceptance and one effect observation. A result that is still zero is kept too |

Submitting a sitemap is a hint that helps a URL be discovered. It cannot dictate when a search engine processes it. Update the matching `lastmod` only when the content really changed. [Building and submitting a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

## How to know this week was done right; what to check first when there is no effect

This week, first accept the results you control: the public body can be read, the key facts are accurate, the target page has an entry, and the CTA works. Indexing, AI citations and enquiries need continued observation. Seven days is an execution plan, not a deadline for indexing or growth.

The measurement table at least separates: **the target page's index state, correct brand mentions in the question set, citations of your own site, identifiable AI-referral sessions, and completed business events**. Use the same question set and the same entry before and after. Branded questions are easy to hit. Do not mix them into the unbranded questions and lift the average.

| Symptom | Next step |
| --- | --- |
| The technical checks are fine, and it is still never found | Check the discovery path, the webmaster-tools state, and whether the content duplicates other pages. Do not submit dozens of times in one day |
| AI cites an old page | Save the actual old source. Check the old page, the redirects and external material. Update the source fact first, then wait for each platform to process it |
| It was cited, but stated wrong | See which page the wrong fact came from. Write the condition next to the matching sentence, and remove conflicts between a table and the body |
| It was mentioned, but there was no visit | Check whether the answer gave a link, and whether the need was already satisfied. Report mentions and visits separately |
| There were visits, but no bookings | Check mobile, whether the target store matches, whether the price jumps, and whether login comes too early. This may be a conversion problem |

---

<div align="center">

← [Content rewrite lesson](../content-rewrite.md) (Chinese) · [🏠 Contents](../handbook.en.md) · [Mini program playbook](mini-program.en.md) →

<sub>If this helped, go back to the [home page](../../README.en.md) and give it a ⭐ Star; if you spot an error or outdated information, feel free to [open an issue](https://github.com/Fangx-AI/geo-doctor/issues/new/choose).</sub>

</div>
