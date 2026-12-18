---
name: youtube-video-metadata
description: Turn a script into a YouTube description, 15 relevant tags, 3 hashtags, and verified or explicitly estimated chapters.
---

# YouTube Video Metadata

## Inputs
Script, format, language, primary keyword or intent, final runtime and edit markers when available. Extract the topic from the actual script.

## Deliver and validate
- Write a unique description, at most 5,000 characters, with the primary keyword used naturally within the first two actual lines and a concrete viewer payoff. Add relevant credits, supported claims and verified links only. Keep Studio disclosures (including qualifying realistic synthetic content) distinct from description text.
- Return exactly 15 distinct, well-targeted backend tags separately, including meaningful variants where available; the comma-separated field should fit within 500 characters, and filler or unrelated tags are not acceptable. Tags have a minor discovery role. Return exactly three relevant hashtags separately, inserting once in publish-ready copy if useful.
- Use the final edit for chapters: 00:00 first, at least three ascending timestamps, each section at least 10 seconds including the last. Do not invent timestamp precision. If no final timing exists, estimate from stated runtime or a stated speaking-rate assumption, label provisional and keep out of publish-ready text. If too short or chapters are not appropriate for the format, give a clearly marked beat outline instead.
- Check counts, character budgets, times, links, truthfulness and relevance before handing off. Do not upload without being asked.

Sources: [Descriptions](https://support.google.com/youtube/answer/12948449) · [Tags](https://support.google.com/youtube/answer/146402) · [Hashtags](https://support.google.com/youtube/answer/6390658) · [Chapters](https://support.google.com/youtube/answer/9884579) · [Synthetic content disclosures](https://support.google.com/youtube/answer/14328491).
