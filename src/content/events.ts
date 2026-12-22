import type { NgoEvent, Person } from "./types";

// SAMPLE CONTENT: every name, number and date below is a placeholder from the design. Replace with your real drives.

const donors: Person[] = [
  { name: "Priya M.", sub: "Vasai" },
  { name: "Amit K.", sub: "Nallasopara" },
  { name: "", sub: "" },
  { name: "Sneha P.", sub: "Mumbai" },
  { name: "Vikram D.", sub: "Thane" },
  { name: "Neha R.", sub: "Virar" },
  { name: "Farhan A.", sub: "Vasai" },
];
const volunteers: Person[] = [
  { name: "Neha R.", sub: "pack" },
  { name: "Amit K.", sub: "hand" },
  { name: "Farhan A.", sub: "photo" },
  { name: "Kavya J.", sub: "hand" },
  { name: "Om T.", sub: "crowd" },
];

export const events: NgoEvent[] = [
  {
    slug: "school-kit-drive",
    status: "upcoming",
    title: { en: "School Kit Drive", hi: "स्कूल किट अभियान", mr: "स्कूल किट मोहीम" },
    date: "2027-01-10",
    place: "Nallasopara",
    summary: {
      en: "Notebooks, bags and stationery for 120 children.",
      hi: "120 बच्चों के लिए कॉपियाँ, बैग और स्टेशनरी।",
      mr: "120 मुलांसाठी वह्या, दप्तरे आणि स्टेशनरी.",
    },
    story: {
      en: "Every child at [School name] starts the new term with notebooks, a pencil box and a bag. You can help with money, items or your time.",
      hi: "[School name] का हर बच्चा नया सत्र कॉपियों, पेंसिल बॉक्स और बैग के साथ शुरू करे। आप पैसे, सामान या समय देकर मदद कर सकते हैं।",
      mr: "[School name] मधील प्रत्येक मूल नवीन सत्र वह्या, कंपास पेटी आणि दप्तरासह सुरू करेल. तुम्ही पैसे, वस्तू किंवा वेळ देऊन मदत करू शकता.",
    },
    peopleHelped: 0,
    audience: { en: "for 120 children", hi: "120 बच्चों के लिए", mr: "120 मुलांसाठी" },
    cover: null,
    coverAlt: "School Kit Drive photo",
    photos: [],
    bills: [],
    expenses: [],
    goal: 40000,
    venue: "[Venue], Nallasopara",
    startTime: "08:00",
    endTime: "13:00",
    halfEndTime: "10:30",
    dropOffBy: "2027-01-08",
    dropOffAddress: "[drop-off address]",
    pickupArea: "Virar–Nallasopara",
    volunteerSpots: 25,
    roles: ["pack", "hand", "photo", "crowd"],
    items: [
      { key: "notebooks", name: { en: "Notebooks", hi: "कॉपियाँ", mr: "वह्या" }, needed: 120, alreadyPledged: 68 },
      { key: "pencil-boxes", name: { en: "Pencil boxes", hi: "पेंसिल बॉक्स", mr: "कंपास पेट्या" }, needed: 120, alreadyPledged: 40 },
      { key: "school-bags", name: { en: "School bags", hi: "स्कूल बैग", mr: "दप्तरे" }, needed: 60, alreadyPledged: 15 },
    ],
    offline: {
      raised: 12400,
      donors: 18,
      volunteers: 14,
      itemGivers: 9,
      people: {
        donors,
        volunteers,
        items: [
          { name: "Vikram D.", sub: "20 notebooks" },
          { name: "Priya M.", sub: "15 pencil boxes" },
          { name: "", sub: "5 school bags" },
          { name: "Sneha P.", sub: "12 notebooks" },
        ],
      },
    },
  },
  {
    slug: "diwali-ration-drive",
    status: "completed",
    title: { en: "Diwali Ration Drive", hi: "दिवाली राशन अभियान", mr: "दिवाळी रेशन मोहीम" },
    date: "2026-12-14",
    place: "Virar East",
    summary: {
      en: "80 families got a month's ration kit before Diwali.",
      hi: "80 परिवारों को दिवाली से पहले एक महीने की राशन किट मिली।",
      mr: "80 कुटुंबांना दिवाळीपूर्वी महिनाभराचे रेशन किट मिळाले.",
    },
    story: {
      en: "Before Diwali we packed rice, dal, oil, sugar and soap into 80 kits and handed them to families who lost work this year. Volunteers from Virar and Vasai helped sort, pack and deliver.",
      hi: "दिवाली से पहले हमने चावल, दाल, तेल, चीनी और साबुन की 80 किट बनाईं और उन परिवारों को दीं जिनका इस साल काम छूट गया। विरार और वसई के स्वयंसेवकों ने छाँटने, पैक करने और पहुँचाने में मदद की।",
      mr: "दिवाळीपूर्वी आम्ही तांदूळ, डाळ, तेल, साखर आणि साबण यांची 80 किट्स तयार करून या वर्षी काम गमावलेल्या कुटुंबांना दिली. विरार आणि वसईच्या स्वयंसेवकांनी निवड, पॅकिंग आणि वाटपात मदत केली.",
    },
    peopleHelped: 320,
    audience: { en: "80 families helped", hi: "80 परिवारों की मदद", mr: "80 कुटुंबांना मदत" },
    highlights: [
      { value: { en: "80" }, label: { en: "families helped", hi: "परिवारों की मदद", mr: "कुटुंबांना मदत" } },
      { value: { en: "1 month", hi: "1 महीना", mr: "1 महिना" }, label: { en: "of rations each", hi: "का राशन हर परिवार को", mr: "चे रेशन प्रत्येकाला" } },
    ],
    cover: null,
    coverAlt: "Diwali drive photo",
    photos: [null, null, null, null, null, null],
    bills: [null, null, null],
    expenses: [
      { label: { en: "Ration items (80 kits)", hi: "राशन सामान (80 किट)", mr: "रेशन साहित्य (80 किट्स)" }, amount: 24000 },
      { label: { en: "Transport", hi: "परिवहन", mr: "वाहतूक" }, amount: 3500 },
      { label: { en: "Bags & packing", hi: "बैग और पैकिंग", mr: "पिशव्या आणि पॅकिंग" }, amount: 3000 },
    ],
    billsSharedOn: "2026-12-16",
    offline: {
      raised: 32000,
      donors: 42,
      volunteers: 25,
      itemGivers: 9,
      people: {
        donors,
        volunteers,
        items: [
          { name: "Vikram D.", sub: "10 kg rice" },
          { name: "Priya M.", sub: "15 soap bars" },
          { name: "", sub: "5 L cooking oil" },
          { name: "Sneha P.", sub: "8 kg dal" },
          { name: "Om T.", sub: "20 kg sugar" },
        ],
      },
    },
  },
  {
    slug: "monsoon-relief",
    status: "completed",
    title: { en: "Monsoon Relief", hi: "मानसून राहत", mr: "पावसाळी मदत" },
    date: "2026-08-18",
    place: "Vasai",
    summary: {
      en: "Tarpaulins, dry food and medicines for 45 flooded homes.",
      hi: "बाढ़ से प्रभावित 45 घरों के लिए तिरपाल, सूखा भोजन और दवाइयाँ।",
      mr: "पूरग्रस्त 45 घरांसाठी ताडपत्री, सुका शिधा आणि औषधे.",
    },
    story: { en: "[Sample] When water entered homes in Vasai, we reached 45 families with tarpaulins, dry food and basic medicines within two days." },
    peopleHelped: 180,
    audience: { en: "45 flooded homes helped", hi: "45 बाढ़ प्रभावित घरों की मदद", mr: "45 पूरग्रस्त घरांना मदत" },
    highlights: [
      { value: { en: "45" }, label: { en: "homes helped", hi: "घरों की मदद", mr: "घरांना मदत" } },
      { value: { en: "2 days", hi: "2 दिन", mr: "2 दिवस" }, label: { en: "to reach everyone", hi: "में सब तक पहुँचे", mr: "मध्ये सर्वांपर्यंत" } },
    ],
    cover: null,
    coverAlt: "Monsoon relief photo",
    photos: [null, null, null, null],
    bills: [null, null],
    expenses: [
      { label: { en: "Tarpaulins", hi: "तिरपाल", mr: "ताडपत्री" }, amount: 9000 },
      { label: { en: "Dry food", hi: "सूखा भोजन", mr: "सुका शिधा" }, amount: 8500 },
      { label: { en: "Medicines", hi: "दवाइयाँ", mr: "औषधे" }, amount: 3500 },
    ],
    billsSharedOn: "2026-08-22",
    offline: { raised: 21000, donors: 29, volunteers: 18, itemGivers: 4, people: { donors: donors.slice(0, 5), volunteers: volunteers.slice(0, 4), items: [{ name: "Om T.", sub: "6 tarpaulins" }] } },
  },
  {
    slug: "blanket-drive",
    status: "completed",
    title: { en: "Blanket Drive", hi: "कंबल अभियान", mr: "ब्लँकेट मोहीम" },
    date: "2026-01-22",
    place: "Nallasopara",
    summary: {
      en: "150 blankets handed out at night to people sleeping outside.",
      hi: "रात में बाहर सोने वाले लोगों को 150 कंबल बाँटे गए।",
      mr: "रात्री बाहेर झोपणाऱ्या लोकांना 150 ब्लँकेट वाटली.",
    },
    story: { en: "[Sample] Over two cold nights, twelve volunteers walked the station area and handed 150 blankets to people sleeping outside." },
    peopleHelped: 150,
    audience: { en: "150 people helped", hi: "150 लोगों की मदद", mr: "150 लोकांना मदत" },
    highlights: [
      { value: { en: "150" }, label: { en: "blankets given", hi: "कंबल दिए", mr: "ब्लँकेट दिली" } },
      { value: { en: "2 nights", hi: "2 रातें", mr: "2 रात्री" }, label: { en: "on the street", hi: "सड़क पर", mr: "रस्त्यावर" } },
    ],
    cover: null,
    coverAlt: "Blanket drive photo",
    photos: [null, null, null, null],
    bills: [null],
    expenses: [
      { label: { en: "Blankets (150)", hi: "कंबल (150)", mr: "ब्लँकेट (150)" }, amount: 16500 },
      { label: { en: "Transport", hi: "परिवहन", mr: "वाहतूक" }, amount: 1300 },
    ],
    billsSharedOn: "2026-01-25",
    offline: { raised: 18500, donors: 24, volunteers: 12, itemGivers: 2, people: { donors: donors.slice(1, 6), volunteers: volunteers.slice(0, 3), items: [{ name: "Neha R.", sub: "10 blankets" }] } },
  },
  {
    slug: "summer-water-drive",
    status: "completed",
    title: { en: "Summer Water Drive", hi: "ग्रीष्म जल अभियान", mr: "उन्हाळी पाणी मोहीम" },
    date: "2025-05-12",
    place: "Virar West",
    summary: {
      en: "Water coolers and ORS packets for 6 street stalls and a bus stop.",
      hi: "6 ठेलों और एक बस स्टॉप के लिए वाटर कूलर और ORS पैकेट।",
      mr: "6 स्टॉल्स आणि एका बस थांब्यासाठी वॉटर कूलर आणि ORS पाकिटे.",
    },
    story: { en: "[Sample] Through the hottest three weeks of May we kept seven water points running and handed out ORS packets to anyone who needed them." },
    peopleHelped: 400,
    audience: { en: "7 water points run", hi: "7 जल केंद्र चलाए", mr: "7 पाणी केंद्रे चालवली" },
    cover: null,
    coverAlt: "Water drive photo",
    photos: [null, null],
    bills: [null, null],
    expenses: [
      { label: { en: "Water coolers", hi: "वाटर कूलर", mr: "वॉटर कूलर" }, amount: 9800 },
      { label: { en: "Water & ORS", hi: "पानी और ORS", mr: "पाणी आणि ORS" }, amount: 3800 },
    ],
    billsSharedOn: "2025-05-20",
    offline: { raised: 14000, donors: 19, volunteers: 10, itemGivers: 0, people: { donors: donors.slice(0, 4), volunteers: volunteers.slice(0, 2), items: [] } },
  },
  {
    slug: "book-drive",
    status: "completed",
    title: { en: "Book Drive", hi: "पुस्तक अभियान", mr: "पुस्तक मोहीम" },
    date: "2025-02-16",
    place: "Virar East",
    summary: { en: "A reading corner with 200 books for a community classroom.", hi: "सामुदायिक कक्षा के लिए 200 किताबों का रीडिंग कॉर्नर।", mr: "सामुदायिक वर्गासाठी 200 पुस्तकांचा वाचन कोपरा." },
    story: { en: "[Sample] We collected story books in three languages and set up a reading corner that 60 children now use every week." },
    peopleHelped: 60,
    audience: { en: "60 children helped", hi: "60 बच्चों की मदद", mr: "60 मुलांना मदत" },
    cover: null,
    coverAlt: "Book drive photo",
    photos: [null, null],
    bills: [null],
    expenses: [{ label: { en: "Books & shelves", hi: "किताबें और अलमारी", mr: "पुस्तके आणि कपाटे" }, amount: 7600 }],
    billsSharedOn: "2025-02-20",
    offline: { raised: 8000, donors: 11, volunteers: 6, itemGivers: 5, people: { donors: donors.slice(0, 3), volunteers: volunteers.slice(0, 2), items: [{ name: "Sneha P.", sub: "30 story books" }] } },
  },
];

