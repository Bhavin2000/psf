import type { Text } from "../content/types";

/** Technical limits. Everything the team can change lives in `defaultSite` below and in /admin/settings. */
export const config = {
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  minDonation: 100,
  maxDonation: 500000,
} as const;

export type Site = {
  name: string;
  initials: string;
  regNo: string;
  /** Off removes every 80G claim, PAN field and 80G number from the site. */
  has80G: boolean;
  no80G: string;
  pan: string;
  addressLine: string;
  city: string;
  /** Where you work, for page titles and Google: "Nallasopara and Virar". Empty leaves it out. */
  areas: Text;
  /** Full links to your Instagram, Facebook, YouTube… pages */
  social: string[];
  /** The code from Google Search Console, "HTML tag" method */
  googleVerification: string;
  phone: string;
  email: string;
  /** Country code + number, digits only. Empty hides the WhatsApp buttons. */
  whatsapp: string;
  /** The "Embed a map" address from Google Maps */
  mapEmbedUrl: string;
  salariesPaid: number;
  /** Replaces the "Up next" bar at the top of every page */
  announcement: Text;
  announcementLink: string;
  heroPhoto: string;
  teamPhoto: string;
  aboutTitle: Text;
  aboutIntro: Text;
  team: { name: string; role: Text; bio: Text; photo: string }[];
  documents: { title: Text; note: string; href: string; only80G?: boolean }[];
  policyUpdated: string;
  /** Shows the "sample text" warning on the privacy page */
  policyIsDraft: boolean;
  policy: { title: Text; body: Text }[];
};

/**
 * Starting values. Once the team saves /admin/settings, the database wins.
 * Empty values are simply not shown: the site never displays a made-up number or claim. /admin lists what is missing.
 */
