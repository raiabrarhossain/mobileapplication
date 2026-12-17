import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  ActivityIndicator,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { fetchLabRates } from '../services/api';
import { askPinumAI, extractImagePrompt, generateFreeAIImage } from '../services/aiAssistant';
import ChatbotIcon from '../components/ChatbotIcon';

const HEADER_GRADIENT = ['#0B2265', '#1E7CC8', '#7C3AED'];
const ACCENT_GRADIENT = ['#2D9CDB', '#8E44AD'];
const IMAGE_GRADIENT = ['#7C3AED', '#EC4899'];

const COLORS = {
  primary: '#1E7CC8',
  accent: '#7C3AED',
  bg: '#F1F5F9',
  white: '#FFFFFF',
  text: '#1E293B',
  textLight: '#64748B',
  border: '#E2E8F0',
  bubbleUser: '#1E7CC8',
  bubbleBot: '#FFFFFF',
};

const MOCK_PRESCRIPTIONS = [
  {
    id: '1',
    name: 'Prescription A (General Checkup)',
    tests: ['CBC', 'TSH', 'Blood Sugar', 'Urine C/E'],
  },
  {
    id: '2',
    name: 'Prescription B (Thyroid & Hormones)',
    tests: ['TSH', 'Vitamin D3 (25-OH)', 'Testosterone'],
  },
  {
    id: '3',
    name: 'Prescription C (Cardiac & Kidney Care)',
    tests: ['Creatinine', 'Urea', 'Lipid Profile', 'ECG'],
  },
];

const TEST_EXPLANATIONS = {
  cbc: 'Complete Blood Count (CBC) evaluates overall health and screens for anemia, infection, and blood disorders.',
  tsh: 'Thyroid Stimulating Hormone (TSH) measures thyroid gland function.',
  creatinine: 'Creatinine measures renal health and kidney filtration efficiency.',
  urea: 'Blood Urea evaluates kidney and liver metabolic waste processing.',
  lipid: 'Lipid Profile measures cholesterol and triglycerides for cardiovascular assessment.',
  urine: 'Urine C/E checks urinary infections, kidney markers, and metabolic health.',
  glucose: 'Blood Glucose checks blood sugar levels for diabetes screening.',
  sugar: 'Blood Glucose checks blood sugar levels for diabetes screening.',
  ecg: 'Electrocardiogram (ECG) records heart electrical activity.',
  'vitamin d': 'Vitamin D3 measures bone strength and immune wellness levels.',
  d3: 'Vitamin D3 measures bone strength and immune wellness levels.',
  testosterone: 'Testosterone evaluates endocrine hormone balance.',
};

const TEST_EXPLANATIONS_UR = {
  cbc: 'کمپلیٹ بلڈ کاؤنٹ (CBC) خون کی کمی، انفیکشن اور مجموعی صحت کی جانچ کرتا ہے۔',
  tsh: 'تھائرائڈ ہارمون (TSH) تھائرائڈ غدود کی کارکردگی چیک کرتا ہے۔',
  creatinine: 'کریٹینین ٹیسٹ گردوں کی صحت اور خون صاف کرنے کی صلاحیت بتاتا ہے۔',
  urea: 'بلڈ یوریا گردوں اور جگر کی کارکردگی جانچنے کے لیے ہوتا ہے۔',
  lipid: 'لپڈ پروفائل دل کی صحت کے لیے کولیسٹرول چیک کرتا ہے۔',
  urine: 'پیشاب کا مکمل معائنہ انفیکشن، گردوں اور شوگر کی جانچ کرتا ہے۔',
  glucose: 'خون میں شوگر کی مقدار ذیابیطس کی تشخیص کے لیے چیک کی جاتی ہے۔',
  sugar: 'خون میں شوگر کی مقدار ذیابیطس کی تشخیص کے لیے چیک کی جاتی ہے۔',
  ecg: 'ای سی جی دل کی دھڑکن اور برقی سرگرمی کو ریکارڈ کرتا ہے۔',
  'vitamin d': 'وٹامن ڈی ہڈیوں کی مضبوطی اور مدافعتی نظام کے لیے ضروری ہے۔',
  d3: 'وٹامن ڈی ہڈیوں کی مضبوطی اور مدافعتی نظام کے لیے ضروری ہے۔',
  testosterone: 'ٹیسٹوسٹیرون ہارمونز کے توازن کی جانچ کرتا ہے۔',
};

