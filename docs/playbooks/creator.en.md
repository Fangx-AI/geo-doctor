# 🎙 Creator GEO: how video and podcasts get found and cited by AI

> [GEO handbook](../handbook.en.md) › By project › Creator
>
> **中文:** [内容创作者 GEO：视频与播客如何被 AI 找到并引用](creator.md)

**The method and the conclusion live only in the audio, and the automatic captions are often wrong? Give one representative episode a text record someone can check.**

| ⏱ Time | 👤 Who it's for | 📦 What you end up with |
| --- | --- | --- |
| Half a day / one episode | Video creators, podcasts, media, review writers | Proofread captions · chapter timestamps · an evidence table of "claim — method — raw record — limitation" |

**Three things to remember first**

1. Start with **one representative episode that contains original work**. Do not batch-generate dozens of repeated summaries.
2. Proofread names, model numbers, figures and negations in the captions by hand, then add chapter timestamps.
3. Pair every claim with "method — where the raw record is — limitation", so both the AI and the reader can trace it.

---

## What to do

1. **Pick one episode that contains original work.** Record who did what, when, with which materials, and how far the conclusion applies. A review keeps the raw record. An interview separates the interviewee's opinion from facts that have been checked.

2. **Proofread the captions. Do not only upload the transcript.** Check names, product model numbers, figures, negations and technical terms first. YouTube supports uploading a caption file or editing by hand, among other ways; the exact entry point is in its official caption guide. [Caption guide](https://support.google.com/youtube/answer/2734796?hl=en)

3. **Add chapters to the passages that carry the knowledge.** A manual YouTube chapter list starts at `00:00`, has at least three timestamps in ascending order, and each chapter is at least 10 seconds. After publishing, open each one and check it. [Chapter rules](https://support.google.com/youtube/answer/9884579?hl=en)

4. **Bring the claim back to the evidence.** In the description or the companion notes, list "claim — method — where the raw record is — limitation". When there is an author bio, link it to a real author profile. The main entity of a ProfilePage should be a single person or organisation related to the site. Do not wrap it around an arbitrary article. [Author profile documentation](https://developers.google.com/search/docs/appearance/structured-data/profile-page)

## A filled-in teaching example: an eight-minute desk-tidying experiment

> 🧪 The show and the data are teaching settings.

```text
Episode title: Does giving everyday objects a fixed place really make them faster to find?
Author role: the person who ran this episode's experiment; not claiming to be a behavioural-science expert
Scope: the same desk, 5 objects, the same participant
Method: 5 timed searches before tidying and 5 after; keep each timing and the on-site recording
Teaching result: 12/14/11/15/13 seconds before; 6/8/7/5/9 seconds after
Limitation: the sample is one person, and repeating the task can bring a familiarity effect
```

Chapters can be written like this. The timestamps listed have to be checked, one by one, against the real video after it is produced:

```text
00:00 Why measure search time
00:45 The objects, the timing method and the rules
02:10 The five records before tidying
03:20 How the objects were given a fixed place
05:10 The five records after tidying
06:35 The result, the familiarity effect and how far it applies
```

The companion evidence table only has to cover the claims actually made:

| Claim | Teaching evidence | What you can say | What you cannot say |
| --- | --- | --- | --- |
| Searches were faster this round | Two groups of 5 timings each; means of 13 seconds and 7 seconds | This participant took less time on this task | Everyone's productivity rose 46% |
| A fixed place is the cause | Only a before-and-after observation, with no independent control | One possible explanation, which needs further testing | Familiarity and practice effects have been ruled out |

## Acceptance

- Ten figures in the captions match the raw record. Each chapter links to the passage it names, with no clickbait jump.
- Someone else can find the timing rule and the full values in the notes, and recompute the means.
- When asked "does this experiment prove that everyone is more efficient?", check whether the AI keeps the small-sample limitation.
- Transcripts, chapters and author profiles improve readability, locating a passage, and traceability. Whether you are cited has to be measured separately.

## Primary sources

- [YouTube: add captions](https://support.google.com/youtube/answer/2734796?hl=en) — upload or edit in the video's actual language, and proofread the key facts by hand.
- [YouTube: video chapters](https://support.google.com/youtube/answer/9884579?hl=en) — check the format, the times and eligibility for the feature.
- [Google: author profile pages](https://developers.google.com/search/docs/appearance/structured-data/profile-page) — check what the profile page applies to, and separate the author's identity from the article itself.

---

<div align="center">

← [B2B services playbook](b2b.en.md) · [🏠 Contents](../handbook.en.md) · [Multilingual playbook](multilingual.en.md) →

<sub>If this helped, go back to the [home page](../../README.en.md) and give it a ⭐ Star; if you spot an error or outdated information, feel free to [open an issue](https://github.com/Fangx-AI/geo-doctor/issues/new/choose).</sub>

</div>
