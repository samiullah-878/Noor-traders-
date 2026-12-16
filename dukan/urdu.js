// urdu.js — v2.524.0 (17 Dec 2026): Roman → Urdu harf, BINA AI — website (dukan/qatar.js: category / item ka Urdu naam na ho to) + app (web-dukan.js: rack ke Urdu naam ka placeholder).
//   pc/urdu-names.js ke roman2ur ki HUBAHU copy (RDICT … roman2ur) — ek badlo to doosra bhi. Sirf andaza: malik / PC ka likha naam hamesha pehle.

const RDICT = { ka: 'کا', ki: 'کی', ke: 'کے', ko: 'کو', se: 'سے', ne: 'نے', mein: 'میں', main: 'میں', me: 'میں', aur: 'اور', or: 'اور', ya: 'یا', par: 'پر', pe: 'پے', tak: 'تک', bhi: 'بھی', hai: 'ہے', hain: 'ہیں', tha: 'تھا', nahi: 'نہیں', nai: 'نہیں', na: 'نہ',
  wala: 'والا', wali: 'والی', wale: 'والے', walal: 'والا', diya: 'دیا', diye: 'دیئے', di: 'دی', liya: 'لیا', liye: 'لیے', li: 'لی', gaya: 'گیا', gaye: 'گئے', aya: 'آیا', aaya: 'آیا', aaye: 'آئے', aye: 'آئے', de: 'دے', le: 'لے', do: 'دو', lo: 'لو', dena: 'دینا', lena: 'لینا', mila: 'ملا', mile: 'ملے',
  kharcha: 'خرچہ', kharche: 'خرچے', kharchay: 'خرچے', dukan: 'دکان', dukaan: 'دکان', godam: 'گودام', maal: 'مال', mal: 'مال', saman: 'سامان', samaan: 'سامان', chai: 'چائے', pani: 'پانی', paani: 'پانی', doodh: 'دودھ', dudh: 'دودھ', roti: 'روٹی', khana: 'کھانا', naan: 'نان', nan: 'نان', sabzi: 'سبزی', gosht: 'گوشت', murgi: 'مرغی', anday: 'انڈے', ande: 'انڈے', cheeni: 'چینی', chini: 'چینی', ghee: 'گھی', tail: 'تیل', oil: 'آئل', sabun: 'صابن', bijli: 'بجلی', bill: 'بل', kiraya: 'کرایہ', kiraaya: 'کرایہ', petrol: 'پیٹرول', diesel: 'ڈیزل', gari: 'گاڑی', gaari: 'گاڑی', gaadi: 'گاڑی', rickshaw: 'رکشہ', riksha: 'رکشہ', bike: 'بائیک', car: 'کار', loader: 'لوڈر', mazdoori: 'مزدوری', mazdori: 'مزدوری', majdoori: 'مزدوری', safai: 'صفائی', tankhwah: 'تنخواہ', tankha: 'تنخواہ', salary: 'سیلری', advance: 'ایڈوانس', cash: 'کیش', bank: 'بینک', hbl: 'ایچ بی ایل', jazzcash: 'جاز کیش', easypaisa: 'ایزی پیسہ', raast: 'راست', sale: 'سیل', purchase: 'پرچیز', wasooli: 'وصولی', wasoli: 'وصولی', wapas: 'واپس', wapis: 'واپس', udhar: 'ادھار', udhaar: 'ادھار', baqi: 'باقی', baaqi: 'باقی', paise: 'پیسے', paisay: 'پیسے', rupay: 'روپے', rupee: 'روپے', rs: 'روپے',
  larka: 'لڑکا', larke: 'لڑکے', larkay: 'لڑکے', sahib: 'صاحب', sahab: 'صاحب', bhai: 'بھائی', haji: 'حاجی', malik: 'مالک', chacha: 'چاچا', chachu: 'چاچو', ustad: 'استاد', mistri: 'مستری', driver: 'ڈرائیور', mobile: 'موبائل', load: 'لوڈ', card: 'کارڈ', repair: 'ریپیئر', paint: 'پینٹ', tala: 'تالا', chabi: 'چابی', shopper: 'شاپر', shoppers: 'شاپر', bag: 'بیگ', thaila: 'تھیلا', register: 'رجسٹر', printer: 'پرنٹر', roll: 'رول', tape: 'ٹیپ', gate: 'گیٹ', pass: 'پاس', transfer: 'ٹرانسفر', note: 'نوٹ', wajah: 'وجہ', ghalti: 'غلطی', galti: 'غلطی', kam: 'کم', zyada: 'زیادہ', ziada: 'زیادہ', poora: 'پورا', pura: 'پورا', aadha: 'آدھا', adha: 'آدھا', aaj: 'آج', aj: 'آج', kal: 'کل', subah: 'صبح', sham: 'شام', raat: 'رات', din: 'دن', hafta: 'ہفتہ', mahina: 'مہینہ', for: 'فار', of: 'آف', and: 'اینڈ', the: 'دی', default: 'ڈیفالٹ', akhrajat: 'اخراجات', karyana: 'کریانہ', store: 'اسٹور', traders: 'ٹریڈرز', trader: 'ٹریڈر', noor: 'نور', khata: 'کھاتہ', parchi: 'پرچی', counter: 'کاؤنٹر', factory: 'فیکٹری', packing: 'پیکنگ', packet: 'پیکٹ', carton: 'کارٹن', ctn: 'کارٹن', pcs: 'پیس', kg: 'کلو', kilo: 'کلو', gm: 'گرام', gram: 'گرام', liter: 'لیٹر', litre: 'لیٹر',
  muhammad: 'محمد', mohammad: 'محمد', muhammed: 'محمد', ahmad: 'احمد', ahmed: 'احمد', ali: 'علی', hassan: 'حسن', hasan: 'حسن', hussain: 'حسین', husain: 'حسین', haseeb: 'حسیب', saim: 'صائم', arman: 'ارمان', bilal: 'بلال', zeeshan: 'ذیشان', usman: 'عثمان', umar: 'عمر', umer: 'عمر', imran: 'عمران', waleed: 'ولید', asif: 'آصف', kashif: 'کاشف', adnan: 'عدنان', faisal: 'فیصل', abdullah: 'عبداللہ', abdul: 'عبد', rehman: 'رحمان', rahman: 'رحمان', samiullah: 'سمیع اللہ', sami: 'سمیع', zahid: 'زاہد', shahid: 'شاہد', khalid: 'خالد', tariq: 'طارق', nadeem: 'ندیم', naveed: 'نوید', javed: 'جاوید', jamil: 'جمیل', hamza: 'حمزہ', haider: 'حیدر', farhan: 'فرحان', rizwan: 'رضوان', irfan: 'عرفان', salman: 'سلمان', sajid: 'ساجد', majid: 'ماجد', raza: 'رضا', yasir: 'یاسر', qasim: 'قاسم', aslam: 'اسلم', akram: 'اکرم', azam: 'اعظم', anwar: 'انور', gillu: 'گلو', sonu: 'سونو', shan: 'شان', ashfaq: 'اشفاق', akhtar: 'اختر', iqbal: 'اقبال', rafiq: 'رفیق', shafiq: 'شفیق', zubair: 'زبیر', ijaz: 'اعجاز', ejaz: 'اعجاز', mushtaq: 'مشتاق', ishaq: 'اسحاق', ishfaq: 'اشفاق', kamran: 'کامران', nouman: 'نعمان', noman: 'نعمان', sohail: 'سہیل', faheem: 'فہیم', rafay: 'رافع', machine: 'مشین', tea: 'ٹی', bundle: 'بنڈل', cement: 'سیمنٹ', wire: 'وائر', light: 'لائٹ', bulb: 'بلب', fan: 'فین', water: 'واٹر', cooler: 'کولر', glass: 'گلاس', cup: 'کپ', plate: 'پلیٹ', box: 'باکس', dabba: 'ڈبہ', bori: 'بوری', katta: 'کٹا', kattay: 'کٹے', rassi: 'رسی', gas: 'گیس', cylinder: 'سلنڈر', labour: 'لیبر', labor: 'لیبر', delivery: 'ڈیلیوری', rent: 'رینٹ', fuel: 'فیول', service: 'سروس', tyre: 'ٹائر', tire: 'ٹائر', puncture: 'پنکچر', challan: 'چالان', chalan: 'چالان', dawai: 'دوائی', medicine: 'میڈیسن', doctor: 'ڈاکٹر', fridge: 'فریج', ac: 'اے سی', rack: 'ریک', bharo: 'بھرو', bhara: 'بھرا', patti: 'پٹی', gillo: 'گلو',
  dobara: 'دوبارہ', dubara: 'دوبارہ', dobarah: 'دوبارہ', glue: 'گلو', sweeper: 'سویپر', cleaner: 'کلینر', helper: 'ہیلپر', paper: 'پیپر', office: 'آفس',
  internet: 'انٹرنیٹ', wifi: 'وائی فائی', recharge: 'ریچارج', balance: 'بیلنس', stationery: 'سٹیشنری', stationary: 'سٹیشنری', pen: 'پین', copy: 'کاپی',
  photocopy: 'فوٹو کاپی', nashta: 'ناشتہ', lunch: 'لنچ', dinner: 'ڈنر', mithai: 'مٹھائی', bonus: 'بونس', chanda: 'چندہ', sadqa: 'صدقہ', sadka: 'صدقہ',
  khairat: 'خیرات', committee: 'کمیٹی', kameti: 'کمیٹی', electrician: 'الیکٹریشن', plumber: 'پلمبر', mazdoor: 'مزدور', parking: 'پارکنگ', dawa: 'دوا',
  hospital: 'ہسپتال', school: 'اسکول', fees: 'فیس', fee: 'فیس', naya: 'نیا', nayi: 'نئی', naye: 'نئے', purana: 'پرانا', purani: 'پرانی', band: 'بند',
  theek: 'ٹھیک', thik: 'ٹھیک', saaf: 'صاف', saf: 'صاف' };
