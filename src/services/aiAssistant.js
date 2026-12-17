// src/services/aiAssistant.js
// Free AI Chat + Free Image Generation + Complete PINUM Hospital & App Knowledge Engine

const FLUX_SPACE_URL = 'https://black-forest-labs-flux-1-schnell.hf.space/gradio_api/call/infer';
const POLLINATIONS_TEXT_URL = 'https://text.pollinations.ai/';

const PINUM_SYSTEM_PROMPT = `You are the official "PINUM AI Assistant" built inside the AECH PINUM Cancer Hospital mobile app (Faisalabad, Pakistan).
Answer concisely, warmly, and accurately in the language the user writes in (English or Urdu).

COMPLETE VERIFIED KNOWLEDGE ABOUT THIS APP & PINUM HOSPITAL:
1. Hospital: AECH PINUM Cancer Hospital (Atomic Energy Cancer Hospital, PAEC), Jail Road / Dr. Tusi Road, Faisalabad, Punjab, Pakistan. Website: www.pinum.org.pk | Support Email: info@pinum.org.pk.
2. Direct Appointment & Reception Phone: 041-8581706 (call from Appointment screen or Location screen).
3. Hospital Timings:
   - Regular Hours: Monday to Saturday, 08:00 AM to 08:30 PM.
   - OPD Doctor Consultation: Monday to Thursday & Saturday, 08:00 AM to 02:30 PM.
   - Friday Prayer Break: 12:30 PM to 02:30 PM (Morning OPD 08:00 AM - 12:30 PM).
   - Sunday & Public Holidays: Closed.
   - IMPORTANT: PINUM does NOT have a 24/7 emergency department.
4. App Tabs & Features:
   - Home: Live hospital open/closed status clock, Patient Portal login banner, Sehat Sahulat Punjab Health Card guide, Home Sampling service (Rs. 500 charges, call 0336-1634118), quick service cards, and this AI Bot.
   - Reports / Patient Portal: Login using PIN/MR number & code to download and print clean A4 PDF laboratory reports.
   - Lab Tests / Lab Rates: Live search for all lab test prices. NOTE: All Radiology & Nuclear Medicine scans/tests (PET/CT, Gamma Camera, Bone/Renal/Thyroid scans) require prior appointment — NO walk-in.
   - Doctors & Departments: Specialist directories in Nuclear Medicine, Clinical Oncology, Radiotherapy, Radiology, Pathology, and Medical Physics.
   - Timings: Live open/closed status & full OPD schedule.
   - News & Forms: Latest hospital announcements plus downloadable Doctor Rotation Form & Internship Form PDFs.
   - Gallery & Location: Hospital photo gallery, Faisalabad map directions, and contact links.
   - Sehat Card Guide: Free cancer treatment coverage up to Rs. 1,000,000 under Punjab Sehat Sahulat Card for eligible CNIC holders.
   - PINUM IT Team: Dr. Muhammad Shahbaz (Head of Department & IT Coordinator), Muhammad Shafiq (Senior Software Engineer / Principal Scientist, Incharge IT Branch), Toqueer Ahmad (IT Support Engineer), Ijaz (Hardware Specialist), Muhammad Bilal (Network Specialist), Abrar Hussain (Junior Programmer & Developer of this PINUM App).
   - AI Bot Features: Ask anything about the PINUM app/hospital, scan lab prescriptions with Camera/Gallery for instant rate estimates, or switch to "Create Image" mode to generate AI images for free.

Do NOT invent fake phone numbers, fake prices, or claim there is a 24/7 emergency room. If asked for medical diagnosis, advise consulting a qualified PINUM doctor.`;

/**
 * Local bilingual knowledge fallback ensuring accurate app guidance even offline.
 */