export type PollContent = {
  id: string;
  question: { en: string; hi?: string; mr?: string };
  /** YYYY-MM-DD, last day to vote */
  closesOn: string;
  options: { key: string; label: { en: string; hi?: string; mr?: string }; offlineVotes: number }[];
};

export const activePoll: PollContent | null = {
  id: "priya-birthday",
  question: {
    en: "Priya M. wants to celebrate her birthday (12 Feb) with a drive. Which cause should it support?",
    hi: "प्रिया एम. अपना जन्मदिन (12 फ़रवरी) एक अभियान के साथ मनाना चाहती हैं। यह किस काम के लिए हो?",
    mr: "प्रिया एम. यांना आपला वाढदिवस (12 फेब्रुवारी) मोहिमेसह साजरा करायचा आहे. ती कोणत्या कामासाठी असावी?",
  },
  closesOn: "2027-01-05",
  options: [
    { key: "food", label: { en: "Food / ration kits", hi: "खाना / राशन किट", mr: "अन्न / रेशन किट" }, offlineVotes: 41 },
    { key: "school", label: { en: "School kits", hi: "स्कूल किट", mr: "स्कूल किट" }, offlineVotes: 27 },
    { key: "blanket", label: { en: "Blankets", hi: "कंबल", mr: "ब्लँकेट" }, offlineVotes: 18 },
  ],
};