const RCONS = [['kh', 'خ'], ['gh', 'غ'], ['sh', 'ش'], ['ch', 'چ'], ['zh', 'ژ'], ['th', 'تھ'], ['ph', 'پھ'], ['bh', 'بھ'], ['dh', 'دھ'], ['jh', 'جھ'], ['rh', 'رھ'], ['lh', 'لھ'], ['mh', 'مھ'], ['nh', 'نھ'], ['ck', 'ک']];
const RONE = { b: 'ب', p: 'پ', t: 'ت', d: 'د', r: 'ر', z: 'ز', s: 'س', f: 'ف', q: 'ق', k: 'ک', g: 'گ', l: 'ل', m: 'م', n: 'ن', w: 'و', v: 'و', h: 'ہ', y: 'ی', j: 'ج', c: 'ک', x: 'کس' };
const RV = c => c === 'a' || c === 'e' || c === 'i' || c === 'o' || c === 'u';
function romWord(w) {
  const lw = String(w).toLowerCase(); if (RDICT[lw]) return RDICT[lw];
  const s = lw.replace(/([b-df-hj-np-tv-z])\1+/g, '$1');   // ll → l (vowel ke jore aa / ee / oo waise hi)
  const lastSyl = j => { let k = j; while (k < s.length && RV(s[k])) k++; let c = 0; while (k < s.length && !RV(s[k])) { k++; c++; } return k >= s.length && c >= 1; };
  let out = '', i = 0;
  while (i < s.length) {
    const c = s[i], r2 = s.slice(i, i + 2), endAt = n => i + n >= s.length;
    if (i === 0 && RV(c)) { const m = { aa: 'آ', ai: 'ای', au: 'او', ee: 'ای', ei: 'ای', oo: 'او', ou: 'او' }[r2]; if (m) { out += m; i += 2; continue; } out += c === 'e' ? 'ای' : c === 'o' ? 'او' : 'ا'; i++; continue; }
    if (RV(c)) {
      if (r2 === 'aa') { out += 'ا'; i += 2; continue; }
      if (r2 === 'ue' && endAt(2)) { out += 'و'; i += 2; continue; }   // blue → بلو
      if (r2 === 'ee' || r2 === 'ii') { out += 'ی'; i += 2; continue; }
      if (r2 === 'oo' || r2 === 'uu' || r2 === 'ou' || r2 === 'au') { out += 'و'; i += 2; continue; }
      if (r2 === 'ai') { out += endAt(2) ? 'ائی' : 'ی'; i += 2; continue; }
      if (r2 === 'ei' || r2 === 'ey') { out += endAt(2) ? 'ے' : 'ی'; i += 2; continue; }
      if (endAt(1)) { out += c === 'a' ? 'ا' : c === 'i' ? 'ی' : c === 'e' ? 'ے' : 'و'; i++; continue; }
      if (c === 'e') { out += s[i + 1] === 'h' ? '' : 'ی'; i++; continue; }   // pehle → پہلے
      if (c === 'o') { out += 'و'; i++; continue; }
      if ((c === 'a' || c === 'u') && lastSyl(i)) { out += c === 'a' ? 'ا' : 'و'; i++; continue; }   // dukan → دکان
      i++; continue;   // chhota zer / zabar / pesh
    }
    const m = RCONS.find(([k]) => s.startsWith(k, i)); if (m) { out += m[1]; i += m[0].length; continue; }
    out += RONE[c] || ''; i++;
  }
  return out || w;
}
// v1.6: chhota angrezi naam (TXN / POS / ATM — bare harf, lughat mein nahi) = harf harf Urdu mein (ٹی ایکس این)
const RABC = { a: 'اے', b: 'بی', c: 'سی', d: 'ڈی', e: 'ای', f: 'ایف', g: 'جی', h: 'ایچ', i: 'آئی', j: 'جے', k: 'کے', l: 'ایل', m: 'ایم', n: 'این', o: 'او', p: 'پی', q: 'کیو', r: 'آر', s: 'ایس', t: 'ٹی', u: 'یو', v: 'وی', w: 'ڈبلیو', x: 'ایکس', y: 'وائے', z: 'زیڈ' };
const romTok = w => { const lw = String(w).toLowerCase(); if (!RDICT[lw] && /^[A-Z]{2,5}$/.test(w) && (!/[AEIOU]/.test(w) || w.length <= 3)) return [...lw].map(c => RABC[c] || '').join(' '); return romWord(w); };
const roman2ur = t => String(t || '').replace(/[a-z]+/gi, w => romTok(w)).replace(/\s+/g, ' ').trim();
export { roman2ur };
