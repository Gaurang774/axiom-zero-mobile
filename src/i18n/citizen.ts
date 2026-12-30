import type { SupportedLanguage } from '../components/ui/LanguageSelector';

export type InterfaceLanguage = 'en' | 'mr' | 'hi';

export interface CitizenStrings {
  appName: string;
  navHome: string;
  navNewComplaint: string;
  navMyTickets: string;
  navMore: string;
  heroTitleStart: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  speakCta: string;
  typeCta: string;
  trackTitle: string;
  trackSubtitle: string;
  recentActivity: string;
  viewAll: string;
  privacyLine: string;
  offlineTitle: string;
  offlineMessage: string;
  offlineMessageMemory: string;
  emptyTicketsTitle: string;
  emptyTicketsDesc: string;
  emptyTicketsAction: string;
  composeTitle: string;
  complaintLangLabel: string;
  mixedLangLabel: string;
  tabVoice: string;
  tabText: string;
  voiceComingSoonTitle: string;
  voiceComingSoonDesc: string;
  switchToText: string;
  descriptionLabel: string;
  descriptionPlaceholder: string;
  descriptionEmptyError: string;
  descriptionTooLongError: string;
  areaLabel: string;
  areaPlaceholder: string;
  continueBtn: string;
  draftReadyTitle: string;
  draftReadyMessage: string;
  draftSavedSecurely: string;
  draftMemoryOnlyNote: string;
  clearDraftBtn: string;
  discardTitle: string;
  discardDesc: string;
  discardConfirm: string;
  continueEditing: string;
  saveAndLeave: string;
  ticketsTitle: string;
  ticketsInfoNote: string;
  loadingTickets: string;
  ticketLoadErrorTitle: string;
  ticketLoadErrorMsg: string;
  partialTicketLoadMsg: string;
  retryBtn: string;
  moreTitle: string;
  appLangLabel: string;
  appLangHelper: string;
  storageSecureLabel: string;
  storageMemoryTitle: string;
  storageMemoryDesc: string;
  officerPortalTitle: string;
  officerPortalDesc: string;
  privacyCardTitle: string;
  privacyCardDesc: string;
  backLabel: string;
  closeLabel: string;
  langSheetTitle: string;
  expectedResolutionPrefix: string;
  manualReviewLabel: string;
}

