import type { Text } from "./types";

export const faqTopics = ["money", "items", "vol", "trust", "cele"] as const;
export type FaqTopic = (typeof faqTopics)[number];
export type Faq = { topic: FaqTopic; q: Text; a: Text; needs80G?: boolean };

export const faqs: Faq[] = [
  {
    topic: "money", needs80G: true,
    q: { en: "Is my donation tax-deductible?", hi: "क्या मेरे दान पर टैक्स छूट मिलती है?", mr: "माझ्या देणगीवर कर सवलत मिळते का?" },
    a: {
      en: "Yes. We are registered under 80G, so you can claim a deduction. Add your PAN and address when donating so we can include them on your receipt.",
      hi: "हाँ। हम 80G के तहत पंजीकृत हैं, इसलिए आप छूट ले सकते हैं। दान करते समय अपना PAN और पता दें ताकि वे रसीद पर आ सकें।",
      mr: "हो. आम्ही 80G अंतर्गत नोंदणीकृत आहोत, त्यामुळे तुम्ही सवलत घेऊ शकता. देणगी देताना PAN आणि पत्ता द्या म्हणजे ते पावतीवर येतील.",
    },
  },
  {
    topic: "money", needs80G: true,
    q: { en: "How do I get my 80G receipt?", hi: "मुझे 80G रसीद कैसे मिलेगी?", mr: "मला 80G पावती कशी मिळेल?" },
    a: {
      en: "It is emailed to you after payment. You can also download all receipts for a financial year from My donations.",
      hi: "भुगतान के बाद ईमेल से मिलती है। आप पूरे वित्तीय वर्ष की रसीदें 'मेरे दान' से भी डाउनलोड कर सकते हैं।",
      mr: "पेमेंटनंतर ती ईमेलने येते. संपूर्ण आर्थिक वर्षाच्या पावत्या 'माझ्या देणग्या' मधूनही डाउनलोड करता येतात.",
    },
  },
  {
    topic: "money",
    q: { en: "Can I donate without an account?", hi: "क्या मैं बिना खाते के दान कर सकता/सकती हूँ?", mr: "खात्याशिवाय देणगी देता येते का?" },
    a: {
      en: "Yes. Later, log in with the same email and your past donations will appear in your account.",
      hi: "हाँ। बाद में उसी ईमेल से लॉग इन करें और आपके पिछले दान खाते में दिखेंगे।",
      mr: "हो. नंतर त्याच ईमेलने लॉग इन करा आणि तुमच्या आधीच्या देणग्या खात्यात दिसतील.",
    },
  },
  {
    topic: "money",
    q: { en: "What happens to a donation with no drive chosen?", hi: "अगर मैं कोई अभियान न चुनूँ तो दान का क्या होता है?", mr: "मी मोहीम निवडली नाही तर देणगीचे काय होते?" },
    a: {
      en: "It goes into the general fund, which we use for the drive that needs it most. You still get a receipt.",
      hi: "वह सामान्य निधि में जाता है, जिसे हम सबसे ज़रूरी अभियान में लगाते हैं। रसीद आपको फिर भी मिलती है।",
      mr: "ती सर्वसाधारण निधीत जाते आणि सर्वात जास्त गरज असलेल्या मोहिमेसाठी वापरली जाते. पावती तुम्हाला तरीही मिळते.",
    },
  },
  {
    topic: "items",
    q: { en: "What items can I give?", hi: "मैं कौन-सा सामान दे सकता/सकती हूँ?", mr: "मी कोणत्या वस्तू देऊ शकतो/शकते?" },
    a: {
      en: "Each upcoming drive lists the items it needs and how many are still needed. We only accept those items, so nothing goes to waste.",
      hi: "हर आने वाले अभियान में ज़रूरी सामान और बची हुई संख्या दी होती है। हम वही सामान लेते हैं ताकि कुछ बेकार न जाए।",
      mr: "प्रत्येक आगामी मोहिमेत लागणाऱ्या वस्तू आणि उरलेली संख्या दिलेली असते. काहीही वाया जाऊ नये म्हणून आम्ही त्याच वस्तू घेतो.",
    },
  },
  {
    topic: "items",
    q: { en: "Do you pick up items?", hi: "क्या आप सामान लेने आते हैं?", mr: "तुम्ही वस्तू घ्यायला येता का?" },
    a: {
      en: "Often, yes. If a drive offers pickup, its page shows the area. Choose pickup when pledging and we will WhatsApp you a time.",
      hi: "अक्सर, हाँ। अभियान में पिकअप हो तो उसके पेज पर इलाका लिखा होता है। सामान देते समय पिकअप चुनें, हम WhatsApp पर समय बताएँगे।",
      mr: "बहुतेक वेळा, हो. मोहिमेत पिकअप असेल तर तिच्या पानावर परिसर दिलेला असतो. वस्तू देताना पिकअप निवडा, आम्ही WhatsApp वर वेळ कळवू.",
    },
  },
  {
    topic: "vol",
    q: { en: "Do I need experience to volunteer?", hi: "क्या स्वयंसेवा के लिए अनुभव चाहिए?", mr: "स्वयंसेवेसाठी अनुभव लागतो का?" },
    a: {
      en: "No. We explain everything on the day. Under 18, please come with a parent or guardian.",
      hi: "नहीं। उसी दिन हम सब समझाते हैं। 18 साल से कम उम्र हो तो माता-पिता या अभिभावक के साथ आएँ।",
      mr: "नाही. त्या दिवशी आम्ही सर्व समजावतो. 18 वर्षांखालील असाल तर पालकांसोबत या.",
    },
  },
  {
    topic: "trust",
    q: { en: "How do I know my money is used well?", hi: "मुझे कैसे पता चले कि मेरा पैसा सही जगह लगा?", mr: "माझे पैसे योग्य ठिकाणी वापरले जातात हे कसे कळेल?" },
    a: {
      en: "Every completed drive shows photos, the full expense list and photos of bills. You can also track your own donation step by step.",
      hi: "हर पूरे अभियान में फ़ोटो, खर्च की पूरी सूची और बिल की फ़ोटो होती हैं। आप अपने दान को भी कदम-दर-कदम देख सकते हैं।",
      mr: "प्रत्येक पूर्ण मोहिमेत फोटो, खर्चाची संपूर्ण यादी आणि बिलांचे फोटो असतात. तुमची देणगीही टप्प्याटप्प्याने पाहता येते.",
    },
  },
  {
    topic: "cele",
    q: { en: "How does Celebrate with a cause work?", hi: "'नेक काम के साथ जश्न' कैसे काम करता है?", mr: "'सत्कार्यासह साजरा करा' कसे चालते?" },
    a: {
      en: "Send a request with your occasion and the cause you like. We review it in 2–3 days, may run a short poll to pick the cause, then publish it as a drive your friends can support.",
      hi: "अपने अवसर और पसंद के काम के साथ अनुरोध भेजें। हम 2–3 दिन में देखते हैं, ज़रूरत हो तो छोटा मतदान कराते हैं, फिर उसे अभियान के रूप में प्रकाशित करते हैं।",
      mr: "तुमचा प्रसंग आणि आवडते कार्य यासह विनंती पाठवा. आम्ही 2–3 दिवसांत पाहतो, गरज असल्यास छोटे मतदान घेतो आणि मग ती मोहीम म्हणून प्रकाशित करतो.",
    },
  },
];