export function getLocalPinumReply(rawQuery, lang = 'en', rates = []) {
  const q = (rawQuery || '').toLowerCase();
  const isUr = lang === 'ur' || /[\u0600-\u06FF]/.test(rawQuery || '');

  // Check if asking about a specific test rate from live database
  if (Array.isArray(rates) && rates.length > 0 && (q.includes('rate') || q.includes('price') || q.includes('fee') || q.includes('cost') || q.includes('قیمت') || q.includes('فیس') || q.includes('ریٹ') || q.includes('cbc') || q.includes('tsh') || q.includes('urea') || q.includes('creatinine') || q.includes('sugar') || q.includes('pet') || q.includes('scan'))) {
    const cleanTokens = q
      .replace(/what|is|the|rate|price|fee|cost|of|for|test|lab|please|tell|me|کی|کا|کتنا|ریٹ|فیس|قیمت/g, ' ')
      .split(/\s+/)
      .filter(tok => tok.length >= 2);

    const matched = rates.filter(r => {
      const name = (r.serviceName || '').toLowerCase();
      return cleanTokens.some(tok => name.includes(tok));
    }).slice(0, 6);

    if (matched.length > 0) {
      const lines = matched.map(m => `• ${m.serviceName}: Rs. ${m.rate}`).join('\n');
      return isUr
        ? `📊 پینم لیب ریٹس کے مطابق درج ذیل ٹیسٹ ملے ہیں:\n\n${lines}\n\nℹ️ نوٹ: ریڈیالوجی اور نیوکلیئر میڈیسن ٹیسٹ (PET/CT، اسکینز) صرف پیشگی اپائنٹمنٹ (041-8581706) پر ہوتے ہیں، واک ان دستیاب نہیں۔`
        : `📊 Matching active PINUM test rates:\n\n${lines}\n\nℹ️ Note: Radiology & Nuclear Medicine scans require a prior appointment (041-8581706) — walk-in is not available.`;
    }
  }

  if (q.includes('appointment') || q.includes('book') || q.includes('call') || q.includes('number') || q.includes('phone') || q.includes('اپائنٹمنٹ') || q.includes('نمبر') || q.includes('فون') || q.includes('کال')) {
    return isUr
      ? '📅 ڈائریکٹ ڈاکٹر اپائنٹمنٹ اور ریسیپشن کے لیے ہسپتال کے آفیشل نمبر **041-8581706** پر کال کریں (پیر تا ہفتہ صبح 8:00 تا دوپہر 2:30 بجے)۔\n🏠 گھر بیٹھے لیب سیمپلنگ کے لیے (چارجز Rs. 500): **0336-1634118** پر رابطہ کریں۔\n⚠️ پینم ہسپتال میں 24/7 ایمرجنسی کی سہولت موجود نہیں ہے۔'
      : '📅 For direct Doctor Appointments & Reception, call **041-8581706** (Mon–Sat OPD: 08:00 AM – 02:30 PM).\n🏠 For Home Blood Sampling (Rs. 500 charges), call **0336-1634118**.\n⚠️ Note: PINUM does not offer a 24/7 emergency facility.';
  }

  if (q.includes('timing') || q.includes('hours') || q.includes('open') || q.includes('close') || q.includes('emergency') || q.includes('اوقات') || q.includes('ٹائم') || q.includes('کھلا') || q.includes('ایمرجنسی')) {
    return isUr
      ? '🕒 پینم کینسر ہسپتال کے اوقاتِ کار:\n• پیر تا ہفتہ (عمومی اوقات): صبح 8:00 تا رات 8:30 بجے\n• او پی ڈی / ڈاکٹر مشورہ: صبح 8:00 تا دوپہر 2:30 بجے\n• جمعۃ المبارک وقفہ: دوپہر 12:30 تا 2:30 بجے\n• اتوار و سرکاری تعطیلات: بند\n⚠️ نوٹ: ہسپتال میں 24/7 ایمرجنسی کی سہولت نہیں ہے۔'
      : '🕒 PINUM Hospital Timings:\n• General Hours (Mon–Sat): 08:00 AM – 08:30 PM\n• OPD Consultations: 08:00 AM – 02:30 PM\n• Friday Break: 12:30 PM – 02:30 PM\n• Sunday & Holidays: Closed\n⚠️ PINUM does not operate a 24/7 Emergency unit.';
  }

  if (q.includes('report') || q.includes('pdf') || q.includes('login') || q.includes('portal') || q.includes('download') || q.includes('رپورٹ') || q.includes('لاگ ان') || q.includes('پورٹل')) {
    return isUr
      ? '📄 آن لائن لیب رپورٹس دیکھنے کا طریقہ:\n1. ہوم اسکرین پر **"Reports"** ٹیب یا **"Login Now"** بٹن دبائیں۔\n2. اپنا Patient MR/PIN نمبر اور پاس ورڈ درج کریں۔\n3. ڈیش بورڈ سے اپنی تمام لیب رپورٹس صاف A4 سائز PDF میں دیکھیں اور ڈاؤن لوڈ/پرنٹ کریں۔'
      : '📄 Viewing Your Lab Reports:\n1. Tap **"Reports"** on the bottom bar or **"Login Now"** on Home.\n2. Sign in with your Patient PIN/MR number and code.\n3. Open your Patient Dashboard to view, download, or print single-page A4 PDF lab reports.';
  }

  if (q.includes('sehat') || q.includes('card') || q.includes('punjab') || q.includes('free') || q.includes('صحت') || q.includes('کارڈ') || q.includes('مفت')) {
    return isUr
      ? '💳 پنجاب صحت سہولت کارڈ (Rs. 1,000,000 حد):\nاہل شہری اپنا اصل قومی شناختی کارڈ (CNIC) اور ڈاکٹر ریفرل لیٹر لا کر ہسپتال کے ہیلتھ کارڈ کاؤنٹر سے مفت کینسر علاج، کیموتھیراپی اور ادویات کی سہولت حاصل کر سکتے ہیں۔ مکمل رہنمائی ہوم اسکرین کے سبز "Sehat Card Guide" کارڈ میں موجود ہے۔'
      : '💳 Punjab Health Card (Sehat Sahulat – Rs. 1,000,000 Limit):\nEligible CNIC holders receive free cancer treatment, chemotherapy & medicines at PINUM. Bring your original CNIC & medical referral, or tap the green "Complete Guide & Steps" card on Home for full eligibility details.';
  }

  if (q.includes('home sampl') || q.includes('500') || q.includes('0336') || q.includes('گھر') || q.includes('سیمپل')) {
    return isUr
      ? '🏠 ہوم بلڈ سیمپلنگ سروس:\nگھر بیٹھے معیاری لیب ٹیسٹ سیمپلنگ کروائیں (سروس چارجز: صرف Rs. 500)۔\nبکنگ کے لیے کال کریں: **0336-1634118**'
      : '🏠 Home Sampling Service:\nGet blood samples collected at your doorstep (Service Charges: Rs. 500 only).\nCall to book: **0336-1634118**';
  }

  if (q.includes('it team') || q.includes('developer') || q.includes('abrar') || q.includes('shahbaz') || q.includes('shafiq') || q.includes('آئی ٹی') || q.includes('ٹیم') || q.includes('بنائی')) {
    return isUr
      ? '💻 پینم آئی ٹی و سافٹ ویئر ڈویژن:\n• ڈاکٹر محمد شہباز — سربراہ شعبہ و آئی ٹی کوآرڈینیٹر\n• محمد شفیق — سینئر سافٹ ویئر انجینئر / پرنسپل سائنٹسٹ (انچارج آئی ٹی برانچ)\n• توقیر احمد — آئی ٹی سپورٹ انجینئر\n• اعجاز — ہارڈویئر اسپیشلسٹ\n• محمد بلال — نیٹ ورک اسپیشلسٹ\n• ابرار حسین — جونیئر پروگرامر و پینم موبائل ایپ ڈویلپر'
      : '💻 PINUM IT & Software Division:\n• Dr. Muhammad Shahbaz — Head of Department & IT Coordinator\n• Muhammad Shafiq — Senior Software Engineer / Principal Scientist (Incharge IT Branch)\n• Toqueer Ahmad — IT Support Engineer\n• Ijaz — Hardware Specialist\n• Muhammad Bilal — Network Specialist\n• Abrar Hussain — Junior Programmer & Developer of this PINUM App';
  }

  if (q.includes('form') || q.includes('internship') || q.includes('rotation') || q.includes('news') || q.includes('فارم') || q.includes('انٹرن') || q.includes('نیوز')) {
    return isUr
      ? '📰 نیوز اور فارمز:\nہوم اسکرین پر **"News"** سیکشن کھولیں جہاں آپ ہسپتال کے تازہ ترین اعلانات کے ساتھ **Doctor Rotation Form** اور **Internship Form** کی PDF فائلیں ڈاؤن لوڈ اور اوپن کر سکتے ہیں۔'
      : '📰 News & Official Forms:\nOpen **"News"** from the Home screen grid to read latest hospital announcements and download/open the **Doctor Rotation Form** & **Internship Form** PDFs.';
  }

  if (q.includes('doctor') || q.includes('department') || q.includes('nuclear') || q.includes('radiology') || q.includes('ڈاکٹر') || q.includes('شعبہ')) {
    return isUr
      ? '👨‍⚕️ شعبہ جات اور ماہر ڈاکٹرز:\nپینم ہسپتال میں نیوکلیئر میڈیسن، آنکولوجی، ریڈیوتھیراپی، ریڈیالوجی، میڈیکل فزکس اور پیتھالوجی کے ماہرین موجود ہیں۔ ہوم اسکرین پر **Doctors** اور **Departments** میں مکمل تفصیل دیکھیں۔'
      : '👨‍⚕️ Specialists & Departments:\nBrowse **Doctors** and **Departments** on the Home screen for Nuclear Medicine, Clinical Oncology, Radiotherapy, Radiology, Medical Physics & Pathology details.';
  }

  if (q.includes('location') || q.includes('address') || q.includes('where') || q.includes('پتہ') || q.includes('لوکیشن') || q.includes('کہاں')) {
    return isUr
      ? '📍 پتہ: اٹامک انرجی کینسر ہسپتال (PINUM)، جیل روڈ / ڈاکٹر طوسی روڈ، فیصل آباد، پنجاب، پاکستان۔\nنقشہ دیکھنے کے لیے ہوم اسکرین پر **Location** کھولیں۔'
      : '📍 Address: AECH PINUM Cancer Hospital, Jail Road / Dr. Tusi Road, Faisalabad, Punjab, Pakistan.\nOpen **Location** on Home for interactive map directions.';
  }

  if (q.includes('app') || q.includes('feature') || q.includes('help') || q.includes('guide') || q.includes('معلومات') || q.includes('مدد') || q.includes('ایپ')) {
    return isUr
      ? '📱 پینم ایپ کی مکمل سہولیات:\n• **Reports / Portal:** مریض کی لاگ ان اور A4 PDF لیب رپورٹس\n• **Lab Tests:** ٹیسٹ ریٹس (نیوکلیئر/ریڈیالوجی اسکین صرف اپائنٹمنٹ پر)\n• **Appointment:** ڈائریکٹ نمبر `041-8581706`\n• **Home Sampling:** `0336-1634118` (Rs. 500)\n• **Sehat Card:** 10 لاکھ روپے تک مفت کینسر علاج رہنمائی\n• **News & Forms:** ڈاکٹر روٹیشن اور انٹرن شپ فارمز\n• **Doctors, Departments, Timings, Gallery, Location, IT Team**\n• **AI Studio:** سوال پوچھیں، نسخہ اسکین کریں یا **"Create Image"** موڈ سے مفت AI تصاویر بنائیں!'
      : '📱 Complete PINUM App Features:\n• **Reports / Portal:** Patient login & A4 PDF lab report download\n• **Lab Tests:** Test fee directory (Radiology & Nuclear Med by appointment only)\n• **Appointment:** Direct Reception line `041-8581706`\n• **Home Sampling:** Call `0336-1634118` (Rs. 500)\n• **Sehat Card Guide:** Free cancer care up to Rs. 1,000,000\n• **News & Forms:** Announcements, Doctor Rotation & Internship Forms\n• **Doctors, Departments, Timings, Gallery, Location & IT Team**\n• **AI Bot & Image Studio:** Full Q&A, prescription scan & free AI image creation!';
  }

  if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('salam') || q.includes('سلام') || q.includes('ہیلو')) {
    return isUr
      ? 'وعلیکم السلام! میں آپ کا **پینم اے آئی اسسٹنٹ** ہوں۔ آپ مجھ سے ایپ کے کسی بھی فیچر، لیب ریٹس، اپائنٹمنٹ، صحت کارڈ یا ہسپتال کے اوقات کے بارے میں پوچھ سکتے ہیں — یا **"Create Image"** آن کر کے کوئی بھی تصویر مفت بنوا سکتے ہیں!'
      : 'Hello! I am your **PINUM AI Assistant**. Ask me anything about the PINUM app, lab test rates, appointments, Sehat Card, timings, or switch to **"Create Image"** to generate free AI images!';
  }

  return null;
}

