import i18n from "i18next";
import { initReactI18next } from "react-i18next";
const resources = {
  en: {
    translation: {
      appName: "Vet Doctor AI",
      appTagline:
        "Advanced veterinary analysis powered by artificial intelligence",
      analyze: "Analyze",
      pricing: "Pricing",
      SkinAnalysis: "Skin Analysis",
      contact: "Contact",
      signup: "Sign Up",
      resultTitle: "Animal Health Report",
      signin: "Sign In",
      logout: "Logout",
      language: "Language",
      Reviews: "Reviews",
      footerTagline:
        "Advanced veterinary analysis powered by artificial intelligence",
      AnimalCare: "Animal Care",
      home: "Home",
      heroTitle: "Diagnose Your Pet's Skin Conditions",
      heroSubtitle:
        "Upload a photo of your pet's skin condition and get instant analysis, treatment recommendations, and veterinary advice.",
      "AboutUs":"About us",
      uploadTitle: "Upload Animal Photo or Describe Condition",
      uploadSubtitle: "Select one method for analysis",
      selectLanguage: "Select Language",
      uploadImage: "Upload Image",
      imagePreviewAlt: "Image Preview",
      chooseImage: "Choose Image",
      orDragAndDrop: "Drag And Drop",
      uploadAudioVideo: "Upload Audio Video",
      comingSoon: "Coming Soon",
      featureInDevelopment: "Feature In Development",
      enterText: "Enter Symptoms",
      orEnterText: "Enter Symptoms",
      historyPlaceholder: "Describe the animal’s condition or issue here...",
      analyzingTitle: "Analyzing your pet...",
      analyzingSubtitle: "Please wait while our AI processes your request",
      image: "Image",
      audioVideo: "Audio Video",

      review_section_heading: "What Pet Owners Say",
      review_section_subheading:
        "Hear from our happy customers about their experiences",
      review_section_form_title: "Share Your Experience",
      review_section_input_name: "Your name",
      review_section_input_message: "Your review...",
      review_section_upload_button: "Upload Photo",
      review_section_remove_button: "Remove",
      review_section_submit_button: "Submit Review",
      review_section_submitting_button: "Submitting...",
      review_section_thank_you:
        "Thank you for your review! We appreciate your feedback.",

      howItWorks: "How it works",
      featuresSubtitle: "Advanced Pet Health Features",
      featuresDescription:
        "Explore AI-powered tools designed to help you understand your pet's health. Analyze animal images, review symptoms, and access useful veterinary information anytime.",

      uploadImage: "Upload Images",
      uploadImageDesc:
        "Upload photos of your pet's visible health concerns for AI-powered image analysis.",
      aiAnalysis: "AI Analysis",
      aiAnalysisDesc:
        "Use AI tools to analyze supported animal images or symptoms and explore possible health explanations.",
      instantResults: "Instant Results",
      instantResultsDesc:
        "Receive AI-generated insights and educational information to help you understand potential health concerns.",
      emergencyCare: " Veterinary Information",
      emergencyCareDesc:
        "Access helpful animal health information and guidance through our AI-powered platform.",
      vetSupport: "Veterinary Support",
      vetSupportDesc: "Access professional veterinary advice when you need it",

      emergencyCareTitle: "Coming Soon: Emergency Vet Care with Real Doctors",
      emergencyCareHighlight:
        "We're excited to announce a powerful new feature coming soon to Vet Doctor AI!",
      emergencyCarePoint1:
        "Real-time video consultations with licensed veterinarians",
      emergencyCarePoint2:
        "Upload videos of your pet's condition for professional review",
      emergencyCarePoint3:
        "24/7 emergency support from our network of veterinary professionals",
      emergencyCareAvailable: "24/7 Emergency Veterinary Support",
      emergencyCareDetails:
        "Get immediate professional help for urgent pet health concerns through video consultations and AI-assisted diagnosis.",
      learnMore: "Learn More",

      blog_heading: "Discover Our Stories",
      blog_subheading:
        "Explore insightful articles, tutorials and industry perspectives",
      blog_all_categories: "All Categories",
      blog_no_articles: "No articles found",
      blog_no_articles_in_category:
        "We couldn't find any articles in this category. Check back later!",
      blog_coming_soon:
        "Our writers are preparing some amazing content. Please check back soon!",
      blog_min_read: "min read",
      blog_read_more: "Read more",
      blog_uncategorized: "Uncategorized",

      skinAnalysisTitle: "Skin Analysis",
      skinAnalysisSubtitle: "Upload an image and describe your skin concern",
      selectLanguage: "Select Language",
      uploadSkinImage: "Upload Skin Image",
      chooseSkinImage: "Choose a skin image",
      orDragAndDrop: "or drag and drop",
      describeSkinConcerns: "Describe Your Skin Concerns",
      skinConcernsPlaceholder: "e.g., red patches, irritation, dry skin...",
      analyzeSkin: "Analyze Skin",
      pleaseProvideInput: "Please provide an image, text, or select a language",
      analysisError: "Something went wrong during analysis. Please try again.",
      analyzingSkinTitle: "Analyzing Your Skin...",
      analyzingSkinSubtitle: "Please wait while we process your data.",

      videoAnalysis: "Video Analysis",
      videoAnalysisDesc:
        "Coming soon: Get detailed insights from vet-reviewed video footage to monitor your pet's health and behavior effectively.",

      ourShop: "Our Shop",
      ourShopDesc:
        "Coming soon: Explore a wide range of vet-approved products and essentials in our pet-friendly online store.",
    },
  },
  ur: {
    translation: {
      appName: "ویٹ ڈاکٹر اے آئی",
      appTagline: "مصنوعی ذہانت سے چلنے والا جدید ویٹرنری تجزیہ",
      analyze: "تجزیہ کریں",
      pricing: "قیمتیں",
      SkinAnalysis: "جلد کا تجزیہ",
      contact: "رابطہ کریں",
      signup: "سائن اپ",
      signin: "سائن ان",
      logout: "لاگ آؤٹ",
      language: "زبان",
      Reviews: "جائزے",
      AnimalCare: "جانوروں کی دیکھ بھال",
      home: "ہوم",
      heroTitle: "اپنے پالتو جانور کی جلد کی بیماری کی تشخیص کریں",
      heroSubtitle:
        "اپنے جانور کی جلد کی حالت کی تصویر اپ لوڈ کریں اور فوری تجزیہ، علاج کی تجاویز اور ویٹرنری مشورہ حاصل کریں۔",
      uploadTitle: "جانور کی تصویر اپ لوڈ کریں یا حالت بیان کریں",
      uploadSubtitle: "تجزیے کے لیے ایک طریقہ منتخب کریں",
      selectLanguage: "زبان منتخب کریں",
      uploadImage: "تصویر اپ لوڈ کریں",
      imagePreviewAlt: "تصویر کا پیش نظارہ",
      chooseImage: "تصویر منتخب کریں",
      orDragAndDrop: "کِلک کریں یا فائل ڈریگ کریں",
      uploadAudioVideo: "آڈیو یا ویڈیو اپ لوڈ کریں",
      comingSoon: "جلد آرہا ہے",
      featureInDevelopment: "یہ فیچر زیرِ ترقی ہے",
      enterText: "متن درج کریں",
      orEnterText: "متن دستی طور پر درج کریں",
      historyPlaceholder: "یہاں جانور کی حالت یا مسئلے کا بیان کریں...",
      analyzingTitle: "آپ کے پالتو جانور کا تجزیہ جاری ہے...",
      analyzingSubtitle:
        "براہِ مہربانی انتظار کریں، ہمارا AI آپ کی درخواست پر عمل کر رہا ہے",
      image: "تصویر",
      audioVideo: "آڈیو ویڈیو",

      review_section_heading: "پالتو جانوروں کے مالکان کی آراء",
      review_section_subheading: "ہمارے خوش گاہکوں کے تجربات ملاحظہ کریں",
      review_section_form_title: "اپنا تجربہ شیئر کریں",
      review_section_input_name: "آپ کا نام",
      review_section_input_message: "اپنا جائزہ لکھیں...",
      review_section_upload_button: "تصویر اپ لوڈ کریں",
      review_section_remove_button: "ہٹائیں",
      review_section_submit_button: "جائزہ جمع کروائیں",
      review_section_submitting_button: "جمع ہو رہا ہے...",
      review_section_thank_you:
        "آپ کے جائزے کا شکریہ! آپ کی رائے ہمارے لیے قیمتی ہے۔",

      howItWorks: "یہ کیسے کام کرتا ہے",
      featuresSubtitle: "جدید پالتو جانوروں کی صحت کی خصوصیات",
      featuresDescription:
        "AI پر مبنی مکمل ٹولز اور پیشہ ور ویٹرنری مدد آپ کے پالتو جانور کی صحت کے لیے",

      uploadImage: "تصاویر اپ لوڈ کریں",
      uploadImageDesc:
        "تجزیے کے لیے اپنے پالتو جانور کی حالت کی تصاویر آسانی سے اپ لوڈ کریں",
      aiAnalysis: "AI تجزیہ",
      aiAnalysisDesc:
        "ہمارا جدید AI آپ کے پالتو جانور کی علامات کا درست تجزیہ کرتا ہے",
      instantResults: "فوری نتائج",
      instantResultsDesc:
        "اپنے پالتو جانور کی صحت کی حالت کے بارے میں فوری معلومات حاصل کریں",
      emergencyCare: "ایمرجنسی ویٹرنری کیئر",
      emergencyCareDesc: "لائسنس یافتہ ویٹرنری ڈاکٹروں سے 24/7 فوری رابطہ کریں",
      vetSupport: "ویٹرنری مدد",
      vetSupportDesc: "جب بھی ضرورت ہو، پیشہ ور ویٹرنری مشورہ حاصل کریں",

      emergencyCareTitle: "جلد آ رہا ہے: اصلی ڈاکٹروں کے ساتھ ایمرجنسی کیئر",
      emergencyCareHighlight:
        "ہم Vet Doctor AI میں ایک طاقتور نئی خصوصیت کا اعلان کرتے ہوئے پرجوش ہیں!",
      emergencyCarePoint1:
        "لائسنس یافتہ ڈاکٹروں کے ساتھ حقیقی وقت کی ویڈیو مشاورت",
      emergencyCarePoint2:
        "اپنے پالتو جانور کی حالت کی ویڈیو اپ لوڈ کریں اور ماہرین سے رائے لیں",
      emergencyCarePoint3:
        "ہماری ویٹرنری پروفیشنلز کی ٹیم سے 24/7 ایمرجنسی مدد",
      emergencyCareAvailable: "24/7 ایمرجنسی ویٹرنری مدد دستیاب ہے",
      emergencyCareDetails:
        "ویڈیو مشاورت اور AI کی مدد سے فوری ماہر مدد حاصل کریں",
      learnMore: "مزید جانیں",

      blog_heading: "ہماری کہانیاں دریافت کریں",
      blog_subheading:
        "بصیرت افروز مضامین، ٹیوٹوریلز، اور صنعت کے نظریات کو دریافت کریں",
      blog_all_categories: "تمام زمرے",
      blog_no_articles: "کوئی مضمون نہیں ملا",
      blog_no_articles_in_category:
        "اس زمرے میں کوئی مضمون نہیں ملا۔ بعد میں دوبارہ دیکھیں!",
      blog_coming_soon:
        "ہمارے مصنفین زبردست مواد تیار کر رہے ہیں۔ براہ کرم جلد دوبارہ چیک کریں!",
      blog_min_read: "منٹ مطالعہ",
      blog_read_more: "مزید پڑھیں",
      blog_uncategorized: "غیر درجہ بند",
    
      // --- auto-filled gaps (previously missing, fell back to English) ---
      "resultTitle": "جانوروں کی صحت کی رپورٹ",
      "footerTagline": "مصنوعی ذہانت سے چلنے والا جدید ویٹرنری تجزیہ",
      "AboutUs": "ہمارے بارے میں",
      "skinAnalysisTitle": "جلد کا تجزیہ",
      "skinAnalysisSubtitle": "ایک تصویر اپ لوڈ کریں اور اپنی جلد کی تشویش بیان کریں۔",
      "uploadSkinImage": "جلد کی تصویر اپ لوڈ کریں۔",
      "chooseSkinImage": "جلد کی تصویر منتخب کریں۔",
      "describeSkinConcerns": "اپنی جلد کے خدشات بیان کریں۔",
      "skinConcernsPlaceholder": "جیسے، سرخ دھبے، جلن، خشک جلد...",
      "analyzeSkin": "جلد کا تجزیہ کریں۔",
      "pleaseProvideInput": "براہ کرم ایک تصویر، متن فراہم کریں، یا کوئی زبان منتخب کریں۔",
      "analysisError": "تجزیہ کے دوران کچھ غلط ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔",
      "analyzingSkinTitle": "آپ کی جلد کا تجزیہ...",
      "analyzingSkinSubtitle": "براہ کرم انتظار کریں جب تک ہم آپ کے ڈیٹا پر کارروائی کریں۔",
      "videoAnalysis": "ویڈیو تجزیہ",
      "videoAnalysisDesc": "جلد آرہا ہے: اپنے پالتو جانوروں کی صحت اور رویے کی مؤثر طریقے سے نگرانی کرنے کے لیے ڈاکٹر کے ذریعے نظرثانی شدہ ویڈیو فوٹیج سے تفصیلی بصیرت حاصل کریں۔",
      "ourShop": "ہماری دکان",
      "ourShopDesc": "جلد آرہا ہے: ہمارے پالتو جانوروں کے لیے دوستانہ آن لائن اسٹور میں ڈاکٹر سے منظور شدہ مصنوعات اور ضروری اشیاء کی ایک وسیع رینج دریافت کریں۔",
    },
  },
  hi: {
    translation: {
      appName: "वेट डॉक्टर एआई",
      appTagline:
        "आर्टिफिशियल इंटेलिजेंस द्वारा संचालित उन्नत पशु चिकित्सा विश्लेषण",
      analyze: "विश्लेषण करें",
      pricing: "मूल्य निर्धारण",
      SkinAnalysis: "त्वचा विश्लेषण",
      contact: "संपर्क करें",
      signup: "साइन अप",
      signin: "साइन इन",
      logout: "लॉग आउट",
      language: "भाषा",
      Reviews: "समीक्षाएं",
      AnimalCare: "पशु देखभाल",
      home: "मुखपृष्ठ",
      heroTitle: "अपने पालतू की त्वचा की स्थिति का निदान करें",
      heroSubtitle:
        "अपने पालतू की त्वचा की स्थिति की एक तस्वीर अपलोड करें और तुरंत विश्लेषण, उपचार सिफारिशें और पशु चिकित्सा सलाह प्राप्त करें।",
      uploadTitle: "पशु की फोटो अपलोड करें या स्थिति बताएं",
      uploadSubtitle: "विश्लेषण के लिए एक तरीका चुनें",
      selectLanguage: "भाषा चुनें",
      uploadImage: "चित्र अपलोड करें",
      imagePreviewAlt: "छवि पूर्वावलोकन",
      chooseImage: "चित्र चुनें",
      orDragAndDrop: "ड्रैग और ड्रॉप करें",
      uploadAudioVideo: "ऑडियो/वीडियो अपलोड करें",
      comingSoon: "जल्द आएगा",
      featureInDevelopment: "यह सुविधा विकासाधीन है",
      enterText: "पाठ दर्ज करें",
      orEnterText: "पाठ मैन्युअल रूप से दर्ज करें",
      historyPlaceholder: "यहां जानवर की स्थिति या समस्या का वर्णन करें...",
      analyzingTitle: "आपके पालतू का विश्लेषण हो रहा है...",
      analyzingSubtitle:
        "कृपया प्रतीक्षा करें, हमारी AI आपकी अनुरोध को संसाधित कर रही है",
      image: "चित्र",
      audioVideo: "ऑडियो वीडियो",

      review_section_heading: "पालतू मालिकों की राय",
      review_section_subheading: "हमारे खुश ग्राहकों के अनुभवों को पढ़ें",
      review_section_form_title: "अपना अनुभव साझा करें",
      review_section_input_name: "आपका नाम",
      review_section_input_message: "अपनी समीक्षा लिखें...",
      review_section_upload_button: "फोटो अपलोड करें",
      review_section_remove_button: "हटाएं",
      review_section_submit_button: "समीक्षा भेजें",
      review_section_submitting_button: "भेजा जा रहा है...",
      review_section_thank_you:
        "आपकी समीक्षा के लिए धन्यवाद! आपकी प्रतिक्रिया हमारे लिए मूल्यवान है।",

      howItWorks: "यह कैसे काम करता है",
      featuresSubtitle: "उन्नत पालतू स्वास्थ्य सुविधाएँ",
      featuresDescription:
        "AI-संचालित टूल और पेशेवर पशु चिकित्सा समर्थन आपके पालतू की सेहत के लिए",

      uploadImage: "छवियाँ अपलोड करें",
      uploadImageDesc:
        "विश्लेषण के लिए अपने पालतू की स्थिति की तस्वीरें आसानी से अपलोड करें",
      aiAnalysis: "AI विश्लेषण",
      aiAnalysisDesc:
        "हमारा उन्नत AI आपके पालतू के लक्षणों का सटीक विश्लेषण करता है",
      instantResults: "तत्काल परिणाम",
      instantResultsDesc:
        "अपने पालतू की सेहत की स्थिति के बारे में तुरंत जानकारी प्राप्त करें",
      emergencyCare: "आपातकालीन पशु चिकित्सा सेवा",
      emergencyCareDesc: "24/7 लायसेंसधारी डॉक्टरों से तुरंत संपर्क करें",
      vetSupport: "पशु चिकित्सा सहायता",
      vetSupportDesc: "जब भी ज़रूरत हो, विशेषज्ञ सलाह प्राप्त करें",

      emergencyCareTitle: "जल्द आ रहा है: असली डॉक्टरों के साथ आपातकालीन सेवा",
      emergencyCareHighlight:
        "हम Vet Doctor AI में एक नई और शक्तिशाली सुविधा की घोषणा करते हुए उत्साहित हैं!",
      emergencyCarePoint1:
        "लाइसेंस प्राप्त डॉक्टरों के साथ रियल-टाइम वीडियो परामर्श",
      emergencyCarePoint2:
        "अपने पालतू की स्थिति की वीडियो अपलोड करें पेशेवर मूल्यांकन के लिए",
      emergencyCarePoint3:
        "हमारे पशु चिकित्सा नेटवर्क से 24/7 आपातकालीन सहायता",
      emergencyCareAvailable: "24/7 आपातकालीन पशु चिकित्सा सहायता",
      emergencyCareDetails:
        "वीडियो परामर्श और AI सहायता के साथ तुरंत पेशेवर सहायता प्राप्त करें",
      learnMore: "और जानें",

      blog_heading: "हमारी कहानियाँ खोजें",
      blog_subheading:
        "जानकारीपूर्ण लेख, ट्यूटोरियल और उद्योग दृष्टिकोणों का अन्वेषण करें",
      blog_all_categories: "सभी श्रेणियाँ",
      blog_no_articles: "कोई लेख नहीं मिला",
      blog_no_articles_in_category:
        "इस श्रेणी में कोई लेख नहीं मिला। कृपया बाद में दोबारा देखें!",
      blog_coming_soon:
        "हमारे लेखक शानदार सामग्री तैयार कर रहे हैं। कृपया शीघ्र वापस आएं!",
      blog_min_read: "मिनट पढ़ने का समय",
      blog_read_more: "और पढ़ें",
      blog_uncategorized: "अवर्गीकृत",
    
      // --- auto-filled gaps (previously missing, fell back to English) ---
      "resultTitle": "पशु स्वास्थ्य रिपोर्ट",
      "footerTagline": "कृत्रिम बुद्धिमत्ता द्वारा संचालित उन्नत पशु चिकित्सा विश्लेषण",
      "AboutUs": "हमारे बारे में",
      "skinAnalysisTitle": "त्वचा विश्लेषण",
      "skinAnalysisSubtitle": "एक तस्वीर अपलोड करें और अपनी त्वचा संबंधी समस्या का वर्णन करें।",
      "uploadSkinImage": "त्वचा की छवि अपलोड करें",
      "chooseSkinImage": "त्वचा की छवि चुनें",
      "describeSkinConcerns": "अपनी त्वचा संबंधी समस्याओं का वर्णन करें",
      "skinConcernsPlaceholder": "उदाहरण के लिए, लाल चकत्ते, जलन, रूखी त्वचा...",
      "analyzeSkin": "त्वचा का विश्लेषण करें",
      "pleaseProvideInput": "कृपया एक छवि, पाठ प्रदान करें या कोई भाषा चुनें",
      "analysisError": "विश्लेषण के दौरान कुछ गड़बड़ी हो गई। कृपया पुनः प्रयास करें।",
      "analyzingSkinTitle": "आपकी त्वचा का विश्लेषण...",
      "analyzingSkinSubtitle": "कृपया प्रतीक्षा करें, हम आपके डेटा को संसाधित कर रहे हैं।",
      "videoAnalysis": "वीडियो विश्लेषण",
      "videoAnalysisDesc": "जल्द ही आ रहा है: पशु चिकित्सक द्वारा समीक्षित वीडियो फुटेज से विस्तृत जानकारी प्राप्त करें ताकि आप अपने पालतू जानवर के स्वास्थ्य और व्यवहार की प्रभावी ढंग से निगरानी कर सकें।",
      "ourShop": "हमारी दुकान",
      "ourShopDesc": "जल्द ही आ रहा है: हमारे पालतू जानवरों के अनुकूल ऑनलाइन स्टोर में पशु चिकित्सकों द्वारा अनुमोदित उत्पादों और आवश्यक वस्तुओं की विस्तृत श्रृंखला देखें।",
    },
  },
  zh: {
    translation: {
      appName: "兽医医生AI",
      appTagline: "由人工智能驱动的先进兽医分析",
      analyze: "分析",
      pricing: "价格",
      SkinAnalysis: "皮肤分析",
      contact: "联系",
      signup: "注册",
      signin: "登录",
      logout: "退出登录",
      language: "语言",
      Reviews: "评价",
      AnimalCare: "动物护理",
      home: "首页",
      heroTitle: "诊断宠物皮肤病",
      heroSubtitle:
        "上传宠物皮肤状况的照片，立即获得分析、治疗建议和兽医意见。",
      uploadTitle: "上传动物照片或描述情况",
      uploadSubtitle: "选择一种分析方式",
      selectLanguage: "选择语言",
      uploadImage: "上传图片",
      imagePreviewAlt: "图片预览",
      chooseImage: "选择图片",
      orDragAndDrop: "拖拽上传",
      uploadAudioVideo: "上传音频/视频",
      comingSoon: "敬请期待",
      featureInDevelopment: "该功能正在开发中",
      enterText: "输入文字",
      orEnterText: "手动输入文字",
      historyPlaceholder: "在此描述动物的状态或问题…",
      analyzingTitle: "正在分析您的宠物…",
      analyzingSubtitle: "请稍候，我们的 AI 正在处理您的请求",
      image: "图片",
      audioVideo: "音频 视频",
      review_section_heading: "宠物主人的评价",
      review_section_subheading: "听听我们的满意用户怎么说",
      review_section_form_title: "分享您的体验",
      review_section_input_name: "您的姓名",
      review_section_input_message: "您的评价...",
      review_section_upload_button: "上传照片",
      review_section_remove_button: "移除",
      review_section_submit_button: "提交评价",
      review_section_submitting_button: "提交中...",
      review_section_thank_you: "感谢您的评价！我们非常重视您的反馈。",

      howItWorks: "如何运作",
      featuresSubtitle: "先进的宠物健康功能",
      featuresDescription: "结合专业兽医支持的全面 AI 工具，守护您的宠物健康",

      uploadImage: "上传图片",
      uploadImageDesc: "轻松上传宠物状况照片进行分析",
      aiAnalysis: "AI 分析",
      aiAnalysisDesc: "我们的先进 AI 精准分析宠物症状",
      instantResults: "即时结果",
      instantResultsDesc: "立即获取关于宠物健康状况的洞察",
      emergencyCare: "紧急兽医护理",
      emergencyCareDesc: "全天候与持牌兽医联系，处理紧急宠物健康问题",
      vetSupport: "兽医支持",
      vetSupportDesc: "在需要时获取专业兽医建议",

      emergencyCareTitle: "即将推出：真实医生提供紧急兽医护理",
      emergencyCareHighlight:
        "我们很高兴宣布 Vet Doctor AI 即将推出强大新功能！",
      emergencyCarePoint1: "与持牌兽医实时视频咨询",
      emergencyCarePoint2: "上传宠物状况视频供专业评估",
      emergencyCarePoint3: "全天候专业兽医网络提供紧急支持",
      emergencyCareAvailable: "全天候紧急兽医支持",
      emergencyCareDetails: "通过视频咨询和 AI 辅助诊断获取紧急专业帮助",
      learnMore: "了解更多",

      blog_heading: "探索我们的故事",
      blog_subheading: "探索深度文章、教程与行业观点",
      blog_all_categories: "所有分类",
      blog_no_articles: "未找到文章",
      blog_no_articles_in_category: "该分类下没有找到相关文章，请稍后再试！",
      blog_coming_soon: "我们的作者正在准备精彩内容，请稍后再查看！",
      blog_min_read: "分钟阅读",
      blog_read_more: "阅读更多",
      blog_uncategorized: "未分类",
    
      // --- auto-filled gaps (previously missing, fell back to English) ---
      "resultTitle": "动物健康报告",
      "footerTagline": "由人工智能驱动的高级兽医分析",
      "AboutUs": "关于我们",
      "skinAnalysisTitle": "皮肤分析",
      "skinAnalysisSubtitle": "上传一张图片并描述您的皮肤问题。",
      "uploadSkinImage": "上传皮肤图片",
      "chooseSkinImage": "选择一张皮肤图片",
      "describeSkinConcerns": "请描述您的皮肤问题",
      "skinConcernsPlaceholder": "例如：红斑、刺激、皮肤干燥……",
      "analyzeSkin": "分析皮肤",
      "pleaseProvideInput": "请提供图片、文字或选择语言",
      "analysisError": "分析过程中出现错误，请重试。",
      "analyzingSkinTitle": "分析您的皮肤……",
      "analyzingSkinSubtitle": "请稍候，我们正在处理您的数据。",
      "videoAnalysis": "视频分析",
      "videoAnalysisDesc": "即将推出：通过兽医审核的视频录像获取详细信息，有效监测宠物的健康和行为。",
      "ourShop": "我们的商店",
      "ourShopDesc": "即将上线：欢迎光临我们的宠物友好型网上商店，探索各种经兽医认可的产品和必需品。",
    },
  },
  th: {
    translation: {
      appName: "สัตวแพทย์ AI",
      appTagline: "การวิเคราะห์สัตวแพทย์ขั้นสูงด้วย AI",
      analyze: "วิเคราะห์",
      pricing: "ราคา",
      SkinAnalysis: "การวิเคราะห์ผิวหนัง",
      contact: "ติดต่อ",
      signup: "ลงทะเบียน",
      signin: "เข้าสู่ระบบ",
      logout: "ออกจากระบบ",
      language: "ภาษา",
      Reviews: "รีวิว",
      AnimalCare: "การดูแลสัตว์",
      home: "หน้าหลัก",
      heroTitle: "วินิจฉัยอาการผิวหนังของสัตว์เลี้ยงของคุณ",
      heroSubtitle:
        "อัปโหลดรูปภาพของอาการผิวหนังสัตว์เลี้ยงของคุณ เพื่อรับการวิเคราะห์และคำแนะนำทันที",
      uploadTitle: "อัปโหลดรูปสัตว์หรืออธิบายอาการ",
      uploadSubtitle: "เลือกวิธีการวิเคราะห์",
      selectLanguage: "เลือกภาษา",
      uploadImage: "อัปโหลดรูปภาพ",
      imagePreviewAlt: "ดูตัวอย่างภาพ",
      chooseImage: "เลือกภาพ",
      orDragAndDrop: "ลากและวางไฟล์",
      uploadAudioVideo: "อัปโหลดเสียง/วิดีโอ",
      comingSoon: "เร็วๆ นี้",
      featureInDevelopment: "ฟีเจอร์อยู่ในระหว่างพัฒนา",
      enterText: "ป้อนข้อความ",
      orEnterText: "ป้อนข้อความด้วยตนเอง",
      historyPlaceholder: "อธิบายสภาวะหรือปัญหาของสัตว์ที่นี่...",
      analyzingTitle: "กำลังวิเคราะห์สัตว์เลี้ยงของคุณ...",
      analyzingSubtitle: "กรุณารอสักครู่ AI ของเรากำลังประมวลผลคำขอของคุณ",
      image: "รูปภาพ",
      audioVideo: "เสียง/วิดีโอ",

      review_section_heading: "ความคิดเห็นจากเจ้าของสัตว์เลี้ยง",
      review_section_subheading:
        "ฟังจากลูกค้าที่พึงพอใจของเราเกี่ยวกับประสบการณ์ของพวกเขา",
      review_section_form_title: "แบ่งปันประสบการณ์ของคุณ",
      review_section_input_name: "ชื่อของคุณ",
      review_section_input_message: "รีวิวของคุณ...",
      review_section_upload_button: "อัปโหลดรูปภาพ",
      review_section_remove_button: "ลบ",
      review_section_submit_button: "ส่งรีวิว",
      review_section_submitting_button: "กำลังส่ง...",
      review_section_thank_you:
        "ขอบคุณสำหรับรีวิวของคุณ! เราขอขอบคุณความคิดเห็นของคุณ",

      howItWorks: "วิธีการทำงาน",
      featuresSubtitle: "ฟีเจอร์สุขภาพสัตว์เลี้ยงขั้นสูง",
      featuresDescription:
        "เครื่องมือ AI อัจฉริยะ พร้อมการสนับสนุนจากสัตวแพทย์มืออาชีพ เพื่อสุขภาพสัตว์เลี้ยงของคุณ",

      uploadImage: "อัปโหลดภาพ",
      uploadImageDesc: "อัปโหลดภาพของอาการสัตว์เลี้ยงเพื่อการวิเคราะห์ได้ง่าย",
      aiAnalysis: "การวิเคราะห์ด้วย AI",
      aiAnalysisDesc:
        "AI ขั้นสูงของเราวิเคราะห์อาการสัตว์เลี้ยงของคุณอย่างแม่นยำ",
      instantResults: "ผลลัพธ์ทันที",
      instantResultsDesc:
        "รับข้อมูลเชิงลึกเกี่ยวกับสุขภาพของสัตว์เลี้ยงในทันที",
      emergencyCare: "ดูแลฉุกเฉินโดยสัตวแพทย์",
      emergencyCareDesc:
        "เชื่อมต่อกับสัตวแพทย์ตลอด 24 ชั่วโมง สำหรับกรณีฉุกเฉิน",
      vetSupport: "การสนับสนุนจากสัตวแพทย์",
      vetSupportDesc: "รับคำปรึกษาจากสัตวแพทย์มืออาชีพได้ทุกเมื่อ",

      emergencyCareTitle: "เร็วๆ นี้: บริการฉุกเฉินกับสัตวแพทย์จริง",
      emergencyCareHighlight:
        "เราตื่นเต้นที่จะเปิดตัวฟีเจอร์ใหม่ใน Vet Doctor AI!",
      emergencyCarePoint1:
        "ปรึกษาวิดีโอแบบเรียลไทม์กับสัตวแพทย์ที่ได้รับอนุญาต",
      emergencyCarePoint2: "อัปโหลดวิดีโออาการของสัตว์เพื่อรับการวิเคราะห์",
      emergencyCarePoint3:
        "การสนับสนุนฉุกเฉินตลอด 24 ชั่วโมงจากทีมสัตวแพทย์ของเรา",
      emergencyCareAvailable: "การดูแลสัตว์เลี้ยงฉุกเฉิน 24 ชั่วโมง",
      emergencyCareDetails:
        "รับการช่วยเหลือจากมืออาชีพทันทีผ่านการวิดีโอคอลและ AI",
      learnMore: "เรียนรู้เพิ่มเติม",

      blog_heading: "ค้นพบเรื่องราวของเรา",
      blog_subheading: "สำรวจบทความ คำแนะนำ และมุมมองในอุตสาหกรรมที่น่าสนใจ",
      blog_all_categories: "หมวดหมู่ทั้งหมด",
      blog_no_articles: "ไม่พบบทความ",
      blog_no_articles_in_category:
        "ไม่พบบทความในหมวดหมู่นี้ กรุณาตรวจสอบอีกครั้งภายหลัง!",
      blog_coming_soon:
        "นักเขียนของเรากำลังเตรียมเนื้อหาที่ยอดเยี่ยม โปรดกลับมาตรวจสอบอีกครั้งเร็วๆ นี้!",
      blog_min_read: "นาทีในการอ่าน",
      blog_read_more: "อ่านเพิ่มเติม",
      blog_uncategorized: "ยังไม่จัดหมวดหมู่",
    
      // --- auto-filled gaps (previously missing, fell back to English) ---
      "resultTitle": "รายงานสุขภาพสัตว์",
      "footerTagline": "การวิเคราะห์ทางสัตวแพทย์ขั้นสูงที่ขับเคลื่อนด้วยปัญญาประดิษฐ์",
      "AboutUs": "เกี่ยวกับเรา",
      "skinAnalysisTitle": "การวิเคราะห์ผิวหนัง",
      "skinAnalysisSubtitle": "อัปโหลดรูปภาพและอธิบายปัญหาผิวของคุณ",
      "uploadSkinImage": "อัปโหลดภาพผิวหนัง",
      "chooseSkinImage": "เลือกภาพผิวหนัง",
      "describeSkinConcerns": "อธิบายปัญหาผิวของคุณ",
      "skinConcernsPlaceholder": "เช่น ผื่นแดง ระคายเคือง ผิวแห้ง...",
      "analyzeSkin": "วิเคราะห์ผิวหนัง",
      "pleaseProvideInput": "โปรดระบุรูปภาพ ข้อความ หรือเลือกภาษา",
      "analysisError": "เกิดข้อผิดพลาดบางอย่างระหว่างการวิเคราะห์ โปรดลองใหม่อีกครั้ง",
      "analyzingSkinTitle": "วิเคราะห์สภาพผิวของคุณ...",
      "analyzingSkinSubtitle": "โปรดรอสักครู่ในระหว่างที่เรากำลังดำเนินการประมวลผลข้อมูลของคุณ",
      "videoAnalysis": "การวิเคราะห์วิดีโอ",
      "videoAnalysisDesc": "เร็วๆ นี้: รับข้อมูลเชิงลึกโดยละเอียดจากวิดีโอที่ผ่านการตรวจสอบโดยสัตวแพทย์ เพื่อติดตามสุขภาพและพฤติกรรมของสัตว์เลี้ยงของคุณได้อย่างมีประสิทธิภาพ",
      "ourShop": "ร้านค้าของเรา",
      "ourShopDesc": "เร็วๆ นี้: พบกับผลิตภัณฑ์และของใช้จำเป็นสำหรับสัตว์เลี้ยงมากมายที่ได้รับการรับรองจากสัตวแพทย์ได้ในร้านค้าออนไลน์ที่เป็นมิตรกับสัตว์เลี้ยงของเรา",
    },
  },
  de: {
    translation: {
      appName: "Tierarzt KI",
      appTagline: "Fortschrittliche veterinärmedizinische Analyse mit KI",
      analyze: "Analysieren",
      pricing: "Preise",
      SkinAnalysis: "Hautanalyse",
      contact: "Kontakt",
      signup: "Registrieren",
      signin: "Anmelden",
      logout: "Abmelden",
      language: "Sprache",
      Reviews: "Bewertungen",
      AnimalCare: "Tierpflege",
      home: "Startseite",
      heroTitle: "Diagnostizieren Sie Hautprobleme Ihres Haustiers",
      heroSubtitle:
        "Laden Sie ein Foto der Haut Ihres Haustiers hoch und erhalten Sie sofort eine Analyse, Behandlungsempfehlungen und tierärztlichen Rat.",
      uploadTitle: "Tierfoto hochladen oder Zustand beschreiben",
      uploadSubtitle: "Wählen Sie eine Methode zur Analyse",
      selectLanguage: "Sprache auswählen",
      uploadImage: "Bild hochladen",
      imagePreviewAlt: "Bildvorschau",
      chooseImage: "Bild auswählen",
      orDragAndDrop: "Ziehen & Ablegen",
      uploadAudioVideo: "Audio/Video hochladen",
      comingSoon: "Demnächst verfügbar",
      featureInDevelopment: "Funktion in Entwicklung",
      enterText: "Text eingeben",
      orEnterText: "Text manuell eingeben",
      historyPlaceholder:
        "Beschreiben Sie hier den Zustand oder das Problem des Tieres...",
      analyzingTitle: "Ihr Haustier wird analysiert...",
      analyzingSubtitle: "Bitte warten Sie, unser KI verarbeitet Ihre Anfrage",
      image: "Bild",
      audioVideo: "Audio/Video",

      review_section_heading: "Was Tierbesitzer sagen",
      review_section_subheading:
        "Lesen Sie die Erfahrungen unserer zufriedenen Kunden",
      review_section_form_title: "Teilen Sie Ihre Erfahrung",
      review_section_input_name: "Ihr Name",
      review_section_input_message: "Ihre Bewertung...",
      review_section_upload_button: "Foto hochladen",
      review_section_remove_button: "Entfernen",
      review_section_submit_button: "Bewertung absenden",
      review_section_submitting_button: "Wird gesendet...",
      review_section_thank_you:
        "Vielen Dank für Ihre Bewertung! Ihr Feedback ist uns wichtig.",

      howItWorks: "Wie es funktioniert",
      featuresSubtitle: "Erweiterte Gesundheitsfunktionen für Haustiere",
      featuresDescription:
        "Umfassende KI-gestützte Tools mit professioneller tierärztlicher Unterstützung",

      uploadImage: "Bilder hochladen",
      uploadImageDesc:
        "Laden Sie einfach Fotos vom Zustand Ihres Haustiers zur Analyse hoch",
      aiAnalysis: "KI-Analyse",
      aiAnalysisDesc:
        "Unsere fortschrittliche KI analysiert die Symptome Ihres Haustiers präzise",
      instantResults: "Sofortige Ergebnisse",
      instantResultsDesc:
        "Erhalten Sie sofortige Einblicke in den Gesundheitszustand Ihres Haustiers",
      emergencyCare: "Notfallversorgung durch Tierärzte",
      emergencyCareDesc:
        "24/7 Kontakt zu lizenzierten Tierärzten bei dringenden Problemen",
      vetSupport: "Tierärztliche Unterstützung",
      vetSupportDesc:
        "Zugriff auf professionelle tierärztliche Beratung, wann immer Sie sie brauchen",

      emergencyCareTitle: "Demnächst: Notfallversorgung mit echten Tierärzten",
      emergencyCareHighlight:
        "Wir freuen uns, ein starkes neues Feature bei Vet Doctor AI ankündigen zu dürfen!",
      emergencyCarePoint1: "Echtzeit-Videoanrufe mit lizenzierten Tierärzten",
      emergencyCarePoint2:
        "Laden Sie Videos vom Zustand Ihres Haustiers zur professionellen Bewertung hoch",
      emergencyCarePoint3:
        "24/7 Notfallunterstützung durch unser Tierärzte-Netzwerk",
      emergencyCareAvailable: "24/7 Notfallversorgung für Haustiere",
      emergencyCareDetails:
        "Erhalten Sie sofort professionelle Hilfe durch Videoanruf und KI-Diagnose",
      learnMore: "Mehr erfahren",

      blog_heading: "Entdecke unsere Geschichten",
      blog_subheading:
        "Erkunde aufschlussreiche Artikel, Tutorials und Brancheneinblicke",
      blog_all_categories: "Alle Kategorien",
      blog_no_articles: "Keine Artikel gefunden",
      blog_no_articles_in_category:
        "In dieser Kategorie wurden keine Artikel gefunden. Bitte später erneut prüfen!",
      blog_coming_soon:
        "Unsere Autoren bereiten großartige Inhalte vor. Schau bald wieder vorbei!",
      blog_min_read: "Min. Lesezeit",
      blog_read_more: "Weiterlesen",
      blog_uncategorized: "Nicht kategorisiert",
    
      // --- auto-filled gaps (previously missing, fell back to English) ---
      "resultTitle": "Tiergesundheitsbericht",
      "footerTagline": "Fortschrittliche veterinärmedizinische Analysen mithilfe künstlicher Intelligenz",
      "AboutUs": "Über uns",
      "skinAnalysisTitle": "Hautanalyse",
      "skinAnalysisSubtitle": "Laden Sie ein Bild hoch und beschreiben Sie Ihr Hautproblem.",
      "uploadSkinImage": "Hautbild hochladen",
      "chooseSkinImage": "Wählen Sie ein Hautbild aus",
      "describeSkinConcerns": "Beschreiben Sie Ihre Hautprobleme",
      "skinConcernsPlaceholder": "z. B. rote Flecken, Reizungen, trockene Haut...",
      "analyzeSkin": "Haut analysieren",
      "pleaseProvideInput": "Bitte geben Sie ein Bild oder einen Text an oder wählen Sie eine Sprache aus.",
      "analysisError": "Bei der Analyse ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.",
      "analyzingSkinTitle": "Analyse Ihrer Haut...",
      "analyzingSkinSubtitle": "Bitte warten Sie, während wir Ihre Daten verarbeiten.",
      "videoAnalysis": "Videoanalyse",
      "videoAnalysisDesc": "Demnächst verfügbar: Erhalten Sie detaillierte Einblicke aus tierärztlich geprüften Videoaufnahmen, um die Gesundheit und das Verhalten Ihres Haustieres effektiv zu überwachen.",
      "ourShop": "Unser Shop",
      "ourShopDesc": "Demnächst verfügbar: Entdecken Sie eine große Auswahl an tierärztlich geprüften Produkten und Artikeln des täglichen Bedarfs in unserem tierfreundlichen Online-Shop.",
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
  // All translations are bundled inline above (no async backend), so init
  // can resolve synchronously. Without this, i18next still defers to a
  // microtask by default — meaning the client's very first render (which
  // hydration must match exactly) sees t() return raw keys before init
  // finishes, while the prerendered HTML shows the real translated text.
  // That mismatch was forcing React to discard and rebuild the whole page.
  initImmediate: false,
});

export default i18n;