const EN: CitizenStrings = {
  appName: 'AXIOM ZERO',
  navHome: 'Home',
  navNewComplaint: 'New Complaint',
  navMyTickets: 'My Tickets',
  navMore: 'More',
  heroTitleStart: 'Your Voice.',
  heroTitleHighlight: 'Our Priority.',
  heroSubtitle: 'Report a civic issue quickly and track updates on this device.',
  speakCta: 'Speak your complaint',
  typeCta: 'Type your complaint',
  trackTitle: 'Track a complaint',
  trackSubtitle: 'View saved complaints on this device',
  recentActivity: 'Recent activity',
  viewAll: 'View all',
  privacyLine: 'Text and voice notes are screened for personal information before processing.',
  offlineTitle: 'You are offline',
  offlineMessage: 'Your typed draft is saved securely on this device until you reconnect.',
  offlineMessageMemory: 'Your typed draft stays on this screen while the app remains open.',
  emptyTicketsTitle: 'No complaints saved yet',
  emptyTicketsDesc: 'Complaints submitted from this device will appear here for easy tracking.',
  emptyTicketsAction: 'New Complaint',
  composeTitle: 'New Complaint',
  complaintLangLabel: 'Complaint language',
  mixedLangLabel: 'Mixed',
  tabVoice: 'Voice',
  tabText: 'Text',
  voiceComingSoonTitle: 'Voice recording is unavailable right now',
  voiceComingSoonDesc:
    'Live microphone recording and audio upload will be available soon. You can type your complaint now.',
  switchToText: 'Type your complaint',
  descriptionLabel: 'Describe your complaint',
  descriptionPlaceholder: 'Write what happened and where it is located.',
  descriptionEmptyError: 'Please enter a description of your complaint.',
  descriptionTooLongError: 'Please keep your complaint within 2000 characters.',
  areaLabel: 'Area or landmark (optional)',
  areaPlaceholder: 'e.g. Station Road, near Bus Stand',
  continueBtn: 'Continue',
  draftReadyTitle: 'Draft checked',
  draftReadyMessage:
    'Your text looks good. Draft review and final submission will be available soon. No complaint has been sent yet.',
  draftSavedSecurely: 'Draft saved securely on this device.',
  draftMemoryOnlyNote: 'Temporary mode: draft clears if the app is closed.',
  clearDraftBtn: 'Clear draft',
  discardTitle: 'Unsent complaint draft',
  discardDesc: 'You have not sent this complaint yet. Would you like to continue editing, keep the draft for later, or discard it?',
  discardConfirm: 'Discard draft',
  continueEditing: 'Continue editing',
  saveAndLeave: 'Keep draft & go back',
  ticketsTitle: 'My Tickets',
  ticketsInfoNote:
    'Showing complaints saved on this device. Additional ticket lookup and follow-up actions will be available soon.',
  loadingTickets: 'Loading saved complaints',
  ticketLoadErrorTitle: 'Could not refresh',
  ticketLoadErrorMsg: 'Could not refresh saved complaints. Check your connection and try again.',
  partialTicketLoadMsg: 'Some saved complaints could not be refreshed. Showing the latest available updates.',
  retryBtn: 'Retry safely',
  moreTitle: 'More',
  appLangLabel: 'App language',
  appLangHelper: 'Changes interface text. Complaint language can be chosen separately.',
  storageSecureLabel: 'Saved securely on this device.',
  storageMemoryTitle: 'Temporary memory mode',
  storageMemoryDesc:
    'Secure device storage is unavailable in this environment. Saved items clear when the app closes.',
  officerPortalTitle: 'Officer Portal',
  officerPortalDesc: 'Authorized officer tools are coming soon.',
  privacyCardTitle: 'Privacy & safety',
  privacyCardDesc:
    'Complaint details are screened for personal information before processing. Access tokens are never shown in logs.',
  backLabel: 'Go back',
  closeLabel: 'Close',
  langSheetTitle: 'App language',
  expectedResolutionPrefix: 'Expected resolution',
  manualReviewLabel: 'An officer will review your complaint',
};

