/* =========================================================
   إعدادات موقع ظلال الحرمين
   أي تعديل هنا بيتطبق على الموقع كله
   ========================================================= */
window.ZH_CONFIG = {
  // رقم واتساب الحجوزات (من غير + ولا مسافات)
  whatsapp: '966546841923',
  whatsappDisplay: '+966 54 684 1923',

  // العملة
  currency: 'ر.س',

  // (اختياري) لينك جوجل شيت الأسعار بعد «النشر على الويب» بصيغة CSV
  // لو فاضي، الموقع بياخد الأسعار من ملف hotels.js
  pricesSheetCsv: '',

  // (اختياري) لينك Google Apps Script اللي بيسجل كل حجز في الشيت
  bookingsWebhook: '',

  // (اختياري) رقم Meta Pixel لتتبع الإعلانات
  metaPixelId: '',

  // المواسم: الأسعار بتتغير فيها تلقائياً لو حطيتلها سعر
  // التواريخ: من ليلة الوصول لآخر ليلة (شاملة)
  seasons: [
    { id: 'ramadan', name: 'رمضان 1448', from: '2027-02-07', to: '2027-02-26' },
    { id: 'last10',  name: 'العشر الأواخر', from: '2027-02-27', to: '2027-03-09' }
  ],

  social: {
    'facebook-f': 'https://facebook.com/zilalharamayn',
    instagram: 'https://instagram.com/zilalharamayn',
    tiktok:    'https://tiktok.com/@zilalharamayn',
    'x-twitter': 'https://x.com/zilalharamayn',
    snapchat:  'https://snapchat.com/add/zilalharamayn'
  },
  linktree: 'https://linktr.ee/dhilalharamen'
};
