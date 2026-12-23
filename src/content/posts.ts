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

// STARTER STORIES: about how giving works here, true for a new site. Edit or delete them in /admin.
export const posts: Post[] = [
  {
    slug: "how-to-check-where-your-money-went",
    category: "upd",
    title: { en: "How to check where your money went", hi: "आपका पैसा कहाँ लगा, यह कैसे देखें", mr: "तुमचे पैसे कुठे गेले ते कसे पाहायचे" },
    excerpt: { en: "Every drive gets its own page. Here is what you will find on it, and how to follow your own donation.", hi: "हर अभियान का अपना पेज होता है। उसमें क्या मिलेगा और अपना दान कैसे देखें, जानिए।", mr: "प्रत्येक मोहिमेचे स्वतःचे पान असते. त्यात काय मिळेल आणि तुमची देणगी कशी पाहायची ते जाणून घ्या." },
    author: "The team", date: "2026-12-23", minutes: 2, cover: "/illustrations/bills.webp",
    body: {
      en: `Giving to a small NGO takes trust. We would rather show than ask you to believe us, so every drive has a page that stays online after it is over.

## What the page shows

- **Money raised and money spent**, with every expense on its own line.
- **Photos of the bills**, so you can compare them with the expenses.
- **Photos from the day.**
- **The people who helped**, by first name. Amounts are never shown, and anyone can stay anonymous.

If money is left over, you will see that too.

## Following your own donation

Your receipt email has a link that shows your donation step by step: received, drive done, photos and bills shared. Log in with the same email and you will find all your donations and receipts in one place.

## When something doesn't add up

Ask us. Questions about a bill or an expense are welcome, and the answer usually helps other donors as well.`,
      hi: `किसी छोटे NGO को दान देने के लिए भरोसा चाहिए। हम भरोसा माँगने की जगह दिखाना पसंद करते हैं, इसलिए हर अभियान का एक पेज होता है जो अभियान खत्म होने के बाद भी रहता है।

## पेज पर क्या मिलता है

- **कितना पैसा आया और कितना खर्च हुआ**, हर खर्च अलग लाइन में।
- **बिल की फ़ोटो**, ताकि आप उन्हें खर्च से मिला सकें।
- **उस दिन की फ़ोटो।**
- **मदद करने वाले लोग**, पहले नाम के साथ। राशि कभी नहीं दिखती और कोई भी गुमनाम रह सकता है।

पैसा बचा हो तो वह भी दिखता है।

## अपना दान देखना

रसीद वाले ईमेल में एक लिंक होता है जो आपका दान कदम-दर-कदम दिखाता है: मिल गया, अभियान पूरा, फ़ोटो और बिल साझा। उसी ईमेल से लॉग इन करें और आपके सारे दान और रसीदें एक जगह मिलेंगी।

## कुछ समझ न आए तो

हमसे पूछें। बिल या खर्च के बारे में सवालों का स्वागत है। जवाब अक्सर दूसरे दाताओं के भी काम आता है।`,
      mr: `छोट्या NGO ला देणगी देण्यासाठी विश्वास लागतो. विश्वास ठेवा असे सांगण्यापेक्षा आम्हाला दाखवणे आवडते, म्हणून प्रत्येक मोहिमेचे एक पान असते जे मोहीम संपल्यावरही राहते.

## पानावर काय दिसते

- **किती पैसे जमा झाले आणि किती खर्च झाले**, प्रत्येक खर्च वेगळ्या ओळीत.
- **बिलांचे फोटो**, म्हणजे ते खर्चाशी पडताळून पाहता येतात.
- **त्या दिवसाचे फोटो.**
- **मदत करणारे लोक**, पहिल्या नावासह. रक्कम कधीही दिसत नाही आणि कोणीही निनावी राहू शकते.

पैसे शिल्लक राहिले तर तेही दिसते.

## तुमची देणगी पाहणे

पावतीच्या ईमेलमध्ये एक लिंक असते जी तुमची देणगी टप्प्याटप्प्याने दाखवते: मिळाली, मोहीम पूर्ण, फोटो आणि बिले दिली. त्याच ईमेलने लॉग इन करा आणि तुमच्या सर्व देणग्या व पावत्या एकाच ठिकाणी मिळतील.

## काही समजले नाही तर

आम्हाला विचारा. बिल किंवा खर्चाबद्दलच्या प्रश्नांचे स्वागत आहे. उत्तर अनेकदा इतर देणगीदारांनाही उपयोगी पडते.`,
    },
  },
  {
    slug: "giving-items-that-help",
    category: "upd",
    title: { en: "Giving items? A short guide to what helps", hi: "सामान दे रहे हैं? क्या काम आता है, छोटी सी गाइड", mr: "वस्तू देताय? काय उपयोगी पडते याची छोटी मार्गदर्शिका" },
    excerpt: { en: "Good items save a drive money. The wrong ones cost it time. A few simple rules before you pack a bag.", hi: "सही सामान से अभियान का पैसा बचता है, गलत सामान से समय जाता है। बैग भरने से पहले कुछ आसान बातें।", mr: "योग्य वस्तूंमुळे मोहिमेचे पैसे वाचतात, चुकीच्या वस्तूंमुळे वेळ जातो. पिशवी भरण्यापूर्वी काही सोप्या गोष्टी." },
    author: "The team", date: "2026-12-23", minutes: 2, cover: "/illustrations/items.webp",
    body: {
      en: `Items are as useful as money when they are the right ones. Each upcoming drive lists what it needs and how many are still missing, so start there.

## Before you pack

- **Give what is on the list.** Children notice when one kit has a bag and the next one doesn't.
- **New is best** for school supplies, soap and food.
- **Used clothes and blankets** should be washed, dry and something you would give to a friend.
- **Check dates on food.** Leave at least three months before it expires.

## What to leave at home

Opened food, medicines, broken toys and electronics. We can't check that they are safe, so we can't hand them out.

## Dropping off or pickup

Pledge your items on the drive's page and choose drop-off or pickup. We will send you the details on WhatsApp. If your plans change, tell us, so that someone else can fill the gap.`,
      hi: `सही सामान पैसे जितना ही काम आता है। हर आने वाले अभियान के पेज पर ज़रूरी सामान और बची हुई संख्या दी होती है, इसलिए वहीं से शुरू करें।

## पैक करने से पहले

- **सूची वाला सामान दें।** एक किट में बैग हो और दूसरी में न हो, तो बच्चों को पता चलता है।
- स्कूल का सामान, साबुन और खाना **नया ही दें**।
- **पुराने कपड़े और कंबल** धुले, सूखे और ऐसे हों जो आप किसी दोस्त को दे सकें।
- **खाने की तारीख देखें।** खराब होने में कम से कम तीन महीने बाकी हों।

## क्या न दें

खुला हुआ खाना, दवाइयाँ, टूटे खिलौने और बिजली का सामान। हम जाँच नहीं सकते कि ये सुरक्षित हैं, इसलिए बाँट नहीं सकते।

## छोड़ने आएँ या पिकअप

अभियान के पेज पर सामान देने का वादा करें और ड्रॉप-ऑफ़ या पिकअप चुनें। हम WhatsApp पर जानकारी भेजेंगे। योजना बदले तो बता दें, ताकि कोई और वह कमी पूरी कर सके।`,
      mr: `योग्य वस्तू पैशांइतक्याच उपयोगी असतात. प्रत्येक आगामी मोहिमेच्या पानावर लागणाऱ्या वस्तू आणि उरलेली संख्या दिलेली असते, म्हणून तिथूनच सुरुवात करा.

## पॅक करण्यापूर्वी

- **यादीतील वस्तू द्या.** एका किटमध्ये दप्तर आहे आणि दुसऱ्यात नाही, हे मुलांच्या लक्षात येते.
- शालेय साहित्य, साबण आणि अन्नपदार्थ **नवीनच द्या**.
- **वापरलेले कपडे आणि ब्लँकेट** धुतलेले, कोरडे आणि मित्राला देता येतील असे असावेत.
- **अन्नपदार्थांची तारीख पाहा.** मुदत संपायला किमान तीन महिने बाकी असावेत.

## काय देऊ नये

उघडलेले अन्नपदार्थ, औषधे, तुटलेली खेळणी आणि विजेच्या वस्तू. त्या सुरक्षित आहेत का हे आम्ही तपासू शकत नाही, म्हणून वाटू शकत नाही.

## आणून देणे किंवा पिकअप

मोहिमेच्या पानावर वस्तू देण्याचे ठरवा आणि ड्रॉप-ऑफ किंवा पिकअप निवडा. आम्ही WhatsApp वर माहिती पाठवू. योजना बदलल्यास कळवा, म्हणजे दुसरे कोणी ती कमतरता भरू शकेल.`,
    },
  },
];