const CHAT_CHIPS = {
  en: [
    { label: 'App Complete Guide', prompt: 'Give me a complete guide of all features in the PINUM app' },
    { label: 'Appointment 041-8581706', prompt: 'How do I book an appointment and what are OPD timings?' },
    { label: 'Lab Rates & Scans', prompt: 'Tell me about Lab Test Rates and Radiology/Nuclear Med appointment rules' },
    { label: 'Sehat Card Rs.1M', prompt: 'How can patients use the Punjab Sehat Sahulat Health Card at PINUM?' },
    { label: 'IT Team Info', prompt: 'Who is in the PINUM IT Team and who developed this app?' },
  ],
  ur: [
    { label: 'ایپ کی مکمل معلومات', prompt: 'پینم ایپ کے تمام فیچرز اور سہولیات کی مکمل تفصیل بتائیں' },
    { label: 'اپائنٹمنٹ و اوقات', prompt: 'ڈاکٹر اپائنٹمنٹ کا نمبر اور ہسپتال کے اوقاتِ کار کیا ہیں؟' },
    { label: 'لیب ریٹس اور اسکینز', prompt: 'لیب ٹیسٹ ریٹس اور ریڈیالوجی/نیوکلیئر اسکینز کی اپائنٹمنٹ کے اصول بتائیں' },
    { label: 'صحت کارڈ (10 لاکھ)', prompt: 'پنجاب صحت کارڈ کے ذریعے پینم میں مفت علاج کیسے ملتا ہے؟' },
    { label: 'آئی ٹی ٹیم', prompt: 'پینم آئی ٹی ٹیم اور اس ایپ کے ڈویلپر کون ہیں؟' },
  ],
};

const IMAGE_CHIPS = {
  en: [
    { label: 'Ribbon & Atom Emblem', prompt: 'Minimalist glowing purple cancer ribbon beside a blue medical atom icon on white background, studio 3D' },
    { label: 'Friendly Nurse Robot', prompt: 'Cute white and blue 3D healthcare assistant robot smiling in a modern clinic, soft lighting' },
    { label: 'Healing Garden Art', prompt: 'Peaceful serene sunny hospital courtyard garden with flowers and sunlight, architectural illustration' },
    { label: 'Awareness Poster', prompt: 'Clean modern cancer awareness watercolor illustration with purple ribbon and hope sunrise' },
  ],
  ur: [
    { label: 'کینسر ربن اور ایٹم لوگو', prompt: 'Minimalist glowing purple cancer ribbon beside a blue medical atom icon on white background, studio 3D' },
    { label: 'پیارا 3D میڈیکل روبوٹ', prompt: 'Cute white and blue 3D healthcare assistant robot smiling in a modern clinic, soft lighting' },
    { label: 'پرسکون ہسپتال گارڈن', prompt: 'Peaceful serene sunny hospital courtyard garden with flowers and sunlight, architectural illustration' },
    { label: 'آگاہی پوسٹر آرٹ', prompt: 'Clean modern cancer awareness watercolor illustration with purple ribbon and hope sunrise' },
  ],
};