const MR: CitizenStrings = {
  appName: 'AXIOM ZERO',
  navHome: 'मुख्यपृष्ठ',
  navNewComplaint: 'नवीन तक्रार',
  navMyTickets: 'माझ्या तक्रारी',
  navMore: 'अधिक',
  heroTitleStart: 'तुमचा आवाज.',
  heroTitleHighlight: 'आमचे प्राधान्य.',
  heroSubtitle: 'नागरी समस्या सहज नोंदवा आणि या उपकरणावर प्रगती पहा.',
  speakCta: 'तुमची तक्रार बोला',
  typeCta: 'तुमची तक्रार लिहा',
  trackTitle: 'तक्रार स्थिती पहा',
  trackSubtitle: 'या उपकरणावर जतन केलेल्या तक्रारी पहा',
  recentActivity: 'अलीकडील तक्रारी',
  viewAll: 'सर्व पहा',
  privacyLine: 'प्रक्रिया करण्यापूर्वी मजकूर आणि ध्वनी संदेशातील वैयक्तिक माहिती तपासली जाते.',
  offlineTitle: 'इंटरनेट कनेक्शन नाही',
  offlineMessage: 'तुमचा मसुदा कनेक्शन येईपर्यंत या उपकरणावर सुरक्षितपणे जतन राहील.',
  offlineMessageMemory: 'अॅप उघडे असेपर्यंत तुमचा मसुदा या स्क्रीनवर राहील.',
  emptyTicketsTitle: 'अजून कोणतीही तक्रार जतन नाही',
  emptyTicketsDesc: 'या उपकरणावरून नोंदवलेल्या तक्रारी येथे दिसतील.',
  emptyTicketsAction: 'नवीन तक्रार',
  composeTitle: 'नवीन तक्रार',
  complaintLangLabel: 'तक्रारीची भाषा',
  mixedLangLabel: 'मिश्र',
  tabVoice: 'आवाज',
  tabText: 'मजकूर',
  voiceComingSoonTitle: 'ध्वनी नोंदणी सध्या उपलब्ध नाही',
  voiceComingSoonDesc:
    'थेट मायक्रोफोन रेकॉर्डिंग आणि ऑडिओ अपलोड लवकरच उपलब्ध होईल. तुम्ही सध्या तक्रार लिहून नोंदवू शकता.',
  switchToText: 'मजकूर लिहा',
  descriptionLabel: 'तुमची तक्रार लिहा',
  descriptionPlaceholder: 'काय समस्या आहे आणि ती कुठे आहे ते लिहा.',
  descriptionEmptyError: 'कृपया तक्रारीचा तपशील लिहा.',
  descriptionTooLongError: 'कृपया तक्रार 2000 अक्षरांपेक्षा कमी ठेवा.',
  areaLabel: 'परिसर किंवा खूण (ऐच्छिक)',
  areaPlaceholder: 'उदा. स्टेशन रोड, बस स्थानकाजवळ',
  continueBtn: 'पुढे जा',
  draftReadyTitle: 'मसुदा तपासला आहे',
  draftReadyMessage:
    'तुमचा मजकूर तयार आहे. अंतिम तपासणी आणि सादरीकरण लवकरच उपलब्ध होईल. तक्रार अजून पाठवलेली नाही.',
  draftSavedSecurely: 'मसुदा या उपकरणावर सुरक्षितपणे जतन आहे.',
  draftMemoryOnlyNote: 'तात्पुरती स्थिती: अॅप बंद केल्यावर मसुदा साफ होईल.',
  clearDraftBtn: 'मसुदा साफ करा',
  discardTitle: 'अपाठवलेली तक्रार',
  discardDesc: 'तुम्ही ही तक्रार अजून पाठवलेली नाही. तुम्हाला लिहिणे सुरू ठेवायचे आहे, मसुदा जतन करायचा आहे की काढून टाकायचा आहे?',
  discardConfirm: 'काढून टाका',
  continueEditing: 'लिहिणे सुरू ठेवा',
  saveAndLeave: 'जतन करा आणि मागे जा',
  ticketsTitle: 'माझ्या तक्रारी',
  ticketsInfoNote:
    'या उपकरणावर जतन केलेल्या तक्रारी येथे दिसतात. अतिरिक्त शोध आणि पुढील कृती लवकरच उपलब्ध होतील.',
  loadingTickets: 'जतन केलेल्या तक्रारी आणत आहे',
  ticketLoadErrorTitle: 'अद्ययावत करता आले नाही',
  ticketLoadErrorMsg: 'तक्रारी अद्ययावत करता आल्या नाहीत. कृपया इंटरनेट तपासून पुन्हा प्रयत्न करा.',
  partialTicketLoadMsg: 'काही तक्रारी अद्ययावत करता आल्या नाहीत. उपलब्ध अद्यतने दाखवत आहोत.',
  retryBtn: 'सुरक्षितपणे पुन्हा प्रयत्न करा',
  moreTitle: 'अधिक',
  appLangLabel: 'अॅपची भाषा',
  appLangHelper: 'फक्त अॅपची भाषा बदलते. तक्रारीची भाषा वेगळी निवडता येते.',
  storageSecureLabel: 'या उपकरणावर सुरक्षितपणे जतन केले आहे.',
  storageMemoryTitle: 'तात्पुरती मेमरी स्थिती',
  storageMemoryDesc:
    'येथे सुरक्षित स्टोरेज उपलब्ध नाही. अॅप बंद केल्यावर जतन माहिती साफ होते.',
  officerPortalTitle: 'अधिकारी पोर्टल',
  officerPortalDesc: 'अधिकृत अधिकाऱ्यांची साधने लवकरच जोडली जातील.',
  privacyCardTitle: 'गोपनीयता आणि सुरक्षितता',
  privacyCardDesc:
    'प्रक्रिया करण्यापूर्वी वैयक्तिक माहिती तपासली जाते. अॅक्सेस टोकन्स लॉगमध्ये कधीही दाखवले जात नाहीत.',
  backLabel: 'मागे जा',
  closeLabel: 'बंद करा',
  langSheetTitle: 'अॅपची भाषा',
  expectedResolutionPrefix: 'अपेक्षित निराकरण',
  manualReviewLabel: 'अधिकारी तुमच्या तक्रारीची तपासणी करतील',
};