/**
 * Ask PINUM AI (uses live free AI LLM + PINUM App context, with smart local fallback).
 */
export async function askPinumAI(userText, lang = 'en', rates = [], history = []) {
  // Check exact live lab rate queries first so test fees are always exact from DB
  const lower = (userText || '').toLowerCase();
  const isRateQuestion =
    lower.includes('rate') ||
    lower.includes('price') ||
    lower.includes('fee') ||
    lower.includes('cost') ||
    lower.includes('قیمت') ||
    lower.includes('فیس') ||
    lower.includes('ریٹ');

  if (isRateQuestion) {
    const exactLocal = getLocalPinumReply(userText, lang, rates);
    if (exactLocal) return { text: exactLocal, source: 'database' };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 14000);

    const recentMsgs = (history || [])
      .filter(m => m && m.text && !m.imageUrl)
      .slice(-4)
      .map(m => ({ role: m.isUser ? 'user' : 'assistant', content: m.text.slice(0, 400) }));

    const response = await fetch(POLLINATIONS_TEXT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        messages: [
          { role: 'system', content: PINUM_SYSTEM_PROMPT },
          ...recentMsgs,
          { role: 'user', content: userText },
        ],
      }),
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const reply = (await response.text()).trim();
      if (reply && reply.length > 2 && !reply.startsWith('{')) {
        return { text: reply, source: 'ai' };
      }
    }
  } catch (_err) {
    // Fall back silently to local PINUM Knowledge Engine
  }

  const fallback = getLocalPinumReply(userText, lang, rates);
  if (fallback) {
    return { text: fallback, source: 'knowledge' };
  }

  const isUr = lang === 'ur' || /[\u0600-\u06FF]/.test(userText || '');
  return {
    text: isUr
      ? 'میں پینم ایپ اور ہسپتال کے تمام شعبہ جات، لیب ریٹس، اپائنٹمنٹ (041-8581706)، رپورٹس اور صحت کارڈ کے بارے میں رہنمائی کر سکتا ہوں۔ تصویر بنانے کے لیے اوپر **"Create Image"** بٹن دبائیں یا نسخہ اسکین کریں!'
      : 'I can guide you on every PINUM App feature — Lab Reports, Test Rates, Direct Appointment (041-8581706), Sehat Card, Doctors, Timings, and Forms. Tap **"Create Image"** above to generate free AI images or tap the camera to scan a prescription!',
    source: 'fallback',
  };
}