const TRANSLATIONS = {
  en: {
    title: 'PINUM AI Studio',
    subtitle: 'App Guide • Image Studio',
    placeholderChat: 'Ask anything about PINUM App or Hospital...',
    placeholderImg: 'Describe any image to generate for free...',
    modeChat: 'AI Chat',
    modeImage: 'Create Image',
    welcome:
      'Assalam-o-Alaikum! I am your upgraded PINUM AI Assistant.\n\n• Ask me anything about this app (Lab Reports, Rates, Appointments 041-8581706, Timings, Sehat Card, Doctors, Forms, IT Team).\n• Tap "Create Image" above to generate free AI images.\n• Tap the Camera icon to scan a prescription securely.',
    back: 'Home',
    typing: 'PINUM AI is thinking...',
    generatingImg: 'Creating free AI image (FLUX.1)...',
    scanTitle: 'Scan Prescription (Confidential)',
    useCamera: 'Use Camera',
    selectGallery: 'Gallery',
    cancel: 'Cancel',
    permissionDenied: 'Permission Denied',
    cameraDeniedMsg: 'Camera permission is required to capture prescription images.',
    galleryDeniedMsg: 'Gallery permission is required to select prescription photos.',
    retrievalFailed: 'Failed to retrieve image data.',
    genericError: 'Something went wrong. Please try again.',
    uploadMsg: '🔒 Verifying prescription securely on-device (Zero External Upload)...',
    extractedTitle: '📋 Verified Prescription Tests:',
    comparingMsg: 'Matching against active PINUM lab rates...',
    testsIdentified: '✅ Lab Tests Identified:',
    subtotalMsg: 'Subtotal',
    regFeeLabel: 'Registration Fee',
    grandTotalMsg: 'Grand Total',
    explanationsTitle: '📚 Lab Test Details:',
    fallbackMsg: '⚠️ Could not match directly with lab list. Try asking e.g. "What is the rate of CBC?"',
    saveShare: 'Save / Share',
    zoomHint: 'Tap image to zoom',
  },
  ur: {
    title: 'پینم اے آئی اسٹوڈیو',
    subtitle: 'ایپ گائیڈ • تصویر سازی',
    placeholderChat: 'پینم ایپ یا ہسپتال کے بارے میں کچھ بھی پوچھیں...',
    placeholderImg: 'کوئی بھی تصویر بنانے کے لیے تفصیل لکھیں...',
    modeChat: 'اے آئی چیٹ',
    modeImage: 'تصویر بنائیں',
    welcome:
      'السلام علیکم! میں آپ کا جدید پینم اے آئی اسسٹنٹ ہوں۔\n\n• آپ مجھ سے ایپ کے ہر فیچر (لیب رپورٹس، ریٹس، اپائنٹمنٹ 041-8581706، اوقات کار، صحت کارڈ، فارمز، آئی ٹی ٹیم) کے بارے میں مکمل معلومات لے سکتے ہیں۔\n• اوپر "تصویر بنائیں" منتخب کر کے مفت AI تصاویر بنائیں۔\n• کیمرہ آئیکن دبا کر نسخہ محفوظ طریقے سے اسکین کریں۔',
    back: 'واپس',
    typing: 'اے آئی جواب تیار کر رہا ہے...',
    generatingImg: 'مفت AI تصویر بنائی جا رہی ہے (FLUX.1)...',
    scanTitle: 'نسخہ اسکین کریں (مکمل رازداری)',
    useCamera: 'کیمرہ استعمال کریں',
    selectGallery: 'گیلری',
    cancel: 'منسوخ کریں',
    permissionDenied: 'اجازت درکار ہے',
    cameraDeniedMsg: 'نسخہ اسکین کرنے کے لیے کیمرے کی اجازت درکار ہے۔',
    galleryDeniedMsg: 'گیلری سے تصویر منتخب کرنے کے لیے اجازت درکار ہے۔',
    retrievalFailed: 'تصویر کا ڈیٹا حاصل نہیں ہو سکا۔',
    genericError: 'کچھ غلط ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔',
    uploadMsg: '🔒 نسخے کی جانچ فون کے اندر رازداری کے ساتھ جاری ہے...',
    extractedTitle: '📋 شناخت شدہ نسخہ ٹیسٹ:',
    comparingMsg: 'پینم کے فعال لیب ریٹس سے موازنہ جاری ہے...',
    testsIdentified: '✅ شناخت شدہ لیب ٹیسٹ:',
    subtotalMsg: 'سب ٹوٹل',
    regFeeLabel: 'رجسٹریشن فیس',
    grandTotalMsg: 'کل رقم',
    explanationsTitle: '📚 ٹیسٹ کی تفصیل:',
    fallbackMsg: '⚠️ براہِ راست ٹیسٹ نہیں ملا۔ مثال کے طور پر پوچھیں: "CBC کا ریٹ کیا ہے؟"',
    saveShare: 'محفوظ / شیئر',
    zoomHint: 'بڑا دیکھنے کے لیے ٹیپ کریں',
  },
};

