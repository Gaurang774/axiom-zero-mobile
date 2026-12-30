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
  voiceIdleTitle: string;
  voiceIdleSubtitle: string;
  voiceRecordBtn: string;
  voiceRecordingLabel: string;
  voiceStopBtn: string;
  voiceReadyTitle: string;
  voicePlayAria: string;
  voicePauseAria: string;
  voiceDeleteAria: string;
  voiceReRecordBtn: string;
  voiceLocalOnlyNote: string;
  voiceRetainedAfterFailureNote: string;
  voiceRetainedAfterSuccessNote: string;
  voiceOrUploadLabel: string;
  voiceReplaceAudioLabel: string;
  voiceRetranscribeBtn: string;
  voiceRetranscribeConfirmTitle: string;
  voiceRetranscribeConfirmDesc: string;
  voiceRetranscribeConfirmBtn: string;
  voiceKeepEditedTranscriptBtn: string;
  voiceChooseAudioLabel: string;
  voiceFileHelper: string;
  voiceTranscribeBtn: string;
  voiceTranscribingLabel: string;
  voiceCancelBtn: string;
  voiceRetryBtn: string;
  voiceMicRationaleTitle: string;
  voiceMicRationaleDesc: string;
  voiceAllowMicBtn: string;
  voiceMicDeniedTitle: string;
  voiceMicDeniedDesc: string;
  voiceMicPermDeniedDesc: string;
  voiceOpenSettingsBtn: string;
  voiceMicUnavailableErr: string;
  voiceEmptyErr: string;
  voiceInterruptedNote: string;
  voiceMaxDurationNote: string;
  voiceUnsupportedFileErr: string;
  voiceTooLargeFileErr: string;
  voiceTranscribeOfflineErr: string;
  voiceTranscribeTimeoutErr: string;
  voiceTranscribeUnavailableErr: string;
  voiceTranscribeIncompleteErr: string;
  voiceTranscribeRateLimitErr: string;
  voiceTranscribeFailedErr: string;
  voiceTranscriptHeading: string;
  voiceTranscriptLabel: string;
  voiceDetectedLangLabel: string;
  voiceNormalizedLabel: string;
  voiceUseTranscriptBtn: string;
  voiceReplaceDialogTitle: string;
  voiceReplaceDialogDesc: string;
  voiceReplaceConfirmBtn: string;
  voiceKeepTypedBtn: string;
  voiceDraftAppliedNote: string;
  voiceNoAutoSubmitNote: string;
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
  voiceIdleTitle: 'Speak your complaint',
  voiceIdleSubtitle: 'Up to 2 minutes. Press Record to start.',
  voiceRecordBtn: 'Record',
  voiceRecordingLabel: 'Recording...',
  voiceStopBtn: 'Stop',
  voiceReadyTitle: 'Voice note ready',
  voicePlayAria: 'Play recording',
  voicePauseAria: 'Pause recording',
  voiceDeleteAria: 'Delete recording',
  voiceReRecordBtn: 'Record again',
  voiceLocalOnlyNote: 'Saved temporarily on this device until you tap Transcribe.',
  voiceRetainedAfterFailureNote: 'Your recording is still saved on this device so you can retry safely.',
  voiceRetainedAfterSuccessNote: 'Audio stays temporarily on this device until you discard or replace it.',
  voiceOrUploadLabel: 'Or upload an audio file',
  voiceReplaceAudioLabel: 'Replace with another audio file',
  voiceRetranscribeBtn: 'Transcribe again',
  voiceRetranscribeConfirmTitle: 'Discard your transcript edits?',
  voiceRetranscribeConfirmDesc: 'You edited the recognized text. Transcribing again will replace those edits.',
  voiceRetranscribeConfirmBtn: 'Transcribe again',
  voiceKeepEditedTranscriptBtn: 'Keep my edits',
  voiceChooseAudioLabel: 'Choose audio file',
  voiceFileHelper: 'MP3, M4A, WAV, OGG, or WebM · max\u00A010\u00A0MB',
  voiceTranscribeBtn: 'Transcribe voice note',
  voiceTranscribingLabel: 'Transcribing your voice note...',
  voiceCancelBtn: 'Cancel',
  voiceRetryBtn: 'Retry safely',
  voiceMicRationaleTitle: 'Microphone access needed',
  voiceMicRationaleDesc: 'AXIOM ZERO uses your microphone only while you record a complaint.',
  voiceAllowMicBtn: 'Allow microphone',
  voiceMicDeniedTitle: 'Microphone access denied',
  voiceMicDeniedDesc: 'Allow microphone access to record, or upload an audio file or type your complaint.',
  voiceMicPermDeniedDesc: 'Microphone permission is turned off in Settings. Open Settings to enable it, or type your complaint.',
  voiceOpenSettingsBtn: 'Open Settings',
  voiceMicUnavailableErr: 'Microphone is unavailable right now. You can upload an audio file or type instead.',
  voiceEmptyErr: 'The recording was empty or too short. Please try again.',
  voiceInterruptedNote: 'Recording stopped automatically because the app paused or was interrupted.',
  voiceMaxDurationNote: 'Maximum 2-minute recording limit reached. You can review and transcribe it now.',
  voiceUnsupportedFileErr: 'Unsupported audio format. Please choose MP3, M4A, WAV, OGG, or WebM.',
  voiceTooLargeFileErr: 'This audio file is larger than 10 MB. Please choose a smaller file.',
  voiceTranscribeOfflineErr: 'You are offline. Your recording is kept on this device so you can retry when connected.',
  voiceTranscribeTimeoutErr: 'Transcription took too long. Your recording is safe — please retry.',
  voiceTranscribeUnavailableErr: 'Voice transcription is currently unavailable on the server. You can keep your recording or type your complaint.',
  voiceTranscribeIncompleteErr: 'The voice note was unclear or too long. Please record a shorter note or type your complaint.',
  voiceTranscribeRateLimitErr: 'Too many requests right now. Please wait a moment and try again.',
  voiceTranscribeFailedErr: 'Could not transcribe right now. Your recording is kept safely on this device.',
  voiceTranscriptHeading: 'Review transcript',
  voiceTranscriptLabel: 'Recognized complaint text',
  voiceDetectedLangLabel: 'Detected language',
  voiceNormalizedLabel: 'English summary',
  voiceUseTranscriptBtn: 'Use this text in complaint',
  voiceReplaceDialogTitle: 'Replace typed complaint?',
  voiceReplaceDialogDesc: 'You already typed text in this complaint. Replace it with this transcript, or keep what you typed?',
  voiceReplaceConfirmBtn: 'Replace with transcript',
  voiceKeepTypedBtn: 'Keep my typed text',
  voiceDraftAppliedNote: 'Transcript copied to your complaint text. You can edit it anytime before continuing.',
  voiceNoAutoSubmitNote: 'Nothing is submitted automatically. You review your text before sending.',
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
  voiceIdleTitle: 'तुमची तक्रार बोला',
  voiceIdleSubtitle: 'कमाल २ मिनिटे. सुरू करण्यासाठी रेकॉर्ड दाबा.',
  voiceRecordBtn: 'रेकॉर्ड',
  voiceRecordingLabel: 'रेकॉर्डिंग सुरू आहे...',
  voiceStopBtn: 'थांबवा',
  voiceReadyTitle: 'आवाज संदेश तयार आहे',
  voicePlayAria: 'रेकॉर्डिंग ऐका',
  voicePauseAria: 'रेकॉर्डिंग थांबवा',
  voiceDeleteAria: 'रेकॉर्डिंग हटवा',
  voiceReRecordBtn: 'पुन्हा रेकॉर्ड करा',
  voiceLocalOnlyNote: 'तुम्ही ट्रान्सक्राइब दाबेपर्यंत हा संदेश फक्त या उपकरणावर तात्पुरता जतन राहतो.',
  voiceRetainedAfterFailureNote: 'पुन्हा प्रयत्न करण्यासाठी तुमचे रेकॉर्डिंग या उपकरणावर अजून सुरक्षित आहे.',
  voiceRetainedAfterSuccessNote: 'तुम्ही हटवेपर्यंत किंवा बदलेपर्यंत ऑडिओ या उपकरणावर तात्पुरता राहतो.',
  voiceOrUploadLabel: 'किंवा ऑडिओ फाइल निवडा',
  voiceReplaceAudioLabel: 'दुसऱ्या ऑडिओ फाइलने बदला',
  voiceRetranscribeBtn: 'पुन्हा रूपांतरित करा',
  voiceRetranscribeConfirmTitle: 'मजकुरातील बदल काढायचे का?',
  voiceRetranscribeConfirmDesc: 'तुम्ही ओळखलेला मजकूर बदलला आहे. पुन्हा रूपांतरण केल्यास तुमचे बदल जातील.',
  voiceRetranscribeConfirmBtn: 'पुन्हा रूपांतरित करा',
  voiceKeepEditedTranscriptBtn: 'माझे बदल ठेवा',
  voiceChooseAudioLabel: 'ऑडिओ फाइल निवडा',
  voiceFileHelper: 'MP3, M4A, WAV, OGG किंवा WebM · कमाल\u00A010\u00A0MB',
  voiceTranscribeBtn: 'आवाज मजकुरात रूपांतरित करा',
  voiceTranscribingLabel: 'तुमच्या आवाजाचे मजकुरात रूपांतर सुरू आहे...',
  voiceCancelBtn: 'रद्द करा',
  voiceRetryBtn: 'सुरक्षितपणे पुन्हा प्रयत्न करा',
  voiceMicRationaleTitle: 'मायक्रोफोन परवानगी आवश्यक आहे',
  voiceMicRationaleDesc: 'तुम्ही तक्रार रेकॉर्ड करत असतानाच AXIOM ZERO मायक्रोफोन वापरते.',
  voiceAllowMicBtn: 'मायक्रोफोन परवानगी द्या',
  voiceMicDeniedTitle: 'मायक्रोफोन परवानगी नाकारली',
  voiceMicDeniedDesc: 'रेकॉर्ड करण्यासाठी परवानगी द्या, किंवा ऑडिओ फाइल निवडा अथवा तक्रार लिहा.',
  voiceMicPermDeniedDesc: 'सेटिंग्जमध्ये मायक्रोफोन परवानगी बंद आहे. सुरू करण्यासाठी सेटिंग्ज उघडा किंवा तक्रार लिहा.',
  voiceOpenSettingsBtn: 'सेटिंग्ज उघडा',
  voiceMicUnavailableErr: 'मायक्रोफोन सध्या उपलब्ध नाही. ऑडिओ फाइल निवडा किंवा तक्रार लिहा.',
  voiceEmptyErr: 'रेकॉर्डिंग रिकामे किंवा खूप लहान होते. कृपया पुन्हा प्रयत्न करा.',
  voiceInterruptedNote: 'अॅप थांबल्याने किंवा व्यत्यय आल्याने रेकॉर्डिंग आपोआप थांबले.',
  voiceMaxDurationNote: 'कमाल २ मिनिटांची मर्यादा पूर्ण झाली. आता तुम्ही ते ऐकून मजकुरात रूपांतरित करू शकता.',
  voiceUnsupportedFileErr: 'असमर्थित ऑडिओ प्रकार. कृपया MP3, M4A, WAV, OGG किंवा WebM निवडा.',
  voiceTooLargeFileErr: 'ही ऑडिओ फाइल 10 MB पेक्षा मोठी आहे. कृपया लहान फाइल निवडा.',
  voiceTranscribeOfflineErr: 'इंटरनेट नाही. कनेक्शन आल्यावर पुन्हा प्रयत्न करण्यासाठी तुमचे रेकॉर्डिंग सुरक्षित आहे.',
  voiceTranscribeTimeoutErr: 'रूपांतरणास जास्त वेळ लागला. तुमचे रेकॉर्डिंग सुरक्षित आहे — कृपया पुन्हा प्रयत्न करा.',
  voiceTranscribeUnavailableErr: 'सर्व्हरवर आवाज रूपांतरण सध्या उपलब्ध नाही. रेकॉर्डिंग ठेवा किंवा तक्रार लिहा.',
  voiceTranscribeIncompleteErr: 'ध्वनी संदेश अस्पष्ट किंवा खूप मोठा होता. कृपया लहान संदेश रेकॉर्ड करा किंवा लिहा.',
  voiceTranscribeRateLimitErr: 'सध्या खूप विनंत्या आल्या आहेत. थोडा वेळ थांबून पुन्हा प्रयत्न करा.',
  voiceTranscribeFailedErr: 'सध्या रूपांतरण करता आले नाही. तुमचे रेकॉर्डिंग या उपकरणावर सुरक्षित आहे.',
  voiceTranscriptHeading: 'मजकूर तपासा',
  voiceTranscriptLabel: 'ओळखलेला तक्रार मजकूर',
  voiceDetectedLangLabel: 'ओळखलेली भाषा',
  voiceNormalizedLabel: 'इंग्रजी सारांश',
  voiceUseTranscriptBtn: 'हा मजकूर तक्रारीत वापरा',
  voiceReplaceDialogTitle: 'लिहिलेला मजकूर बदलायचा का?',
  voiceReplaceDialogDesc: 'तुम्ही आधीच मजकूर लिहिला आहे. तो या रूपांतरित मजकुराने बदलायचा की आधीचाच ठेवायचा?',
  voiceReplaceConfirmBtn: 'नवीन मजकूर वापरा',
  voiceKeepTypedBtn: 'माझा लिहिलेला मजकूर ठेवा',
  voiceDraftAppliedNote: 'हा मजकूर तक्रारीत जोडला आहे. पुढे जाण्यापूर्वी तुम्ही तो बदलू शकता.',
  voiceNoAutoSubmitNote: 'कोणतीही तक्रार आपोआप पाठवली जात नाही. तुम्ही तपासूनच पुढे जाल.',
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
  voiceIdleTitle: 'अपनी शिकायत बोलें',
  voiceIdleSubtitle: 'अधिकतम २ मिनट। शुरू करने के लिए रिकॉर्ड दबाएं।',
  voiceRecordBtn: 'रिकॉर्ड',
  voiceRecordingLabel: 'रिकॉर्डिंग जारी है...',
  voiceStopBtn: 'रोकें',
  voiceReadyTitle: 'वॉइस नोट तैयार है',
  voicePlayAria: 'रिकॉर्डिंग सुनें',
  voicePauseAria: 'रिकॉर्डिंग रोकें',
  voiceDeleteAria: 'रिकॉर्डिंग हटाएं',
  voiceReRecordBtn: 'फिर से रिकॉर्ड करें',
  voiceLocalOnlyNote: 'जब तक आप ट्रांसक्राइब नहीं दबाते, यह रिकॉर्डिंग केवल इस डिवाइस पर अस्थायी रूप से रहती है।',
  voiceRetainedAfterFailureNote: 'दोबारा कोशिश के लिए आपकी रिकॉर्डिंग इस डिवाइस पर अभी सुरक्षित है।',
  voiceRetainedAfterSuccessNote: 'हटाने या बदलने तक ऑडियो इस डिवाइस पर अस्थायी रूप से रहता है।',
  voiceOrUploadLabel: 'या ऑडियो फ़ाइल चुनें',
  voiceReplaceAudioLabel: 'दूसरी ऑडियो फ़ाइल चुनें',
  voiceRetranscribeBtn: 'फिर से ट्रांसक्राइब करें',
  voiceRetranscribeConfirmTitle: 'अपने सुधार हटाएं?',
  voiceRetranscribeConfirmDesc: 'आपने पहचाना गया पाठ सुधारा है। दोबारा ट्रांसक्राइब करने से वे सुधार बदल जाएंगे।',
  voiceRetranscribeConfirmBtn: 'फिर से ट्रांसक्राइब करें',
  voiceKeepEditedTranscriptBtn: 'मेरे सुधार रखें',
  voiceChooseAudioLabel: 'ऑडियो फ़ाइल चुनें',
  voiceFileHelper: 'MP3, M4A, WAV, OGG, या WebM · अधिकतम\u00A010\u00A0MB',
  voiceTranscribeBtn: 'आवाज़ को पाठ में बदलें',
  voiceTranscribingLabel: 'आपकी आवाज़ को पाठ में बदला जा रहा है...',
  voiceCancelBtn: 'रद्द करें',
  voiceRetryBtn: 'सुरक्षित रूप से पुनः प्रयास करें',
  voiceMicRationaleTitle: 'माइक्रोफ़ोन अनुमति आवश्यक है',
  voiceMicRationaleDesc: 'AXIOM ZERO केवल शिकायत रिकॉर्ड करते समय माइक्रोफ़ोन का उपयोग करता है।',
  voiceAllowMicBtn: 'माइक्रोफ़ोन की अनुमति दें',
  voiceMicDeniedTitle: 'माइक्रोफ़ोन अनुमति अस्वीकृत',
  voiceMicDeniedDesc: 'रिकॉर्ड करने के लिए अनुमति दें, या ऑडियो फ़ाइल चुनें अथवा लिखें।',
  voiceMicPermDeniedDesc: 'सेटिंग्स में माइक्रोफ़ोन अनुमति बंद है। चालू करने के लिए सेटिंग्स खोलें या शिकायत लिखें।',
  voiceOpenSettingsBtn: 'सेटिंग्स खोलें',
  voiceMicUnavailableErr: 'माइक्रोफ़ोन अभी उपलब्ध नहीं है। ऑडियो फ़ाइल चुनें या लिखकर शिकायत दर्ज करें।',
  voiceEmptyErr: 'रिकॉर्डिंग खाली या बहुत छोटी थी। कृपया फिर से प्रयास करें।',
  voiceInterruptedNote: 'ऐप रुकने या बाधा आने से रिकॉर्डिंग अपने आप बंद हो गई।',
  voiceMaxDurationNote: 'अधिकतम २ मिनट की सीमा पूरी हुई। अब आप इसे सुनकर पाठ में बदल सकते हैं।',
  voiceUnsupportedFileErr: 'असमर्थित ऑडियो प्रकार। कृपया MP3, M4A, WAV, OGG, या WebM चुनें।',
  voiceTooLargeFileErr: 'यह ऑडियो फ़ाइल 10 MB से बड़ी है। कृपया छोटी फ़ाइल चुनें।',
  voiceTranscribeOfflineErr: 'इंटरनेट नहीं है। कनेक्शन आने पर पुनः प्रयास के लिए रिकॉर्डिंग सुरक्षित है।',
  voiceTranscribeTimeoutErr: 'रूपांतरण में अधिक समय लगा। आपकी रिकॉर्डिंग सुरक्षित है — कृपया फिर से प्रयास करें।',
  voiceTranscribeUnavailableErr: 'सर्वर पर आवाज़ रूपांतरण अभी उपलब्ध नहीं है। रिकॉर्डिंग रखें या लिखें।',
  voiceTranscribeIncompleteErr: 'वॉइस नोट अस्पष्ट या बहुत लंबा था। कृपया छोटा नोट रिकॉर्ड करें या लिखें।',
  voiceTranscribeRateLimitErr: 'अभी बहुत अनुरोध आ रहे हैं। कृपया थोड़ी देर बाद प्रयास करें।',
  voiceTranscribeFailedErr: 'अभी रूपांतरण नहीं हो सका। आपकी रिकॉर्डिंग इस डिवाइस पर सुरक्षित है।',
  voiceTranscriptHeading: 'पाठ जांचें',
  voiceTranscriptLabel: 'पहचाना गया शिकायत पाठ',
  voiceDetectedLangLabel: 'पहचानी गई भाषा',
  voiceNormalizedLabel: 'अंग्रेज़ी सारांश',
  voiceUseTranscriptBtn: 'यह पाठ शिकायत में उपयोग करें',
  voiceReplaceDialogTitle: 'लिखा हुआ पाठ बदलें?',
  voiceReplaceDialogDesc: 'आप पहले ही पाठ लिख चुके हैं। क्या इसे नए पाठ से बदलना चाहते हैं या पुराना रखना चाहते हैं?',
  voiceReplaceConfirmBtn: 'नया पाठ रखें',
  voiceKeepTypedBtn: 'मेरा लिखा पाठ रखें',
  voiceDraftAppliedNote: 'पाठ आपकी शिकायत में जोड़ दिया गया है। आगे बढ़ने से पहले आप इसे बदल सकते हैं।',
  voiceNoAutoSubmitNote: 'कोई भी शिकायत अपने आप भेजी नहीं जाती। आप जांचकर ही आगे बढ़ेंगे।',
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