/**
 * Detect whether user text asks to generate an image.
 */
export function extractImagePrompt(rawText) {
  const txt = (rawText || '').trim();
  const lower = txt.toLowerCase();
  const prefixes = ['/imagine ', '/image ', 'create image of ', 'generate image of ', 'create an image of ', 'generate an image of ', 'create image ', 'generate image ', 'draw ', 'make image of '];
  for (const p of prefixes) {
    if (lower.startsWith(p)) {
      return txt.slice(p.length).trim() || txt;
    }
  }
  if (
    /^(create|generate|make|draw)\s+(an?\s+)?(image|picture|photo|logo|poster|illustration)\b/i.test(txt) ||
    txt.includes('تصویر بنائیں') ||
    txt.includes('تصویر بناؤ') ||
    txt.includes('امیج بنائیں')
  ) {
    return txt;
  }
  return null;
}

/**
 * Parse Gradio SSE text response and return the generated file URL.
 */
function parseGradioImageUrl(sseText) {
  if (!sseText) return null;
  const lines = sseText.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('data:')) {
      const payload = line.slice(5).trim();
      try {
        const parsed = JSON.parse(payload);
        if (Array.isArray(parsed) && parsed[0] && parsed[0].url) {
          return parsed[0].url;
        }
      } catch (_e) {
        // Ignore partial non-JSON SSE lines
      }
    }
  }
  return null;
}

