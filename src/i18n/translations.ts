export type AppLanguage = 'en' | 'ta' | 'hi' | 'te' | 'ml' | 'kn';

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  en: 'English',
  ta: 'தமிழ் (Tamil)',
  hi: 'हिन्दी (Hindi)',
  te: 'తెలుగు (Telugu)',
  ml: 'മലയാളം (Malayalam)',
  kn: 'ಕನ್ನಡ (Kannada)',
};

export const SPEECH_LANG_CODES: Record<AppLanguage, string> = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  kn: 'kn-IN',
};

export const LANGUAGE_TO_APP_LANG: Record<string, AppLanguage> = {
  English: 'en',
  Tamil: 'ta',
  Hindi: 'hi',
  Telugu: 'te',
  Malayalam: 'ml',
  Kannada: 'kn',
};

export const TRANSLATIONS: Record<
  AppLanguage,
  {
    tagline: string;
    heroTitle1: string;
    heroTitle2: string;
    heroDesc: string;
    getStarted: string;
    signIn: string;
    exploreHow: string;
    understand: string;
    understandDesc: string;
    validate: string;
    validateDesc: string;
    collaborate: string;
    collaborateDesc: string;
    nav: {
      overview: string;
      projects: string;
      discover: string;
      analysis: string;
      clarifications: string;
      recommendations: string;
      blueprint: string;
      brief: string;
      deliverables: string;
      progress: string;
      messages: string;
      connections: string;
      notifications: string;
      settings: string;
      devProjects: string;
      devRequirements: string;
      devTasks: string;
      devAsk: string;
    };
    actions: {
      createProject: string;
      switchToDev: string;
      switchToClient: string;
      exit: string;
      welcome: string;
      speakNow: string;
      listening: string;
      approve: string;
      requestChanges: string;
    };
  }