export const defaultSite: Site = {
  name: "Our NGO",
  initials: "NG",
  regNo: "",
  has80G: false,
  no80G: "",
  pan: "",
  addressLine: "",
  city: "",
  areas: { en: "" },
  social: [],
  googleVerification: "",
  phone: "",
  email: "",
  whatsapp: "",
  mapEmbedUrl: "",
  salariesPaid: 0,
  announcement: { en: "" },
  announcementLink: "",
  heroPhoto: "/illustrations/drive.webp",
  teamPhoto: "/illustrations/team.webp",
  aboutTitle: {"en": "Neighbours helping neighbours", "hi": "पड़ोसी, पड़ोसियों के साथ", "mr": "शेजारी, शेजाऱ्यांसाठी"},
  aboutIntro: {
    en: "We bring neighbours together to help other neighbours. We run small, practical drives, and after each one we show what came in, what we bought and who it reached.",
    hi: "हम पड़ोसियों को पड़ोसियों की मदद के लिए साथ लाते हैं। हम छोटे और काम के अभियान चलाते हैं और हर अभियान के बाद दिखाते हैं कि कितना मिला, क्या खरीदा और किस तक पहुँचा।",
    mr: "शेजाऱ्यांना मदत करण्यासाठी आम्ही शेजाऱ्यांना एकत्र आणतो. आम्ही छोट्या, उपयोगी मोहिमा राबवतो आणि प्रत्येक मोहिमेनंतर किती मिळाले, काय घेतले आणि कोणापर्यंत पोहोचले ते दाखवतो.",
  },
  team: [],
  documents: [
    { title: {"en": "Trust registration certificate", "hi": "ट्रस्ट पंजीकरण प्रमाणपत्र", "mr": "ट्रस्ट नोंदणी प्रमाणपत्र"}, note: "", href: "" },
    { title: {"en": "12A certificate", "hi": "12A प्रमाणपत्र", "mr": "12A प्रमाणपत्र"}, note: "", href: "" },
    { title: {"en": "80G certificate", "hi": "80G प्रमाणपत्र", "mr": "80G प्रमाणपत्र"}, note: "", href: "", only80G: true },
    { title: {"en": "Yearly summary", "hi": "वार्षिक सारांश", "mr": "वार्षिक सारांश"}, note: "", href: "" },
  ],
  policyUpdated: "23 Dec 2026",
  policyIsDraft: false,
  policy: [
    { title: {"en": "What we collect", "hi": "हम क्या लेते हैं", "mr": "आम्ही काय घेतो"}, body: {"en": "Your name, email, WhatsApp number (if you give it), PAN and address (only if you give them for a tax receipt), the amount you give and any message you write.", "hi": "आपका नाम, ईमेल, WhatsApp नंबर (अगर आप दें), PAN और पता (केवल अगर आप टैक्स रसीद के लिए दें), आपकी दी राशि और आपका लिखा संदेश।", "mr": "तुमचे नाव, ईमेल, WhatsApp नंबर (दिल्यास), PAN आणि पत्ता (फक्त कर पावतीसाठी दिल्यास), तुम्ही दिलेली रक्कम आणि लिहिलेला संदेश."} },
    { title: {"en": "How we use it", "hi": "हम इसका क्या करते हैं", "mr": "आम्ही त्याचा वापर कसा करतो"}, body: {"en": "To send your receipt, show your donation in your account, and tell you how the drive went. We never sell your details.", "hi": "रसीद भेजने, आपके खाते में दान दिखाने और अभियान कैसा रहा यह बताने के लिए। हम आपकी जानकारी कभी नहीं बेचते।", "mr": "पावती पाठवण्यासाठी, तुमच्या खात्यात देणगी दाखवण्यासाठी आणि मोहीम कशी झाली ते सांगण्यासाठी. आम्ही तुमची माहिती कधीही विकत नाही."} },
    {
      title: { en: "Visitor statistics", hi: "विज़िटर के आँकड़े", mr: "भेटींची आकडेवारी" },
      body: {
        en: "We count how often each page is opened, without knowing who opened it. If you allow it, we also remember which pages the same visitor opens, so we can improve the site. We use our own tool: nothing goes to Google, Facebook or advertisers, and we never store your IP address. We keep this for 90 days. You can say no, change your mind, or delete it from your account.",
        hi: "कौन-सा पेज कितनी बार खुला, यह हम बिना यह जाने गिनते हैं कि उसे किसने खोला। आप अनुमति दें तो हम यह भी याद रखते हैं कि एक ही विज़िटर ने कौन-से पेज देखे, ताकि साइट बेहतर हो। यह हमारा अपना टूल है: Google, Facebook या विज्ञापनदाताओं को कुछ नहीं जाता और हम आपका IP पता नहीं रखते। यह 90 दिन रखा जाता है। आप मना कर सकते हैं, निर्णय बदल सकते हैं या अपने खाते से इसे मिटा सकते हैं।",
        mr: "कोणते पान किती वेळा उघडले हे ते कोणी उघडले हे न जाणता आम्ही मोजतो. तुम्ही परवानगी दिल्यास साइट सुधारण्यासाठी एकाच व्यक्तीने कोणती पाने पाहिली हेही लक्षात ठेवतो. हे आमचे स्वतःचे साधन आहे: Google, Facebook किंवा जाहिरातदारांकडे काहीही जात नाही आणि आम्ही तुमचा IP पत्ता साठवत नाही. ही नोंद 90 दिवस ठेवली जाते. तुम्ही नकार देऊ शकता, निर्णय बदलू शकता किंवा खात्यातून ती हटवू शकता.",
      },
    },
    { title: {"en": "Your name on events", "hi": "अभियानों पर आपका नाम", "mr": "मोहिमांवर तुमचे नाव"}, body: {"en": "If you choose \"Show my name\", we show your first name and last initial with your city. Amounts are never shown. You can switch to anonymous any time from your account.", "hi": "\"मेरा नाम दिखाएँ\" चुनने पर हम आपका पहला नाम, उपनाम का पहला अक्षर और शहर दिखाते हैं। राशि कभी नहीं दिखती। आप अपने खाते से कभी भी गुमनाम हो सकते हैं।", "mr": "\"माझे नाव दाखवा\" निवडल्यास आम्ही तुमचे पहिले नाव, आडनावाचे पहिले अक्षर आणि शहर दाखवतो. रक्कम कधीही दिसत नाही. खात्यातून कधीही निनावी होता येते."} },
    { title: {"en": "Payments", "hi": "भुगतान", "mr": "पेमेंट"}, body: {"en": "Payments are handled by Razorpay. We don't see or store your card or UPI details.", "hi": "भुगतान Razorpay संभालता है। हम आपके कार्ड या UPI की जानकारी न देखते हैं न रखते हैं।", "mr": "पेमेंट Razorpay हाताळते. आम्ही तुमच्या कार्ड किंवा UPI ची माहिती पाहत किंवा साठवत नाही."} },
    { title: {"en": "Refunds", "hi": "रिफ़ंड", "mr": "परतावा"}, body: {"en": "If you donated by mistake or were charged twice, email us within 7 days with your donation ID and we'll refund it to the same account within 7–10 working days.", "hi": "गलती से दान हुआ या दो बार पैसे कटे तो 7 दिनों में दान ID के साथ ईमेल करें। हम 7–10 कार्य दिवसों में उसी खाते में लौटाएँगे।", "mr": "चुकून देणगी दिली किंवा दोनदा पैसे कापले गेले तर 7 दिवसांत देणगी ID सह ईमेल करा. आम्ही 7–10 कामकाजाच्या दिवसांत त्याच खात्यात परत करू."} },
  ],
};

/** The drawings that come with the site, until you upload real photos. */
export const isDrawing = (src: string | null) => !!src?.startsWith("/illustrations/");

/** Until the real name is saved, Google and the checklist in /admin treat it as missing. */
export const hasName = (site: Site) => site.name !== defaultSite.name && !site.name.includes("[");

export type Gift = { amount: number; key: "g300" | "g1000" | "g5000" };
export const gifts: Gift[] = [
  { amount: 300, key: "g300" },
  { amount: 1000, key: "g1000" },
  { amount: 5000, key: "g5000" },
];
