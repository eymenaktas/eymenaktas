// README'nin bütün metni: [English, Türkçe].
export const DILLER = ["en", "tr"];

// id, ad, adres, logo, nokta rengi, açıklama
export const PROJELER = [
  ["blankreel", "BlankReel", "https://blankreel.com", "blankreel.svg", "#f2b705", ["Send scenes as JSON, get a vertical video back.", "Sahneleri JSON olarak gönder, dikey video al."]],
  ["ui", "Akts Studio UI", "https://ui.akts.tr", "ui.svg", "#8b8f99", ["453 components that share one motion language.", "Aynı hareket dilini paylaşan 453 bileşen."]],
  ["mehtapp", "MehtApp", "https://ezan.akts.tr", "mehtapp.svg", "#c99a35", ["Prayer times with no ads and no account.", "Reklamsız, hesapsız namaz vakti ve takibi."]],
  ["studytrack", "StudyTrack", "https://studytrack.tr", "studytrack.webp", "#3fae6b", ["Pomodoro, a daily goal and streaks.", "Pomodoro, günlük hedef ve seri."]],
  ["fit", "Aktaş Fit", "https://fit.akts.tr", "fit.svg", "#e5484d", ["Reads the food and grams off a photo of your plate.", "Tabağının fotoğrafından yemeği ve gramını çıkarır."]],
  ["mail", "Aktaş Mail", "https://mail.akts.tr", "mail.svg", "#3b82f6", ["Email on my own server, with passkey sign-in.", "Kendi sunucumda e-posta, passkey ile giriş."]],
  ["avantaj", "Avantaj Depo", "https://avantajdepo.com", "avantaj.webp", "#ff7a00", ["Hardware store running on PaketSoft.", "PaketSoft üzerinde çalışan hırdavat mağazası."]],
  ["studyo", "Akts Studio", "https://akts.tr", "akts.svg", "#8b8f99", ["The studio behind all of these.", "Bunların hepsinin arkasındaki stüdyo."]],
];

// id, ad, depo, logo, renk, açıklama, varsa ölçü
export const ACIK = [
  ["spam", ["Turkish Spam Model", "Türkçe Spam Modeli"], "Akts-Studio/turkce-spam-modeli", "spam.svg", ["Spam classifier for Turkish email, live in Aktaş Mail.", "Türkçe e-posta için spam sınıflandırıcı. Aktaş Mail’de çalışıyor."], ["97.1% accuracy", "%97,1 doğruluk"]],
  ["hlpulse", ["HL-PULSE", "HL-PULSE"], "eymenaktas/TeknoAIHL-Pulse", "hlpulse.svg", ["Finds arrhythmia in 12-lead ECG. TEKNOFEST 2026.", "12 derivasyonlu EKG’den aritmi bulur. TEKNOFEST 2026."], ["macro F1 0.83", "macro F1 0,83"]],
  ["karekare", ["kare-kare", "kare-kare"], "eymenaktas/karekare", "karekare.svg", ["Claude Code skill that turns HTML scenes into video.", "HTML sahnelerinden video üreten Claude Code skill’i."]],
  ["claudevr", ["Claude VR", "Claude VR"], "eymenaktas/claude-vr", "claudevr.svg", ["Voice Claude Code for Meta Quest. Unofficial.", "Meta Quest için sesli Claude Code. Resmî değil."]],
  ["batarya", ["Battery cooling", "Batarya soğutma"], "eymenaktas/batarya-sogutma", "batarya.svg", ["Automatic pump cooling for an EV battery, on Arduino.", "Elektrikli araç bataryasına Arduino’lu otomatik soğutma."]],
  ["mnist", ["MNIST digits", "MNIST rakamları"], "eymenaktas/mnist-rakam-tanima", "mnist.svg", ["An MLP and a CNN compared, with a live demo.", "MLP ve CNN karşılaştırması, canlı demoyla."], ["99.41% on test", "%99,41 test"]],
];

export const PAKETSOFT = {
  d: ["The e-commerce platform I founded. Businesses open their own online store on it.", "Kurucusu olduğum e-ticaret altyapısı. İşletmeler kendi online mağazasını burada açıyor."],
  kisa: ["The e-commerce platform I founded.", "Kurucusu olduğum e-ticaret altyapısı."],
  ek: ["30 ready-made themes, 66+ integrations", "30 hazır tema, 66+ entegrasyon"],
};

export const METIN = {
  aciklama: ["Eymen Aktaş. I build online stores, mobile apps and machine learning models. Founder of PaketSoft, developer at BlankReel.", "Eymen Aktaş. Online mağaza, mobil uygulama ve makine öğrenmesi modelleri geliştiriyorum. PaketSoft’un kurucusuyum, BlankReel’de developer’ım."],
  portfolyo: ["Portfolio", "Portfolyo"],
  yaz: ["Work with me", "Birlikte çalışalım"],
  discord: ["Join the Discord", "Discord’a katıl"],
  not: ["got an idea? write me here!", "bir fikrin varsa buradan yaz!"],
  projeler: ["Projects", "Projeler"],
  acik: ["Open source", "Açık kaynak"],
  teknoloji: ["What I work with", "Kullandığım teknolojiler"],
  etkinlik: ["Contributions in the last 31 days", "Son 31 günün katkıları"],
  son: [["Tell me what you", "want to build."], ["Ne yapmak istediğini", "anlat."]],
};