> = {
  en: {
    tagline: 'From Ideas to Specifications.',
    heroTitle1: 'Turn Your Ideas Into Build-Ready',
    heroTitle2: 'Project Specifications.',
    heroDesc:
      'Describe your project in your own language. Let AI understand your vision, identify missing requirements, and transform your ideas into clear specifications, visual blueprints, and developer-ready project plans.',
    getStarted: 'Get Started',
    signIn: 'Sign In',
    exploreHow: 'Explore How It Works',
    understand: 'Understand',
    understandDesc: 'Extract confirmed, unclear, and missing requirements via text or voice.',
    validate: 'Validate',
    validateDesc: 'Catch conflicts, scope risks, and missing details before coding.',
    collaborate: 'Collaborate',
    collaborateDesc: 'Sync visual blueprints, deliverables, reviews, and tasks in real time.',
    nav: {
      overview: 'Overview',
      projects: 'My Projects',
      discover: 'Create / Submit Idea',
      analysis: 'Requirements',
      clarifications: 'AI Clarifications',
      recommendations: 'Recommendations',
      blueprint: 'Visual Blueprint',
      brief: 'Project Brief',
      deliverables: 'Visual Deliverables',
      progress: 'Milestones & Tasks',
      messages: 'Messages',
      connections: 'Team & Invitations',
      notifications: 'Notifications',
      settings: 'Profile & Settings',
      devProjects: 'My Projects',
      devRequirements: 'Requirements',
      devTasks: 'Task Management',
      devAsk: 'AI & Client Q&A',
    },
    actions: {
      createProject: 'Create New Project',
      switchToDev: 'Developer View',
      switchToClient: 'Client View',
      exit: 'Logout',
      welcome: 'Welcome',
      speakNow: 'Speak Input',
      listening: 'Listening...',
      approve: 'Approve',
      requestChanges: 'Request Changes',
    },
  },
  ta: {
    tagline: 'யோசனைகளிலிருந்து தெளிவான விவரக்குறிப்புகள் வரை.',
    heroTitle1: 'உங்கள் யோசனைகளை உருவாக்கத் தயாரான',
    heroTitle2: 'திட்ட விவரக்குறிப்புகளாக மாற்றுங்கள்.',
    heroDesc:
      'உங்கள் திட்டத்தை உங்கள் சொந்த மொழியில் விவரிக்கவும். AI உங்கள் நோக்கத்தை புரிந்து, விடுபட்ட தேவைகளை கண்டறிந்து, தெளிவான திட்ட வரைபடங்கள் மற்றும் டெவலப்பர் திட்டங்களாக மாற்றும்.',
    getStarted: 'தொடங்கவும்',
    signIn: 'உள்நுழைய',
    exploreHow: 'எப்படி செயல்படுகிறது',
    understand: 'புரிந்துகொள்',
    understandDesc: 'உரை அல்லது குரல் மூலம் தேவைகளை தானாக பிரித்தெடுக்கும்.',
    validate: 'சரிபார்',
    validateDesc: 'குறியீட்டுக்கு முன் முரண்பாடுகள் மற்றும் விடுபட்ட விவரங்களை கண்டறியும்.',
    collaborate: 'இணைந்து செயல்படு',
    collaborateDesc: 'காட்சி வெளியீடுகள், மதிப்பாய்வு மற்றும் பணிகளை உடனுக்குடன் கண்காணிக்கவும்.',
    nav: {
      overview: 'முகப்பு',
      projects: 'என் திட்டங்கள்',
      discover: 'திட்டம் உருவாக்கு',
      analysis: 'தேவைகள்',
      clarifications: 'AI தெளிவுபடுத்தல்',
      recommendations: 'பரிந்துரைகள்',
      blueprint: 'காட்சி வரைபடம்',
      brief: 'திட்ட சுருக்கம்',
      deliverables: 'காட்சி வெளியீடுகள்',
      progress: 'மைல்கற்கள் & பணிகள்',
      messages: 'செய்திகள்',
      connections: 'குழு & அழைப்புகள்',
      notifications: 'அறிவிப்புகள்',
      settings: 'சுயவிவரம் & அமைப்புகள்',
      devProjects: 'என் திட்டங்கள்',
      devRequirements: 'திட்ட தேவைகள்',
      devTasks: 'பணி மேலாண்மை',
      devAsk: 'கேள்விகள் & AI',
    },
    actions: {
      createProject: 'புதிய திட்டம் உருவாக்கு',
      switchToDev: 'டெவலப்பர் பார்வை',
      switchToClient: 'வாடிக்கையாளர் பார்வை',
      exit: 'வெளியேறு',
      welcome: 'நல்வரவு',
      speakNow: 'குரல் உள்ளீடு',
      listening: 'கேட்கிறது...',
      approve: 'ஒப்புதல் அளி',
      requestChanges: 'மாற்றங்கள் கோரு',
    },
  },
  hi: {
    tagline: 'विचारों से स्पष्ट प्रोजेक्ट स्पेसिफिकेशन तक।',
    heroTitle1: 'अपने विचारों को बदलें निर्माण-तैयार',
    heroTitle2: 'प्रोजेक्ट स्पेसिफिकेशन में।',
    heroDesc:
      'अपने प्रोजेक्ट को अपनी भाषा में समझाएं। AI आपके विज़न को समझता है, छूटी हुई आवश्यकताओं की पहचान करता है, और स्पष्ट ब्लूप्रिंट व डेवलपर-रेडी प्लान बनाता है।',
    getStarted: 'शुरू करें',
    signIn: 'साइन इन करें',
    exploreHow: 'यह कैसे काम करता है',
    understand: 'समझें',
    understandDesc: 'टेक्स्ट या आवाज़ के माध्यम से आवश्यकताओं को स्वचालित रूप से निकालें।',
    validate: 'सत्यापित करें',
    validateDesc: 'कोडिंग से पहले विरोधाभास और छूटे हुए विवरण पकड़ें।',
    collaborate: 'सहयोग करें',
    collaborateDesc: 'विजुअल डिलिवरेबल्स, रिव्यू और टास्क को रियल-टाइम में सिंक करें।',
    nav: {
      overview: 'ओवरव्यू',
      projects: 'मेरे प्रोजेक्ट्स',
      discover: 'नया प्रोजेक्ट / आइडिया',
      analysis: 'आवश्यकताएं',
      clarifications: 'AI स्पष्टीकरण',
      recommendations: 'सुझाव',
      blueprint: 'विजुअल ब्लूप्रिंट',
      brief: 'प्रोजेक्ट ब्रीफ',
      deliverables: 'विजुअल डिलिवरेबल्स',
      progress: 'माइलस्टोन और टास्क',
      messages: 'संदेश',
      connections: 'टीम और आमंत्रण',
      notifications: 'सूचनाएं',
      settings: 'प्रोफ़ाइल और सेटिंग्स',
      devProjects: 'मेरे प्रोजेक्ट्स',
      devRequirements: 'आवश्यकताएं',
      devTasks: 'टास्क प्रबंधन',
      devAsk: 'क्लाइंट प्रश्नोत्तर',
    },
    actions: {
      createProject: 'नया प्रोजेक्ट बनाएं',
      switchToDev: 'डेवलपर दृश्य',
      switchToClient: 'क्लाइंट दृश्य',
      exit: 'लॉग आउट',
      welcome: 'स्वागत है',
      speakNow: 'बोलकर लिखें',
      listening: 'सुन रहा है...',
      approve: 'स्वीकृत करें',
      requestChanges: 'बदलाव का अनुरोध करें',
    },
  },
  te: {
    tagline: 'ఆలోచనల నుండి స్పష్టమైన ప్రాజెక్ట్ స్పెసిఫికేషన్ల వరకు.',
    heroTitle1: 'మీ ఆలోచనలను నిర్మాణానికి సిద్ధమైన',
    heroTitle2: 'ప్రాజెక్ట్ స్పెసిఫికేషన్లుగా మార్చండి.',
    heroDesc:
      'మీ ప్రాజెక్ట్‌ను మీ స్వంత భాషలో వివరించండి. AI మీ దృష్టిని అర్థం చేసుకుని, లోపాలను గుర్తించి, స్పష్టమైన బ్లూప్రింట్ మరియు డెవలపర్ ప్రణాళికలను రూపొందిస్తుంది.',
    getStarted: 'ప్రారంభించండి',
    signIn: 'సైన్ ఇన్',
    exploreHow: 'ఎలా పనిచేస్తుంది',
    understand: 'అర్థం చేసుకోండి',
    understandDesc: 'టెక్స్ట్ లేదా వాయిస్ ద్వారా అవసరాలను స్వయంచాలకంగా వేరు చేస్తుంది.',
    validate: 'ధృవీకరించండి',
    validateDesc: 'కోడింగ్‌కు ముందే విభేదాలు మరియు లోపాలను గుర్తిస్తుంది.',
    collaborate: 'సహకరించండి',
    collaborateDesc: 'విజువల్ డెలివరబుల్స్, రివ్యూలు మరియు టాస్క్‌లను రియల్-టైమ్‌లో ట్రాక్ చేయండి.',
    nav: {
      overview: 'అవలోకనం',
      projects: 'నా ప్రాజెక్టులు',
      discover: 'కొత్త ప్రాజెక్ట్',
      analysis: 'అవసరాలు',
      clarifications: 'AI స్పష్టీకరణలు',
      recommendations: 'సిఫార్సులు',
      blueprint: 'విజువల్ బ్లూప్రింట్',
      brief: 'ప్రాజెక్ట్ బ్రీఫ్',
      deliverables: 'విజువల్ డెలివరబుల్స్',
      progress: 'మైలురాళ్ళు & టాస్క్‌లు',
      messages: 'సందేశాలు',
      connections: 'బృందం & ఆహ్వానాలు',
      notifications: 'నోటిఫికేషన్లు',
      settings: 'ప్రొఫైల్ & సెట్టింగ్స్',
      devProjects: 'నా ప్రాజెక్టులు',
      devRequirements: 'అవసరాలు',
      devTasks: 'టాస్క్ నిర్వహణ',
      devAsk: 'క్లయింట్ ప్రశ్నలు',
    },
    actions: {
      createProject: 'కొత్త ప్రాజెక్ట్ సృష్టించండి',
      switchToDev: 'డెవలపర్ వ్యూ',
      switchToClient: 'క్లయింట్ వ్యూ',
      exit: 'లాగ్ అవుట్',
      welcome: 'స్వాగతం',
      speakNow: 'వాయిస్ ఇన్‌పుట్',
      listening: 'వింటోంది...',
      approve: 'ఆమోదించు',
      requestChanges: 'మార్పులు కోరండి',
    },
  },
  ml: {
    tagline: 'ആശയങ്ങളിൽ നിന്ന് വ്യക്തമായ പ്രോജക്റ്റ് സ്പെസിഫിക്കേഷനുകളിലേക്ക്.',
    heroTitle1: 'നിങ്ങളുടെ ആശയങ്ങളെ നിർമ്മാണ സജ്ജമായ',
    heroTitle2: 'പ്രോജക്റ്റ് സ്പെസിഫിക്കേഷനുകളാക്കുക.',
    heroDesc:
      'നിങ്ങളുടെ പ്രോജക്റ്റ് സ്വന്തം ഭാഷയിൽ വിവരിക്കുക. AI നിങ്ങളുടെ കാഴ്ചപ്പാട് മനസ്സിലാക്കി, വിട്ടുപോയ ആവശ്യകതകൾ കണ്ടെത്തി, വ്യക്തമായ ബ്ലൂപ്രിന്റും ഡെവലപ്പർ പ്ലാനുകളും തയ്യാറാക്കുന്നു.',
    getStarted: 'ആരംഭിക്കുക',
    signIn: 'സൈൻ ഇൻ',
    exploreHow: 'എങ്ങനെ പ്രവർത്തിക്കുന്നു',
    understand: 'മനസ്സിലാക്കുക',
    understandDesc: 'ടെക്സ്റ്റിലൂടെയോ ശബ്ദത്തിലൂടെയോ ആവശ്യകതകൾ വേർതിരിക്കുന്നു.',
    validate: 'സാധൂകരിക്കുക',
    validateDesc: 'കോഡിംഗിന് മുമ്പ് വൈരുദ്ധ്യങ്ങൾ കണ്ടെത്തുന്നു.',
    collaborate: 'സഹകരിക്കുക',
    collaborateDesc: 'വിഷ്വൽ ഡെലിവറബിളുകളും റിവ്യൂകളും തത്സമയം ട്രാക്ക് ചെയ്യുക.',
    nav: {
      overview: 'അവലോകനം',
      projects: 'എന്റെ പ്രോജക്റ്റുകൾ',
      discover: 'പുതിയ പ്രോജക്റ്റ്',
      analysis: 'ആവശ്യകതകൾ',
      clarifications: 'AI വ്യക്തതകൾ',
      recommendations: 'ശുപാർശകൾ',
      blueprint: 'വിഷ്വൽ ബ്ലൂപ്രിന്റ്',
      brief: 'പ്രോജക്റ്റ് ബ്രീഫ്',
      deliverables: 'വിഷ്വൽ ഡെലിവറബിളുകൾ',
      progress: 'മൈൽസ്റ്റോണുകളും ടാസ്ക്കുകളും',
      messages: 'സന്ദേശങ്ങൾ',
      connections: 'ടീം & ക്ഷണങ്ങൾ',
      notifications: 'അറിയിപ്പുകൾ',
      settings: 'പ്രൊഫൈൽ & സെറ്റിംഗ്സ്',
      devProjects: 'എന്റെ പ്രോജക്റ്റുകൾ',
      devRequirements: 'ആവശ്യകതകൾ',
      devTasks: 'ടാസ്ക് മാനേജ്മെന്റ്',
      devAsk: 'ക്ലയന്റ് ചോദ്യങ്ങൾ',
    },
    actions: {
      createProject: 'പുതിയ പ്രോജക്റ്റ്',
      switchToDev: 'ഡെവലപ്പർ വ്യൂ',
      switchToClient: 'ക്ലയന്റ് വ്യൂ',
      exit: 'ലോഗ് ഔട്ട്',
      welcome: 'സ്വാഗതം',
      speakNow: 'വോയ്സ് ഇൻപുട്ട്',
      listening: 'കേൾക്കുന്നു...',
      approve: 'അംഗീകരിക്കുക',
      requestChanges: 'മാറ്റങ്ങൾ ആവശ്യപ്പെടുക',
    },
  },
  kn: {
    tagline: 'ಕಲ್ಪನೆಗಳಿಂದ ಸ್ಪಷ್ಟ ಪ್ರಾಜೆಕ್ಟ್ ವಿವರಣೆಗಳವರೆಗೆ.',
    heroTitle1: 'ನಿಮ್ಮ ಕಲ್ಪನೆಗಳನ್ನು ನಿರ್ಮಾಣಕ್ಕೆ ಸಿದ್ಧವಾದ',
    heroTitle2: 'ಪ್ರಾಜೆಕ್ಟ್ ವಿವರಣೆಗಳನ್ನಾಗಿ ಪರಿವರ್ತಿಸಿ.',
    heroDesc:
      'ನಿಮ್ಮ ಪ್ರಾಜೆಕ್ಟ್ ಅನ್ನು ನಿಮ್ಮದೇ ಭಾಷೆಯಲ್ಲಿ ವಿವರಿಸಿ. AI ನಿಮ್ಮ ದೃಷ್ಟಿಕೋನವನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡು, ಕೊರತೆಗಳನ್ನು ಗುರುತಿಸಿ, ಸ್ಪಷ್ಟ ಬ್ಲೂಪ್ರಿಂಟ್ ಮತ್ತು ಡೆವಲಪರ್ ಯೋಜನೆಗಳನ್ನು ರೂಪಿಸುತ್ತದೆ.',
    getStarted: 'ಪ್ರಾರಂಭಿಸಿ',
    signIn: 'ಸೈನ್ ಇನ್',
    exploreHow: 'ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    understand: 'ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ',
    understandDesc: 'ಪಠ್ಯ ಅಥವಾ ಧ್ವನಿಯ ಮೂಲಕ ಅಗತ್ಯತೆಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಹೊರತೆಗೆಯಿರಿ.',
    validate: 'ಪರಿಶೀಲಿಸಿ',
    validateDesc: 'ಕೋಡಿಂಗ್‌ಗೆ ಮುನ್ನ ವೈರುಧ್ಯಗಳು ಮತ್ತು ತಪ್ಪಿದ ವಿವರಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ.',
    collaborate: 'ಸಹಕರಿಸಿ',
    collaborateDesc: 'ವಿಶುವಲ್ ಡೆಲಿವರಬಲ್‌ಗಳು, ವಿಮರ್ಶೆ ಮತ್ತು ಕಾರ್ಯಗಳನ್ನು ತಕ್ಷಣ ಸಿಂಕ್ ಮಾಡಿ.',
    nav: {
      overview: 'ಅವಲೋಕನ',
      projects: 'ನನ್ನ ಪ್ರಾಜೆಕ್ಟ್‌ಗಳು',
      discover: 'ಹೊಸ ಪ್ರಾಜೆಕ್ಟ್',
      analysis: 'ಅಗತ್ಯತೆಗಳು',
      clarifications: 'AI ಸ್ಪಷ್ಟೀಕರಣಗಳು',
      recommendations: 'ಶಿಫಾರಸುಗಳು',
      blueprint: 'ವಿಶುವಲ್ ಬ್ಲೂಪ್ರಿಂಟ್',
      brief: 'ಪ್ರಾಜೆಕ್ಟ್ ಬ್ರೀಫ್',
      deliverables: 'ವಿಶುವಲ್ ಡೆಲಿವರಬಲ್‌ಗಳು',
      progress: 'ಮೈಲಿಗಲ್ಲುಗಳು ಮತ್ತು ಕಾರ್ಯಗಳು',
      messages: 'ಸಂದೇಶಗಳು',
      connections: 'ತಂಡ ಮತ್ತು ಆಹ್ವಾನಗಳು',
      notifications: 'ಸೂಚನೆಗಳು',
      settings: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
      devProjects: 'ನನ್ನ ಪ್ರಾಜೆಕ್ಟ್‌ಗಳು',
      devRequirements: 'ಅಗತ್ಯತೆಗಳು',
      devTasks: 'ಕಾರ್ಯ ನಿರ್ವಹಣೆ',
      devAsk: 'ಕ್ಲೈಂಟ್ ಪ್ರಶ್ನೋತ್ತರ',
    },
    actions: {
      createProject: 'ಹೊಸ ಪ್ರಾಜೆಕ್ಟ್ ರಚಿಸಿ',
      switchToDev: 'ಡೆವಲಪರ್ ನೋಟ',
      switchToClient: 'ಕ್ಲೈಂಟ್ ನೋಟ',
      exit: 'ಲಾಗ್ ಔಟ್',
      welcome: 'ಸ್ವಾಗತ',
      speakNow: 'ಧ್ವನಿ ಇನ್‌ಪುಟ್',
      listening: 'ಆಲಿಸುತ್ತಿದೆ...',
      approve: 'ಅನುಮೋದಿಸಿ',
      requestChanges: 'ಬದಲಾವಣೆಗಳನ್ನು ವಿನಂತಿಸಿ',
    },
  },
};