/**
 * Generate an AI image for free using Black Forest Labs FLUX.1-schnell public Gradio API.
 */
export async function generateFreeAIImage(prompt) {
  const cleanPrompt = (prompt || '').trim();
  if (!cleanPrompt) {
    throw new Error('Please describe the image you want to create.');
  }

  // Primary: Free keyless FLUX.1-schnell Gradio REST Space
  try {
    const c1 = new AbortController();
    const t1 = setTimeout(() => c1.abort(), 15000);
    const triggerRes = await fetch(FLUX_SPACE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: c1.signal,
      body: JSON.stringify({
        data: [cleanPrompt, 0, true, 512, 512, 4],
      }),
    });
    clearTimeout(t1);

    if (triggerRes.ok) {
      const { event_id } = await triggerRes.json();
      if (event_id) {
        const c2 = new AbortController();
        const t2 = setTimeout(() => c2.abort(), 45000);
        const sseRes = await fetch(`${FLUX_SPACE_URL}/${event_id}`, { signal: c2.signal });
        clearTimeout(t2);
        if (sseRes.ok) {
          const sseText = await sseRes.text();
          const imageUrl = parseGradioImageUrl(sseText);
          if (imageUrl) {
            return { imageUrl, model: 'FLUX.1-schnell (Free)' };
          }
        }
      }
    }
  } catch (_err) {
    // Try secondary fallback below
  }

  // Secondary Fallback: Pollinations.ai free endpoint
  const seed = Math.floor(Math.random() * 1000000);
  const pollUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanPrompt)}?width=512&height=512&nologo=true&seed=${seed}`;
  const c3 = new AbortController();
  const t3 = setTimeout(() => c3.abort(), 25000);
  const pRes = await fetch(pollUrl, { signal: c3.signal });
  clearTimeout(t3);

  const ct = pRes.headers.get('content-type') || '';
  if (pRes.ok && ct.includes('image')) {
    return { imageUrl: pollUrl, model: 'Pollinations AI (Free)' };
  }

  throw new Error('Free AI image server is busy right now. Please try again in a few seconds.');
}
