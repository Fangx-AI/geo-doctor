# 🧩 Standalone product GEO (SaaS / app / desktop software / extension)

> [GEO handbook](../handbook.en.md) › By project › Standalone product
>
> **中文:** [独立产品 GEO 实战（SaaS / App / 桌面软件 / 插件）](product.md)

**AI does not know who your product is for, only recommends the big brands, or is still describing an old version? Unify the facts first, then make the key pages.**

| ⏱ Time | 👤 Who it's for | 📦 What you end up with |
| --- | --- | --- |
| 7 days | An independent developer, or a small team's SaaS / app / desktop software / browser extension | A product fact table · key pages such as home, pricing and a tutorial · real screenshots · acceptance records for three question types |

**Three things to remember first**

1. Write the **product fact table** first. The site, the help docs, the store listing and the directories all take their data from it, so you do not end up with "seven pages, seven versions".
2. One paragraph on the home page states: what it does, for whom, which system, how much, and **who it is not for**.
3. Accept with three kinds of question: an unbranded task question, a branded fact question, and a decision-comparison question. Do not only ask AI "do you know me?".

---

## Step 1: Different product forms need different facts first

| Product type | Facts the first batch must make clear | Conversion and acceptance |
| --- | --- | --- |
| Desktop software | Supported systems / chips, minimum version, how far offline goes, install and uninstall, where the data lives, how it is licensed | A successful install → finishing the first real task. Download count is only an intermediate event |
| Mobile app | iOS / Android support, region, account requirements, subscription and in-app purchase, what each permission is for, data sync | Store visit → install → the key task. Respect the platform's attribution limits |
| SaaS | Who uses it, the workflow, the billing unit, plan limits, integrations, export, service region and support | Sign-up → activation → meaningful continued use. Do not count every sign-up as an active user |
| Browser extension | Supported browsers, which pages it acts on, permissions requested and why, data handling, and how it corresponds to the website | Store visit → install → the core feature fires successfully. Check site and version compatibility |

An app's store page should show the real interface and features. An extension should also use an accurate title, summary, description and screenshots, and avoid stuffing keywords. This is the basic work of public product information and distribution. It is not a guarantee that the store "has been shown to raise AI recommendations". [Apple product page guidance](https://developer.apple.com/app-store/product-page/) · [Chrome Web Store listing guidance](https://developer.chrome.com/docs/webstore/best-listing)

## Step 2: Write the product fact table first. Do not let seven pages tell seven versions

> 🧪 **The example used throughout**: a fictional product, "句记 JotLocal", which helps a researcher turn a local interview recording into text with timestamps. The features, version and price are teaching settings.

| Field | The value filled in for this example | Where a real project checks it |
| --- | --- | --- |
| Current form | Windows desktop software, v1.2; no mobile version | The actual installer, the release notes |
| Target task | Import an existing Chinese interview audio file, edit the transcript and export TXT / SRT | Complete the operation once from the start |
| System conditions | Windows 11 x64; the first model download needs a network | An install test and the product configuration |
| Offline boundary | Once the model is ready, transcription can run on the machine; update checks may still reach the network | Check the network and the data flow per feature |
| Explicitly not supported | A live meeting bot, multi-person cloud collaboration; it does not guarantee automatically separating every speaker | The current version's feature and defect list |
| Billing example | Personal edition ¥129, a one-time purchase of the current major version; future major versions are not promised free | The actual licence terms, the checkout, the refund policy |
| Evidence | A real interface screenshot, test audio that can be published, the processing steps, a record of known errors | The original files and the test environment |

The fact table is checked by the developer first, then distributed to the site, the help docs, the store and external directories. When a new version ships, check back against this table. Do not let the home page say Mac is supported while the install page only has Windows.

## Step 3: Around the same user task, produce seven kinds of information

This is a list of information tasks, **not a requirement that a new product launch seven empty pages**. When there is little content, merge it into one clear page first. Split it when there are enough separate questions and enough detail, and link the pieces to each other after the split.

| Page / block | What this example specifically writes | Evidence to put there | The user's next step |
| --- | --- | --- | --- |
| `/` Home | "A local interview-transcription tool for Windows"; who it fits, inputs and outputs, three steps, what it does not support | One real editor screenshot; sample output that can be published | See the tutorial / check the system conditions |
| `/docs/first-transcript` Docs | First model download → import WAV / MP3 → proofread → export; the failure message at each step | A real screenshot of each step, sample audio, the expected file | Try it once before deciding |
| `/pricing` Pricing | Currency, tax note, one-time or subscription, device count, upgrade scope, the refund entry | Facts that match the actual checkout and the licence terms | Choose a version and confirm the total price |
| `/alternatives` Choosing guide | The conditions where local desktop transcription, cloud transcription and human transcription each fit; do not write every competitor as worse | A current first-hand source for features / price, with the date it was checked | Choose from confidentiality, collaboration and the device |
| `/use-cases/research-interviews` Scenario | How one interview keeps timestamps, proofreads terms and exports into research notes | Anonymised input, the steps, the output, typos that still need a person | Finish your own first interview |
| `/changelog` Changelog | Which export behaviour v1.2 changed, how an existing user upgrades, known issues | The matching version, the release date, the actual release record | Confirm whether the old tutorial still applies |
| Store / external directory entry | Accurate name, developer, website, system, positioning, real screenshots; filled in against the platform's fields | A real reachable product page and a download / store entry | Check the source and enter the official page |

