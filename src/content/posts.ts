import type { Seo, Text } from "./types";

export const categories = ["drive", "vol", "upd"] as const;
export type Category = (typeof categories)[number];

export type Post = {
  slug: string;
  category: Category;
  title: Text;
  excerpt: Text;
  author: string;
  date: string;
  minutes: number;
  cover: string | null;
  eventSlug?: string;
  seo?: Seo;
  /** Last saved in /admin. Filled in by lib/content.ts, not stored. */
  updatedAt?: string;
  /** Markdown. An image with an empty address, ![caption](), shows a photo placeholder. */
  body: Text;
};

// SAMPLE STORIES: replace the text with your own.
export const posts: Post[] = [
  {
    slug: "what-80-ration-kits-taught-us",
    category: "drive",
    title: { en: "What 80 ration kits taught us about planning a drive" },
    excerpt: { en: "Lists, phone calls, a borrowed tempo and one very long Saturday. Here's how the Diwali drive came together." },
    author: "[Author name]",
    date: "2026-12-18",
    minutes: 5,
    cover: null,
    eventSlug: "diwali-ration-drive",
    body: {
      en: `[Sample story text — replace with your own.] When we decided to run a Diwali ration drive, we thought the hard part would be raising money. It wasn't.

Within ten days, 42 people had given ₹32,000. Most of them heard about it from a WhatsApp message a friend forwarded.

## Start with the families, not the shopping

We visited lanes we knew, spoke with local shopkeepers and asked school teachers which families had lost work this year. Every name went into one shared sheet.

> "The kits were the easy part. Finding the 80 families who needed them most took three weeks."

Once the list was ready, buying in bulk from two wholesalers saved us almost 15% compared to local shops, and that saving became 6 extra kits.

![Volunteers packing kits the night before the drive.](placeholder)

## What we'll do differently next time

Start the family list a month early, fix the delivery route before the day, and photograph every bill the moment we get it, not a week later.

Thank you to everyone who gave, packed, drove or shared. You can see every photo and bill from this drive on its event page.`,
    },
  },
  {
    slug: "a-saturday-packing-kits",
    category: "vol",
    title: { en: "A Saturday packing kits: one volunteer's diary" },
    excerpt: { en: "Six hours, 80 bags and a lot of tea." },
    author: "[Volunteer name]",
    date: "2026-12-16",
    minutes: 3,
    cover: null,
    eventSlug: "diwali-ration-drive",
    body: { en: `[Sample story text — replace with your own.] I signed up on Thursday, not sure what I'd be useful for. By 8 am on Saturday I was in charge of dal.

## The assembly line

Rice, dal, oil, sugar, soap. Twenty-five of us stood along four tables and passed bags down the line until the last kit was tied.

I'll be back for the next one.` },
  },
  {
    slug: "from-getting-help-to-handing-it-out",
    category: "vol",
    title: { en: "From getting help to handing it out" },
    excerpt: { en: "Last year a kit came to this home. This year someone from it was packing them." },
    author: "[Volunteer name]",
    date: "2026-11-28",
    minutes: 4,
    cover: null,
    body: { en: `[Sample story text — replace with your own, and get written consent before publishing anyone's story.] Last year a kit arrived at our door in a hard month.

This year I asked if I could help pack them.` },
  },
  {
    slug: "where-every-rupee-of-monsoon-relief-went",
    category: "upd",
    title: { en: "Where every rupee of Monsoon Relief went" },
    excerpt: { en: "₹21,000 raised, ₹21,000 spent, every bill online." },
    author: "[Author name]",
    date: "2026-09-02",
    minutes: 4,
    cover: null,
    eventSlug: "monsoon-relief",
    body: { en: `[Sample story text — replace with your own.] You gave ₹21,000 for homes flooded in Vasai. We spent all of it: tarpaulins, dry food and basic medicines.

The bills are on the event page. If something doesn't add up, write to us.` },
  },
  {
    slug: "why-we-publish-our-bills",
    category: "upd",
    title: { en: "Why we publish our bills" },
    excerpt: { en: "It takes one extra evening after each drive. It's worth it." },
    author: "[Author name]",
    date: "2026-08-12",
    minutes: 2,
    cover: null,
    body: { en: `[Sample story text — replace with your own.] A friend once asked where her ₹500 had gone, and we needed two days to answer.

Now the answer is on the website before anyone has to ask.` },
  },
];