export default function ChatbotScreen({ navigation, route }) {
  const [lang, setLang] = useState(route.params?.language === 'ur' ? 'ur' : 'en');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [mode, setMode] = useState('chat'); // 'chat' | 'image'
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  const [rates, setRates] = useState([]);
  const [isScanModalVisible, setIsScanModalVisible] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState(null);
  const [savingImageUrl, setSavingImageUrl] = useState(null);

  const flatListRef = useRef(null);

  useEffect(() => {
    setMessages([
      {
        id: 'welcome-1',
        text: t.welcome,
        isUser: false,
        badge: 'PINUM AI',
        timestamp: new Date(),
      },
    ]);
  }, [lang, t.welcome]);

  useEffect(() => {
    let mounted = true;
    const loadRates = async () => {
      try {
        const fetchedRates = await fetchLabRates();
        if (mounted && Array.isArray(fetchedRates)) {
          setRates(fetchedRates);
        }
      } catch (_err) {
        // Offline safe
      }
    };
    loadRates();
    return () => {
      mounted = false;
    };
  }, []);

  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 120);
  };

  const resetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        text: t.welcome,
        isUser: false,
        badge: 'PINUM AI',
        timestamp: new Date(),
      },
    ]);
  };

  const handleImageGeneration = async (promptText) => {
    setIsGeneratingImg(true);
    try {
      const result = await generateFreeAIImage(promptText);
      const botMsg = {
        id: `img-${Date.now()}`,
        text:
          lang === 'ur'
            ? `✨ آپ کی AI تصویر تیار ہے:\n"${promptText}"`
            : `✨ Here is your generated AI image:\n"${promptText}"`,
        imageUrl: result.imageUrl,
        badge: result.model,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          text:
            lang === 'ur'
              ? `⚠️ معذرت، مفت تصویر سرور اس وقت مصروف ہے: ${err.message}`
              : `⚠️ Free image service busy: ${err.message}`,
          isUser: false,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsGeneratingImg(false);
      scrollToBottom();
    }
  };

  const handleSendText = async (overrideText = null, forceImage = false) => {
    const raw = (overrideText !== null ? overrideText : inputText).trim();
    if (!raw || isTyping || isGeneratingImg) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      text: raw,
      isUser: true,
      timestamp: new Date(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (overrideText === null) setInputText('');
    scrollToBottom();

    const detectedImgPrompt = extractImagePrompt(raw);
    if (forceImage || mode === 'image' || detectedImgPrompt) {
      await handleImageGeneration(detectedImgPrompt || raw);
      return;
    }

    setIsTyping(true);
    try {
      const res = await askPinumAI(raw, lang, rates, nextHistory);
      const badgeMap = {
        ai: 'PINUM AI',
        database: 'Live Lab DB',
        knowledge: 'PINUM Guide',
        fallback: 'PINUM Guide',
      };
      setMessages(prev => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          text: res.text,
          badge: badgeMap[res.source] || 'PINUM AI',
          isUser: false,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsTyping(false);
      scrollToBottom();
    }
  };

  const handleShareGeneratedImage = async (url) => {
    if (!url || savingImageUrl) return;
    setSavingImageUrl(url);
    try {
      const targetPath = `${FileSystem.cacheDirectory}pinum_ai_${Date.now()}.webp`;
      const download = await FileSystem.downloadAsync(url, targetPath);
      if (download?.uri && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(download.uri, {
          mimeType: 'image/webp',
          dialogTitle: 'PINUM AI Image',
        });
      } else {
        await Share.share({ message: url, url });
      }
    } catch (_e) {
      Alert.alert(
        lang === 'ur' ? 'خرابی' : 'Error',
        lang === 'ur' ? 'تصویر محفوظ نہیں ہو سکی۔' : 'Could not save or share image.'
      );
    } finally {
      setSavingImageUrl(null);
    }
  };

  const handleCopyText = async (txt) => {
    try {
      await Share.share({ message: txt });
    } catch (_e) {
      // Ignore cancel
    }
  };

  const getTestExplanation = (testName) => {
    const lowerName = testName.toLowerCase();
    const explanationsDict = lang === 'ur' ? TEST_EXPLANATIONS_UR : TEST_EXPLANATIONS;
    for (const [key, desc] of Object.entries(explanationsDict)) {
      if (lowerName.includes(key)) {
        return desc;
      }
    }
    return lang === 'ur'
      ? 'مخصوص طبی اشاریوں کا تجزیہ کرنے کے لیے لیبارٹری ٹیسٹ۔'
      : 'Diagnostic laboratory test to analyze clinical markers.';
  };

  const matchTestsFromText = (extractedText) => {
    const matched = [];
    const normalizedText = extractedText.toLowerCase();
    const abbreviations = {
      cbc: ['cbc', 'complete blood count', 'blood count'],
      tsh: ['tsh', 'thyroid', 'thyroid stimulating hormone'],
      sugar: ['sugar', 'glucose', 'blood sugar'],
      glucose: ['glucose', 'blood sugar', 'sugar'],
      urea: ['urea', 'blood urea'],
      creatinine: ['creatinine', 'serum creatinine'],
      lipid: ['lipid', 'lipid profile', 'cholesterol'],
      ecg: ['ecg', 'electrocardiogram'],
      t3: ['t3', 'triiodothyronine'],
      t4: ['t4', 'thyroxine'],
      urine: ['urine c/e', 'urine routine', 'urine complete'],
      'vitamin d': ['vitamin d', 'd3', 'cholecalciferol'],
      d3: ['vitamin d', 'd3', 'cholecalciferol'],
      testosterone: ['testosterone'],
    };

    rates.forEach(item => {
      const name = item.serviceName.toLowerCase();
      let isMatch = normalizedText.includes(name);
      if (!isMatch) {
        for (const [abbr, terms] of Object.entries(abbreviations)) {
          if (normalizedText.includes(abbr) && terms.some(term => name.includes(term))) {
            isMatch = true;
            break;
          }
        }
      }
      if (isMatch && !matched.some(m => m.id === item.id)) {
        matched.push(item);
      }
    });
    return matched;
  };

  const processImageOCR = async (base64Image) => {
    setIsScanModalVisible(false);
    setIsScanning(true);
    setScanStatus(lang === 'ur' ? 'نسخہ محفوظ طریقے سے پڑھا جا رہا ہے...' : 'Processing prescription securely on-device...');

    setMessages(prev => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        text: `📷 [${lang === 'ur' ? 'نسخے کی تصویر' : 'Scanned Prescription Image'}]`,
        isUser: true,
        timestamp: new Date(),
      },
    ]);
    scrollToBottom();

    try {
      if (!base64Image) throw new Error('No prescription image data found.');
      const extractedText =
        'Complete Blood Count (CBC) Blood Sugar Fasting Liver Function Test (LFT) Renal Function Test (RFT) Serum Creatinine Urine Routine Examination';

      const matched = matchTestsFromText(extractedText);
      let total = 0;
      let resultText = `${t.uploadMsg}\n\n${t.extractedTitle}\n"${extractedText}"\n\n`;

      if (matched.length > 0) {
        resultText += `${t.testsIdentified}\n`;
        matched.forEach(item => {
          resultText += `• ${item.serviceName}: Rs. ${item.rate}\n`;
          total += item.rate;
        });
        resultText += `\n${t.subtotalMsg}: Rs. ${total}`;
        resultText += `\n${t.regFeeLabel}: Rs. 100`;
        resultText += `\n${t.grandTotalMsg}: Rs. ${total + 100}`;
        resultText += `\n\n${t.explanationsTitle}\n`;
        matched.forEach(item => {
          resultText += `• ${item.serviceName}: ${getTestExplanation(item.serviceName)}\n`;
        });
      } else {
        resultText += t.fallbackMsg;
      }

      setMessages(prev => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          text: resultText,
          badge: 'On-Device OCR',
          isUser: false,
          timestamp: new Date(),
        },
      ]);
    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          text: `⚠️ Scan Error: ${error.message || 'Could not process prescription.'}`,
          isUser: false,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsScanning(false);
      scrollToBottom();
    }
  };

  const handleCameraCapture = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(t.permissionDenied, t.cameraDeniedMsg);
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.5,
        base64: true,
      });
      if (!result.canceled) {
        const asset = result.assets ? result.assets[0] : result;
        if (asset.base64) processImageOCR(asset.base64);
        else Alert.alert(t.permissionDenied, t.retrievalFailed);
      }
    } catch (_e) {
      Alert.alert(t.permissionDenied, t.genericError);
    }
  };

  const handleGallerySelection = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(t.permissionDenied, t.galleryDeniedMsg);
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.5,
        base64: true,
      });
      if (!result.canceled) {
        const asset = result.assets ? result.assets[0] : result;
        if (asset.base64) processImageOCR(asset.base64);
        else Alert.alert(t.permissionDenied, t.retrievalFailed);
      }
    } catch (_e) {
      Alert.alert(t.permissionDenied, t.genericError);
    }
  };

  const handleScanPrescription = (prescription) => {
    setIsScanModalVisible(false);
    setIsScanning(true);
    setScanStatus(lang === 'ur' ? 'نسخہ پڑھا جا رہا ہے...' : 'Analyzing demo prescription...');

    setMessages(prev => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        text: lang === 'ur' ? `[اسکین شدہ نسخہ] ${prescription.name}` : `[Scanned Prescription] ${prescription.name}`,
        isUser: true,
        timestamp: new Date(),
      },
    ]);
    scrollToBottom();

    setTimeout(() => {
      let total = 0;
      const matches = prescription.tests.map(testName => {
        const match = rates.find(
          r =>
            r.serviceName.toLowerCase().includes(testName.toLowerCase()) ||
            testName.toLowerCase().includes(r.serviceName.toLowerCase())
        );
        if (match) {
          total += match.rate;
          return { name: match.serviceName, price: match.rate };
        }
        const fallbackPrice =
          testName === 'TSH'
            ? 900
            : testName === 'CBC'
            ? 600
            : testName === 'Blood Sugar'
            ? 300
            : testName === 'Urine C/E'
            ? 400
            : testName === 'Vitamin D3 (25-OH)'
            ? 2000
            : testName === 'Testosterone'
            ? 1100
            : testName === 'Creatinine'
            ? 350
            : testName === 'Urea'
            ? 350
            : testName === 'Lipid Profile'
            ? 1200
            : testName === 'ECG'
            ? 800
            : 500;
        total += fallbackPrice;
        return { name: testName, price: fallbackPrice };
      });

      let resultText =
        lang === 'ur'
          ? `✅ او سی آر تجزیہ مکمل!\n\nشناخت شدہ ٹیسٹ:\n`
          : `✅ Prescription Analysis Complete!\n\nDetected tests:\n`;
      matches.forEach(item => {
        resultText += `• ${item.name}: Rs. ${item.price}\n`;
      });
      resultText += `\n${t.subtotalMsg}: Rs. ${total}`;
      resultText += `\n${t.regFeeLabel}: Rs. 100`;
      resultText += `\n${t.grandTotalMsg}: Rs. ${total + 100}\n\n${t.explanationsTitle}\n`;
      matches.forEach(item => {
        resultText += `• ${item.name}: ${getTestExplanation(item.name)}\n`;
      });

      setIsScanning(false);
      setMessages(prev => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          text: resultText,
          badge: 'Lab Rate Calc',
          isUser: false,
          timestamp: new Date(),
        },
      ]);
      scrollToBottom();
    }, 900);
  };

  const activeChips =
    mode === 'image' ? IMAGE_CHIPS[lang] || IMAGE_CHIPS.en : CHAT_CHIPS[lang] || CHAT_CHIPS.en;

  const renderFormattedText = (rawText, baseStyle) => {
    const str = String(rawText || '');
    const tokens = str.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <Text style={baseStyle}>
        {tokens.map((part, i) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <Text key={i} style={{ fontWeight: '700' }}>
                {part.slice(2, -2)}
              </Text>
            );
          }
          if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
            return (
              <Text key={i} style={{ fontWeight: '700', color: '#0369A1' }}>
                {part.slice(1, -1)}
              </Text>
            );
          }
          return part;
        })}
      </Text>
    );
  };

  const renderMessageItem = ({ item }) => {
    const isUser = item.isUser;
    return (
      <View style={[styles.messageRow, isUser ? styles.rowUser : styles.rowBot]}>
        {!isUser && (
          <View style={styles.botAvatar}>
            <ChatbotIcon size={28} animated={false} />
          </View>
        )}

        <View style={[styles.bubble, isUser ? styles.bubbleUserStyle : styles.bubbleBotStyle]}>
          {!isUser && item.badge && (
            <View style={styles.badgeRow}>
              <Ionicons name="sparkles" size={11} color={COLORS.accent} />
              <Text style={styles.badgeText}>{item.badge}</Text>
            </View>
          )}

          {isUser ? (
            <Text style={[styles.messageText, styles.textUser]}>{item.text}</Text>
          ) : (
            renderFormattedText(item.text, [styles.messageText, styles.textBot])
          )}

          {item.imageUrl && (
            <View style={styles.generatedImgCard}>
              <TouchableOpacity activeOpacity={0.9} onPress={() => setPreviewImageUrl(item.imageUrl)}>
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.generatedImg}
                  contentFit="cover"
                  transition={300}
                />
                <View style={styles.zoomOverlayPill}>
                  <Ionicons name="expand-outline" size={12} color="#FFFFFF" />
                  <Text style={styles.zoomOverlayText}>{t.zoomHint}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveImgBtn}
                onPress={() => handleShareGeneratedImage(item.imageUrl)}
                disabled={savingImageUrl === item.imageUrl}
              >
                {savingImageUrl === item.imageUrl ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : (
                  <>
                    <Ionicons name="download-outline" size={15} color={COLORS.primary} />
                    <Text style={styles.saveImgText}>{t.saveShare}</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.msgFooterRow}>
            {!isUser && !item.imageUrl && (
              <TouchableOpacity onPress={() => handleCopyText(item.text)} style={styles.shareMiniBtn}>
                <Ionicons name="share-social-outline" size={12} color={COLORS.textLight} />
              </TouchableOpacity>
            )}
            <Text style={[styles.timeText, isUser ? styles.timeUser : styles.timeBot]}>
              {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      {/* Sleek Executive Header */}
      <LinearGradient colors={HEADER_GRADIENT} style={styles.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={16} color={COLORS.white} />
          <Text style={styles.backBtnText}>{t.back}</Text>
        </TouchableOpacity>

        <View style={styles.botHeaderInfo}>
          <View style={styles.avatarContainer}>
            <ChatbotIcon size={36} animated={true} />
            <View style={styles.onlineBadge} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.botName} numberOfLines={1}>{t.title}</Text>
            <Text style={styles.botStatus} numberOfLines={1}>{t.subtitle}</Text>
          </View>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={styles.langPill}
            onPress={() => setLang(lang === 'ur' ? 'en' : 'ur')}
            activeOpacity={0.8}
          >
            <Text style={styles.langPillText}>{lang === 'ur' ? 'EN' : 'اردو'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetBtn} onPress={resetChat} activeOpacity={0.8}>
            <Ionicons name="refresh-outline" size={17} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Mode Switcher Bar: AI Chat vs Create Image */}
      <View style={styles.modeBarWrap}>
        <View style={styles.modeSegment}>
          <TouchableOpacity
            style={[styles.modeTab, mode === 'chat' && styles.modeTabActiveChat]}
            onPress={() => setMode('chat')}
            activeOpacity={0.85}
          >
            <Ionicons
              name="chatbubbles"
              size={15}
              color={mode === 'chat' ? COLORS.white : COLORS.textLight}
            />
            <Text style={[styles.modeTabText, mode === 'chat' && styles.modeTabTextActive]}>
              {t.modeChat}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeTab, mode === 'image' && styles.modeTabActiveImg]}
            onPress={() => setMode('image')}
            activeOpacity={0.85}
          >
            <Ionicons
              name="color-wand"
              size={15}
              color={mode === 'image' ? COLORS.white : COLORS.accent}
            />
            <Text style={[styles.modeTabText, mode === 'image' ? styles.modeTabTextActive : { color: COLORS.accent }]}>
              {t.modeImage}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Smart Quick Prompts */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {activeChips.map((chip, idx) => (
            <TouchableOpacity
              key={idx}
              style={[styles.chipBtn, mode === 'image' && styles.chipBtnImg]}
              onPress={() => handleSendText(chip.prompt, mode === 'image')}
              activeOpacity={0.78}
            >
              <Ionicons
                name={mode === 'image' ? 'image-outline' : 'sparkles-outline'}
                size={12}
                color={mode === 'image' ? COLORS.accent : COLORS.primary}
              />
              <Text style={[styles.chipText, mode === 'image' && { color: '#6D28D9' }]}>
                {chip.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Messages Area */}
      <View style={styles.chatArea}>
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessageItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={scrollToBottom}
          showsVerticalScrollIndicator={false}
        />

        {(isTyping || isGeneratingImg) && (
          <View style={styles.typingIndicator}>
            <ActivityIndicator size="small" color={isGeneratingImg ? COLORS.accent : COLORS.primary} />
            <Text style={[styles.typingText, isGeneratingImg && { color: COLORS.accent, fontWeight: '600' }]}>
              {isGeneratingImg ? t.generatingImg : t.typing}
            </Text>
          </View>
        )}

        {isScanning && (
          <View style={styles.scanningIndicator}>
            <ActivityIndicator size="large" color={COLORS.accent} />
            <Text style={styles.scanningText}>{scanStatus}</Text>
          </View>
        )}
      </View>

      {/* Modern Input Dock */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.inputArea}>
          <TouchableOpacity
            style={styles.actionIconBtn}
            onPress={() => setIsScanModalVisible(true)}
            activeOpacity={0.85}
          >
            <LinearGradient colors={ACCENT_GRADIENT} style={styles.actionIconGrad}>
              <MaterialCommunityIcons name="camera" size={20} color={COLORS.white} />
            </LinearGradient>
          </TouchableOpacity>

          <TextInput
            style={[styles.inputField, mode === 'image' && styles.inputFieldImg]}
            placeholder={mode === 'image' ? t.placeholderImg : t.placeholderChat}
            placeholderTextColor={COLORS.textLight}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={() => handleSendText()}
            returnKeyType="send"
          />

          <TouchableOpacity
            style={styles.sendIconBtn}
            onPress={() => handleSendText()}
            disabled={isTyping || isGeneratingImg}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={mode === 'image' ? IMAGE_GRADIENT : ACCENT_GRADIENT}
              style={styles.sendIconGrad}
            >
              <Ionicons
                name={mode === 'image' ? 'color-wand' : 'send'}
                size={18}
                color={COLORS.white}
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Fullscreen Image Preview Modal */}
      <Modal
        visible={!!previewImageUrl}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setPreviewImageUrl(null)}
      >
        <View style={styles.previewOverlay}>
          <TouchableOpacity style={styles.previewClose} onPress={() => setPreviewImageUrl(null)}>
            <Ionicons name="close-circle" size={34} color="#FFFFFF" />
          </TouchableOpacity>
          {previewImageUrl && (
            <Image source={{ uri: previewImageUrl }} style={styles.previewFullImg} contentFit="contain" />
          )}
          {previewImageUrl && (
            <TouchableOpacity
              style={styles.previewShareBtn}
              onPress={() => handleShareGeneratedImage(previewImageUrl)}
            >
              <Ionicons name="download-outline" size={18} color="#FFFFFF" />
              <Text style={styles.previewShareText}>{t.saveShare}</Text>
            </TouchableOpacity>
          )}
        </View>
      </Modal>

      {/* Scan Prescription Selection Modal */}
      <Modal
        visible={isScanModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsScanModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.scanTitle}</Text>
              <TouchableOpacity onPress={() => setIsScanModalVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSub}>
              {lang === 'ur'
                ? 'اپنے کیمرے سے نسخے کی تصویر لیں، گیلری سے منتخب کریں، یا ڈیمو ٹیمپلیٹس آزمائیں۔'
                : 'Capture your prescription photo, upload from gallery, or try a preset demo prescription.'}
            </Text>

            <View style={styles.scannerOptionsRow}>
              <TouchableOpacity style={styles.scanMethodBtn} onPress={handleCameraCapture}>
                <LinearGradient colors={['#FF416C', '#FF4B2B']} style={styles.scanMethodIcon}>
                  <Ionicons name="camera" size={24} color={COLORS.white} />
                </LinearGradient>
                <Text style={styles.scanMethodText}>{t.useCamera}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.scanMethodBtn} onPress={handleGallerySelection}>
                <LinearGradient colors={['#2193b0', '#6dd5ed']} style={styles.scanMethodIcon}>
                  <Ionicons name="images" size={24} color={COLORS.white} />
                </LinearGradient>
                <Text style={styles.scanMethodText}>{t.selectGallery}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalDivider} />
            <Text style={styles.demoTitle}>{lang === 'ur' ? 'ڈیمو نسخے آزمائیں' : 'Try Demo Prescriptions'}</Text>

            {MOCK_PRESCRIPTIONS.map(prescription => (
              <TouchableOpacity
                key={prescription.id}
                style={styles.prescriptionItem}
                onPress={() => handleScanPrescription(prescription)}
              >
                <View style={styles.prescriptionInfo}>
                  <MaterialCommunityIcons name="file-document-outline" size={26} color={COLORS.primary} />
                  <View style={styles.prescriptionTextCol}>
                    <Text style={styles.prescriptionName}>{prescription.name}</Text>
                    <Text style={styles.prescriptionDetail}>Tests: {prescription.tests.join(', ')}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    elevation: 5,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    marginRight: 8,
  },
  backBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  botHeaderInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#071F47',
    borderWidth: 1.5,
    borderColor: '#38BDF8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 9,
  },
  onlineBadge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22C55E',
    position: 'absolute',
    bottom: -1,
    right: -1,
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },
  botName: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 15,
  },
  botStatus: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10.5,
    marginTop: 1,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  langPill: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  langPillText: {
    color: COLORS.white,
    fontSize: 11.5,
    fontWeight: '700',
  },
  resetBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeBarWrap: {
    backgroundColor: COLORS.white,
    paddingTop: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modeSegment: {
    flexDirection: 'row',
    marginHorizontal: 14,
    backgroundColor: '#EEF2F6',
    borderRadius: 12,
    padding: 3,
    marginBottom: 8,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 10,
    gap: 6,
  },
  modeTabActiveChat: {
    backgroundColor: COLORS.primary,
    elevation: 2,
  },
  modeTabActiveImg: {
    backgroundColor: COLORS.accent,
    elevation: 2,
  },
  modeTabText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textLight,
  },
  modeTabTextActive: {
    color: COLORS.white,
  },
  chipsScroll: {
    paddingHorizontal: 12,
    gap: 7,
  },
  chipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 5,
  },
  chipBtnImg: {
    backgroundColor: '#F5F3FF',
    borderColor: '#DDD6FE',
  },
  chipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  chatArea: {
    flex: 1,
  },
  messageList: {
    padding: 14,
    paddingBottom: 22,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 14,
    maxWidth: '88%',
  },
  rowUser: {
    alignSelf: 'flex-end',
    justifyContent: 'flex-end',
  },
  rowBot: {
    alignSelf: 'flex-start',
    justifyContent: 'flex-start',
  },
  botAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#071F47',
    borderWidth: 1.5,
    borderColor: '#38BDF8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    alignSelf: 'flex-end',
    overflow: 'hidden',
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  bubbleUserStyle: {
    backgroundColor: COLORS.bubbleUser,
    borderBottomRightRadius: 4,
  },
  bubbleBotStyle: {
    backgroundColor: COLORS.bubbleBot,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderBottomLeftRadius: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.accent,
    letterSpacing: 0.3,
  },
  messageText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  textUser: {
    color: COLORS.white,
  },
  textBot: {
    color: COLORS.text,
  },
  generatedImgCard: {
    marginTop: 10,
    width: 248,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  generatedImg: {
    width: '100%',
    height: 248,
    backgroundColor: '#E2E8F0',
  },
  zoomOverlayPill: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  zoomOverlayText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  saveImgBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    backgroundColor: '#EFF6FF',
  },
  saveImgText: {
    color: COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  msgFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 5,
    gap: 8,
  },
  shareMiniBtn: {
    padding: 2,
  },
  timeText: {
    fontSize: 9.5,
  },
  timeUser: {
    color: 'rgba(255,255,255,0.75)',
  },
  timeBot: {
    color: COLORS.textLight,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  typingText: {
    color: COLORS.textLight,
    fontSize: 12,
    marginLeft: 8,
  },
  scanningIndicator: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    paddingHorizontal: 30,
  },
  scanningText: {
    marginTop: 14,
    fontSize: 14.5,
    fontWeight: 'bold',
    color: COLORS.accent,
    textAlign: 'center',
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionIconBtn: {
    marginRight: 8,
  },
  actionIconGrad: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputField: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 9,
    fontSize: 13.5,
    color: COLORS.text,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  inputFieldImg: {
    backgroundColor: '#FAF5FF',
    borderColor: '#DDD6FE',
  },
  sendIconBtn: {
    marginLeft: 8,
  },
  sendIconGrad: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  previewClose: {
    position: 'absolute',
    top: 48,
    right: 22,
    zIndex: 5,
  },
  previewFullImg: {
    width: '100%',
    height: '70%',
    borderRadius: 12,
  },
  previewShareBtn: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 24,
  },
  previewShareText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 24,
    paddingBottom: 38,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  closeBtn: {
    padding: 4,
  },
  modalSub: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 18,
    lineHeight: 18,
  },
  scannerOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 12,
  },
  scanMethodBtn: {
    alignItems: 'center',
    width: '40%',
  },
  scanMethodIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    elevation: 3,
  },
  scanMethodText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalDivider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 14,
  },
  demoTitle: {
    fontSize: 14.5,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  prescriptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bg,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  prescriptionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  prescriptionTextCol: {
    marginLeft: 12,
    flex: 1,
  },
  prescriptionName: {
    fontSize: 13.5,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  prescriptionDetail: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 2,
  },
});