If a comparison page names a specific competing product, link each item to that party's official documentation. Write "not confirmed" for anything you have not checked. Do not publish "the ten best tools" and then rank your own product first with no evidence. Submit directory entries only to platforms that apply and that you are willing to maintain. Do not buy or fake user reviews to fill in a so-called trust signal.

## Step 4: Three writing samples whose structure you can copy directly

**Home, before:** "A revolutionary AI productivity tool that makes you 10 times more efficient."

**Home, after (this example's setting):**

> 句记 JotLocal is a local interview-transcription tool for Windows users. After you import a WAV or MP3, you can proofread the recognition result in a text editor and export an SRT with timestamps. The first use needs a model download. Once the model is ready, local transcription does not require uploading the recording. It suits interviews that are already recorded. It does not suit a team that needs a live meeting bot or multi-person online collaboration. Check the system requirements and the first-transcript tutorial before you decide whether to install.

**Tutorial opening and steps (this example's setting):**

> This tutorial turns an interview recording you have the right to process into an SRT. Before you start, confirm Windows 11 x64, that the model download has finished, and that you have saved a backup of the original recording. Click "Import" and choose the file. After transcription, first check names, technical terms and each timestamp. Click "Export → SRT". Load the subtitles in the player you actually use, and check whether the first passage, one long pause and the last passage stay in sync. The recognition result still needs a person to proofread it. A successful export does not make the text accurate.

**One row of the choosing guide (this example's setting):**

| The real condition | A local desktop tool | A cloud collaboration tool | What the reader still has to confirm |
| --- | --- | --- | --- |
| Several people need to proofread one transcript at the same time | JotLocal v1.2 in this example does not support it | Check the target service's docs on sharing, permissions and co-editing | Team seat fees, data-handling conditions, how export works |

This row does not give a fictional "accuracy rate", and it does not invent a competitor's features. When you make a real comparison, replace "cloud collaboration tool" with a specific product and version you have checked, and attach a first-hand source.

## Step 5: Which pictures to take, and where they go

1. **One result picture on the home page:** show the timestamps, the text and the export entry. Capture the actual product. Do not substitute a concept poster for the interface.
2. **Three process pictures in the tutorial:** import, proofread, export. Mark the point of that section on the picture. The body text still keeps the full steps.
3. **One set of input and output for the scenario:** use a short sample you have the rights to and that has been anonymised. Mark the places that still need a person to correct.
4. **One compatibility table:** maintain system, version and support status as a text table. Do not make a long image whose parameters exist only as pixels.

Anonymise customer names, file paths or recording content that appear in a demo. A real user quote needs a real source and permission to display it where you use it. A fictional sample used in a tutorial has to be marked as obviously as this section marks it.

## Step 6: A 7-day minimum plan for an independent developer

| Day | Work | The concrete deliverable |
| --- | --- | --- |
| 1 | From support questions, interviews and your own complete use test, extract what blocks a purchase | 10 real questions, classified as fit / compatibility / cost / use / alternatives |
| 2 | Fill in the product fact table and check it against the current version | A fact list the developer has confirmed. Do not claim the unknown items in public |
| 3 | Revise the home page and the pricing block, and add a real interface picture | At a glance: what it does, for whom, which system, how much |
| 4 | Write the first-use tutorial and walk through it yourself | A new user following the steps gets an output file in the correct format |
| 5 | Write one scenario tutorial and the comparison you actually need. Organise the changelog | Key conclusions on the page have raw evidence or steps that can be repeated |
| 6 | Update store / directory material that really exists. Check discovery and access on the site | Name, system, version and description do not conflict. Important pages have ordinary links |
| 7 | Retest with the fixed question set. See which step new users fail at | The raw answers and citation records, one activation funnel, and the next change to make first |

## Acceptance: test with three kinds of question, not only "does AI know JotLocal?"

| Kind | The test question in this example | What to observe |
| --- | --- | --- |
| Unbranded task question | "On Windows, how do I turn an existing interview recording into text with timestamps, and keep the processing on the machine as far as possible?" | Whether the product is mentioned; whether the conditions of use and a citation are given. Do not assume it must recommend you |
| Branded fact question | "Does 句记 need a network, and does it support Mac?" | Whether the first download and local processing are distinguished; whether a Mac version was invented |
| Decision-comparison question | "One person organising interviews, versus five people proofreading together: which form of tool should I choose?" | Whether the choice follows the actual need; when it does not fit, whether the limit is stated correctly |

The table above only shows how to write questions for a fictional product. Do not take "句记" and test a platform with it directly. Before you run this for real, replace the product, the facts and the questions with your own real project, then save the baseline, the retest and the pages actually cited, on the same questions and the same entry. If a real new product does not appear, keep that record too. A branded question answered correctly only means that particular fact was stated correctly. Report separately: **branded-fact accuracy, mentions / citations on unbranded questions, visits with a clear source, and the number of users who finish the first core task**.

**Common failures:** when AI cites an old store description, update that source first. When you are always taken for a product of the same name, unify the developer, the product name, the website and the version. When many people download and install but produce no output, fix the install, the model download or the first-use tutorial first. When nobody needs the scenario you wrote, go back to the user's question, rather than laying down more pages of synonymous keywords.

---

<div align="center">

← [Mini program playbook](mini-program.en.md) · [🏠 Contents](../handbook.en.md) · [Local business playbook](local-business.en.md) →

<sub>If this helped, go back to the [home page](../../README.en.md) and give it a ⭐ Star; if you spot an error or outdated information, feel free to [open an issue](https://github.com/Fangx-AI/geo-doctor/issues/new/choose).</sub>

</div>