const HI: CitizenStrings = {
  appName: 'AXIOM ZERO',
  navHome: 'होम',
  navNewComplaint: 'नई शिकायत',
  navMyTickets: 'मेरी शिकायतें',
  navMore: 'अधिक',
  heroTitleStart: 'आपकी आवाज़.',
  heroTitleHighlight: 'हमारी प्राथमिकता.',
  heroSubtitle: 'नागरिक समस्या आसानी से दर्ज करें और इसी डिवाइस पर स्थिति देखें।',
  speakCta: 'अपनी शिकायत बोलें',
  typeCta: 'अपनी शिकायत लिखें',
  trackTitle: 'शिकायत की स्थिति देखें',
  trackSubtitle: 'इस डिवाइस पर सहेजी गई शिकायतें देखें',
  recentActivity: 'हाल की शिकायतें',
  viewAll: 'सभी देखें',
  privacyLine: 'प्रक्रिया से पहले पाठ और ऑडियो संदेशों से व्यक्तिगत जानकारी जांची जाती है।',
  offlineTitle: 'इंटरनेट कनेक्शन नहीं है',
  offlineMessage: 'आपका मसौदा कनेक्शन आने तक इस डिवाइस पर सुरक्षित रूप से सहेजा रहेगा।',
  offlineMessageMemory: 'ऐप खुला रहने तक आपका मसौदा इसी स्क्रीन पर रहेगा।',
  emptyTicketsTitle: 'अभी कोई शिकायत सहेजी नहीं गई है',
  emptyTicketsDesc: 'इस डिवाइस से दर्ज की गई शिकायतें यहाँ दिखाई देंगी।',
  emptyTicketsAction: 'नई शिकायत',
  composeTitle: 'नई शिकायत',
  complaintLangLabel: 'शिकायत की भाषा',
  mixedLangLabel: 'मिश्रित',
  tabVoice: 'आवाज़',
  tabText: 'लिखें',
  voiceComingSoonTitle: 'आवाज़ रिकॉर्डिंग अभी उपलब्ध नहीं है',
  voiceComingSoonDesc:
    'लाइव माइक्रोफ़ोन रिकॉर्डिंग और ऑडियो अपलोड जल्द उपलब्ध होगा। अभी आप लिखकर शिकायत दर्ज कर सकते हैं।',
  switchToText: 'शिकायत लिखें',
  descriptionLabel: 'अपनी शिकायत लिखें',
  descriptionPlaceholder: 'क्या समस्या है और कहाँ है, यहाँ लिखें।',
  descriptionEmptyError: 'कृपया अपनी शिकायत का विवरण लिखें।',
  descriptionTooLongError: 'कृपया शिकायत 2000 अक्षरों के भीतर रखें।',
  areaLabel: 'क्षेत्र या पहचान (वैकल्पिक)',
  areaPlaceholder: 'उदा. स्टेशन रोड, बस स्टैंड के पास',
  continueBtn: 'आगे बढ़ें',
  draftReadyTitle: 'मसौदा जांचा गया',
  draftReadyMessage:
    'आपका पाठ तैयार है। अंतिम समीक्षा और सबमिशन जल्द उपलब्ध होगा। अभी शिकायत भेजी नहीं गई है।',
  draftSavedSecurely: 'मसौदा इस डिवाइस पर सुरक्षित रूप से सहेजा गया है।',
  draftMemoryOnlyNote: 'अस्थायी मोड: ऐप बंद करने पर मसौदा हट जाएगा।',
  clearDraftBtn: 'मसौदा हटाएं',
  discardTitle: 'अभेजी शिकायत',
  discardDesc: 'आपने यह शिकायत अभी नहीं भेजी है। क्या आप लिखना जारी रखना चाहते हैं, इसे सहेजना चाहते हैं, या हटाना चाहते हैं?',
  discardConfirm: 'हटाएं',
  continueEditing: 'लिखना जारी रखें',
  saveAndLeave: 'सहेजें और पीछे जाएं',
  ticketsTitle: 'मेरी शिकायतें',
  ticketsInfoNote:
    'इस डिवाइस पर सहेजी गई शिकायतें दिखाई जा रही हैं। अतिरिक्त खोज और अगले कदम जल्द उपलब्ध होंगे।',
  loadingTickets: 'सहेजी गई शिकायतें लोड हो रही हैं',
  ticketLoadErrorTitle: 'अपडेट नहीं हो सका',
  ticketLoadErrorMsg: 'शिकायतें अपडेट नहीं हो सकीं। कृपया अपना कनेक्शन जांचें और फिर से प्रयास करें।',
  partialTicketLoadMsg: 'कुछ शिकायतें अपडेट नहीं हो सकीं। उपलब्ध ताज़ा जानकारी दिखाई जा रही है।',
  retryBtn: 'सुरक्षित रूप से पुनः प्रयास करें',
  moreTitle: 'अधिक',
  appLangLabel: 'ऐप की भाषा',
  appLangHelper: 'सिर्फ़ ऐप की भाषा बदलती है। शिकायत की भाषा अलग चुन सकते हैं।',
  storageSecureLabel: 'इस डिवाइस पर सुरक्षित रूप से सहेजा गया।',
  storageMemoryTitle: 'अस्थायी मेमोरी मोड',
  storageMemoryDesc:
    'इस परिवेश में सुरक्षित स्टोरेज उपलब्ध नहीं है। ऐप बंद होने पर सहेजी गई जानकारी हट जाती है।',
  officerPortalTitle: 'अधिकारी पोर्टल',
  officerPortalDesc: 'अधिकृत अधिकारियों के उपकरण जल्द जोड़े जाएंगे।',
  privacyCardTitle: 'गोपनीयता और सुरक्षा',
  privacyCardDesc:
    'प्रक्रिया से पहले व्यक्तिगत जानकारी जांची जाती है। एक्सेस टोकन कभी लॉग में नहीं दिखाए जाते।',
  backLabel: 'पीछे जाएं',
  closeLabel: 'बंद करें',
  langSheetTitle: 'ऐप की भाषा',
  expectedResolutionPrefix: 'अपेक्षित समाधान',
  manualReviewLabel: 'अधिकारी आपकी शिकायत की समीक्षा करेंगे',
};

const DICTS: Record<InterfaceLanguage, CitizenStrings> = {
  en: EN,
  mr: MR,
  hi: HI,
};

export function getCitizenStrings(lang: InterfaceLanguage): CitizenStrings {
  return DICTS[lang];
}

export function isInterfaceLanguage(val: string | null | undefined): val is InterfaceLanguage {
  return val === 'en' || val === 'mr' || val === 'hi';
}

export function getComplaintLanguageOptions(strings: CitizenStrings): Array<{
  code: SupportedLanguage;
  nativeLabel: string;
  englishLabel: string;
  available: boolean;
}> {
  return [
    { code: 'en', nativeLabel: 'English', englishLabel: 'English', available: true },
    { code: 'mr', nativeLabel: 'मराठी', englishLabel: 'Marathi', available: true },
    { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi', available: true },
    { code: 'mixed', nativeLabel: strings.mixedLangLabel, englishLabel: 'Mixed', available: true },
  ];
}

export const INTERFACE_LANGUAGE_OPTIONS = [
  { code: 'en' as const, nativeLabel: 'English' },
  { code: 'mr' as const, nativeLabel: 'मराठी' },
  { code: 'hi' as const, nativeLabel: 'हिन्दी' },
];
