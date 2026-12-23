import type { NgoEvent } from "./types";

export type PollContent = {
  id: string;
  question: { en: string; hi?: string; mr?: string };
  /** YYYY-MM-DD, last day to vote */
  closesOn: string;
  options: { key: string; label: { en: string; hi?: string; mr?: string }; offlineVotes: number }[];
};

// STARTER DRIVES: drafts, so visitors never see them. Open one in /admin, fill in the real date, place and
// numbers, then set its status to Upcoming.

const draft = { status: "draft" as const, peopleHelped: 0, highlights: [], cover: null, photos: [], bills: [], expenses: [], offline: { raised: 0, donors: 0, volunteers: 0, itemGivers: 0, people: { donors: [], volunteers: [], items: [] } } };

export const events: NgoEvent[] = [
  {
    ...draft, slug: "school-kit-drive", date: "2027-06-06", place: "Virar",
    title: { en: "School Kit Drive", hi: "स्कूल किट अभियान", mr: "स्कूल किट मोहीम" },
    summary: { en: "Notebooks, pens and a school bag for children starting a new school year.", hi: "नया स्कूल साल शुरू कर रहे बच्चों के लिए कॉपियाँ, पेन और स्कूल बैग।", mr: "नवीन शालेय वर्ष सुरू करणाऱ्या मुलांसाठी वह्या, पेन आणि दप्तर." },
    story: {
      en: "The start of a school year is expensive for families, all at once. We want to give each child a kit with notebooks, a pencil box and a bag, so that they start on the same footing as everyone else in class.\n\nYou can help with money, by giving items from the list, or by packing kits with us. After the drive you will find the photos, the expenses and the bills on this page.",
      hi: "स्कूल साल की शुरुआत में परिवारों पर एक साथ बहुत खर्च आता है। हम हर बच्चे को कॉपियाँ, पेंसिल बॉक्स और बैग की किट देना चाहते हैं, ताकि वह कक्षा में बाकी बच्चों के बराबर शुरुआत कर सके।\n\nआप पैसे देकर, सूची में से सामान देकर या हमारे साथ किट पैक करके मदद कर सकते हैं। अभियान के बाद फ़ोटो, खर्च और बिल इसी पेज पर मिलेंगे।",
      mr: "शालेय वर्षाच्या सुरुवातीला कुटुंबांवर एकाच वेळी मोठा खर्च येतो. प्रत्येक मुलाला वह्या, कंपास पेटी आणि दप्तराचे किट द्यायचे आहे, म्हणजे ते वर्गातील इतरांबरोबरीने सुरुवात करू शकेल.\n\nतुम्ही पैसे देऊन, यादीतील वस्तू देऊन किंवा आमच्यासोबत किट पॅक करून मदत करू शकता. मोहिमेनंतर फोटो, खर्च आणि बिले याच पानावर मिळतील.",
    },
    audience: { en: "for school children", hi: "स्कूली बच्चों के लिए", mr: "शाळकरी मुलांसाठी" }, coverAlt: "School kits packed for the drive",
    goal: 0, startTime: "09:00", endTime: "13:00", halfEndTime: "11:00", volunteerSpots: 0, roles: ["pack", "hand", "photo", "crowd"],
    items: [
      { key: "notebooks", name: { en: "Notebooks", hi: "कॉपियाँ", mr: "वह्या" }, needed: 0, alreadyPledged: 0 },
      { key: "pencil-boxes", name: { en: "Pencil boxes", hi: "पेंसिल बॉक्स", mr: "कंपास पेट्या" }, needed: 0, alreadyPledged: 0 },
      { key: "school-bags", name: { en: "School bags", hi: "स्कूल बैग", mr: "दप्तरे" }, needed: 0, alreadyPledged: 0 },
    ],
  },
  {
    ...draft, slug: "ration-kit-drive", date: "2027-03-14", place: "Nallasopara",
    title: { en: "Ration Kit Drive", hi: "राशन किट अभियान", mr: "रेशन किट मोहीम" },
    summary: { en: "Rice, dal, oil and other basics for families going through a hard month.", hi: "मुश्किल महीने से गुज़र रहे परिवारों के लिए चावल, दाल, तेल और ज़रूरी सामान।", mr: "कठीण महिन्यातून जाणाऱ्या कुटुंबांसाठी तांदूळ, डाळ, तेल आणि गरजेच्या वस्तू." },
    story: {
      en: "When work stops, food is the first thing families cut. Each kit holds rice, dal, oil, sugar, tea and soap for one household.\n\nWe buy in bulk so that more of each rupee goes into the kits. After the drive we share the photos, the expenses and the bills on this page.",
      hi: "काम रुकने पर परिवार सबसे पहले खाने में कटौती करते हैं। हर किट में एक घर के लिए चावल, दाल, तेल, चीनी, चाय और साबुन होता है।\n\nहम थोक में खरीदते हैं ताकि हर रुपये का ज़्यादा हिस्सा किट में जाए। अभियान के बाद फ़ोटो, खर्च और बिल इसी पेज पर देते हैं।",
      mr: "काम थांबले की कुटुंबे सर्वात आधी जेवणात काटकसर करतात. प्रत्येक किटमध्ये एका घरासाठी तांदूळ, डाळ, तेल, साखर, चहा आणि साबण असतो.\n\nप्रत्येक रुपयाचा अधिक भाग किटमध्ये जावा म्हणून आम्ही घाऊक खरेदी करतो. मोहिमेनंतर फोटो, खर्च आणि बिले याच पानावर देतो.",
    },
    audience: { en: "for families in need", hi: "ज़रूरतमंद परिवारों के लिए", mr: "गरजू कुटुंबांसाठी" }, coverAlt: "Ration kits ready to hand out",
    goal: 0, startTime: "09:00", endTime: "13:00", halfEndTime: "11:00", volunteerSpots: 0, roles: ["pack", "hand", "photo", "crowd"],
    items: [
      { key: "rice", name: { en: "Rice (5 kg)", hi: "चावल (5 किलो)", mr: "तांदूळ (5 किलो)" }, needed: 0, alreadyPledged: 0 },
      { key: "dal", name: { en: "Dal (1 kg)", hi: "दाल (1 किलो)", mr: "डाळ (1 किलो)" }, needed: 0, alreadyPledged: 0 },
      { key: "oil", name: { en: "Cooking oil (1 litre)", hi: "खाने का तेल (1 लीटर)", mr: "खाद्यतेल (1 लिटर)" }, needed: 0, alreadyPledged: 0 },
    ],
  },
];

export const activePoll: PollContent | null = null;
