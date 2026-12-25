document.querySelectorAll(".footer [data-year]").forEach((node) => {
  node.textContent = new Date().getFullYear();
});

const I18N_STORAGE_KEY = "cbk_site_lang";
const SUPPORTED_LANGS = ["en", "tr"];
const KEY_DEFAULTS = new Map();

const pageHeadTranslations = {
  "/": {
    en: {
      title: "Can B. Kalayci, Ph.D.",
      description: "Academic homepage of Can B. Kalayci, Professor of Operations Research and Artificial Intelligence."
    },
    tr: {
      title: "Can B. Kalayci, Ph.D.",
      description: "Yöneylem Araştırması ve Yapay Zekâ Profesörü Can B. Kalayci'nin akademik web sitesi."
    }
  },
  "/cv/": {
    en: {
      title: "CV | Can B. Kalayci",
      description: "Curriculum vitae of Can B. Kalayci."
    },
    tr: {
      title: "Özgeçmiş | Can B. Kalayci",
      description: "Can B. Kalayci'nin özgeçmişi."
    }
  },
  "/research/": {
    en: {
      title: "Research | Can B. Kalayci",
      description: "Research interests and selected publications of Can B. Kalayci."
    },
    tr: {
      title: "Araştırma | Can B. Kalayci",
      description: "Can B. Kalayci'nin araştırma alanları ve seçili yayınları."
    }
  },
  "/publications/": {
    en: {
      title: "Publications | Can B. Kalayci",
      description: "Search publications by Can B. Kalayci by topic, author, year or DOI and download BibTeX citations."
    },
    tr: {
      title: "Yayınlar | Can B. Kalayci",
      description: "Can B. Kalayci’nin yayınlarını konu, yazar, yıl veya DOI ile arayın ve BibTeX kayıtlarını indirin."
    }
  },
  "/teaching/": {
    en: {
      title: "Teaching | Can B. Kalayci",
      description: "Teaching and supervision activities of Can B. Kalayci."
    },
    tr: {
      title: "Öğretim | Can B. Kalayci",
      description: "Can B. Kalayci'nin öğretim ve danışmanlık faaliyetleri."
    }
  },
  "/projects/": {
    en: {
      title: "Projects | Can B. Kalayci",
      description: "Academic projects and practical applications led by Can B. Kalayci."
    },
    tr: {
      title: "Projeler | Can B. Kalayci",
      description: "Can B. Kalayci tarafından yürütülen akademik projeler ve uygulamalar."
    }
  },
  "/experience/": {
    en: {
      title: "Experience | Can B. Kalayci",
      description: "Academic and professional experience of Can B. Kalayci."
    },
    tr: {
      title: "Deneyim | Can B. Kalayci",
      description: "Can B. Kalayci'nin akademik ve profesyonel deneyimi."
    }
  },
  "/404.html/": {
    en: {
      title: "Page not found | Can B. Kalayci",
      description: "Page not found."
    },
    tr: {
      title: "Sayfa bulunamadı | Can B. Kalayci",
      description: "Sayfa bulunamadı."
    }
  },
  "/service/": {
    en: {
      title: "Service & Awards | Can B. Kalayci",
      description: "Academic service, editorial activities, and awards of Can B. Kalayci."
    },
    tr: {
      title: "Hizmet ve Ödüller | Can B. Kalayci",
      description: "Can B. Kalayci'nin akademik hizmet, editörlük faaliyetleri ve ödülleri."
    }
  }
};

const trKeyTranslations = {
  "shared.role": "Yöneylem Araştırması ve Yapay Zekâ Profesörü",
  "shared.photoAlt": "Can B. Kalayci portresi",
  "shared.topNavAria": "Ana gezinme",
  "shared.cvSubnavAria": "Özgeçmiş bölümleri",
  "home.bio": "Araç rotalama ve söküm hattı dengeleme problemleri için algoritmalar geliştiriyorum. Sürdürülebilir lojistik ve üretim üzerine çalışmalarımda kombinatoryal optimizasyon ve makine öğrenmesinden yararlanıyorum.",
  "home.selectedHeading": "Son Yayınlar",
  "notFound.title": "Sayfa bulunamadı",
  "notFound.text": `Aradığınız sayfa bulunamadı. <a href="/">Ana sayfaya</a> dönebilirsiniz.`,
  "cv.title": "Özgeçmiş",
  "cv.subtitle": "Kapsamlı akademik profil",
  "cv.researchHeading": "Araştırma Alanları",
  "cv.researchList": `<li>
            <strong>Optimizasyon ve Yapay Zekâ Algoritmalarının Tasarımı ve Analizi:</strong>
            metasezgiseller, makine öğrenmesi destekli optimizasyon ve hibrit yöntemler.
          </li>
          <li>
            <strong>Uygulama Alanları:</strong> araç rotalama, çizelgeleme, söküm hattı dengeleme
            ve portföy optimizasyonu.
          </li>
          <li>
            <strong>Sürdürülebilirlik:</strong> çevresel açıdan duyarlı modelleme ve döngüsel
            üretim sistemleri.
          </li>`,
  "cv.educationHeading": "Eğitim",
  "cv.educationList": `<li>
            <strong>Northeastern University</strong>, Boston, MA, ABD (2008-2012)<br />
            Endüstri Mühendisliğinde Doktora<br />
            Tez:
            <em>Algorithms for Solving Sequence-Dependent Disassembly Line Balancing Problems</em><br />
            Danışman: Prof. Surendra M. Gupta<br />
            Arşiv:
            <a
              href="https://repository.library.northeastern.edu/files/neu:1605"
              target="_blank"
              rel="noreferrer"
            >
              Northeastern University Arşivi
            </a>
          </li>
          <li>
            <strong>Pamukkale Üniversitesi</strong>, Denizli, Türkiye (2005-2008)<br />
            Endüstri Mühendisliğinde Yüksek Lisans<br />
            Tez:
            <em>Öğrenci Başarısı Odaklı Bir Sınav Çizelgeleme Modeli ve Yazılım Uygulaması</em><br />
            Danışman: Prof. Askiner Gungor
          </li>
          <li>
            <strong>Sakarya Üniversitesi</strong>, Sakarya, Türkiye (2001-2005)<br />
            Bilgisayar Mühendisliğinde Lisans, Yüksek Onur Derecesiyle Mezuniyet
          </li>`,
  "cv.skillsHeading": "Teknik Beceriler",
  "cv.skillsList": `<li><strong>Programlama:</strong> Python, MATLAB, C/C++, Julia</li>
          <li><strong>Optimizasyon:</strong> Gurobi, IBM CPLEX</li>
          <li><strong>Veri Analizi ve Makine Öğrenmesi:</strong> pandas, NumPy, Scikit-learn</li>
          <li><strong>Bilimsel Yazım:</strong> LaTeX, Overleaf</li>`,
  "cv.languagesHeading": "Diller",
  "cv.languagesList": `<li><strong>İngilizce:</strong> C1-C2 (Yetkin)</li>
          <li><strong>Türkçe:</strong> Anadili (C2)</li>`,
  "research.title": "Araştırma",
  "research.interestsHeading": "Araştırma Alanları",
  "research.interestsList": `<li>
            <strong>Yöntemsel:</strong> metasezgiseller, kombinatoryal optimizasyon,
            makine öğrenmesi destekli optimizasyon ve kuantumdan ilham alan yaklaşımlar.
          </li>
          <li>
            <strong>Uygulama alanları:</strong> çok bölmeli araç rotalama, elektrikli araç
            rotalama, söküm hattı dengeleme, çizelgeleme ve portföy optimizasyonu.
          </li>
          <li>
            <strong>Sürdürülebilirlik:</strong> döngüsel üretim sistemleri ve çevresel açıdan
            duyarlı karar modelleri.
          </li>`,
  "research.selectedHeading": "Seçili Yayınlar",
  "publications.title": "Yayınlar",
  "publications.filtersAria": "Yayın filtreleri",
  "teaching.title": "Öğretim",
  "teaching.coursesHeading": "Dersler",
  "teaching.coursesList": `<li>ENM 543 - Endüstri Mühendisliğinde Yapay Zekâ Yöntemleri</li>
          <li>IENG 435 - Problem Çözmede Sezgisel Yöntemler</li>
          <li>CENG 280 - Programlamanın Temelleri ve Algoritma Tasarımı</li>
          <li>CENG 191 - Programlamaya Giriş</li>
          <li>CENG 110 - Orta Düzey Programlama</li>
          <li>ENM 555 - MATLAB ve Uygulamaları</li>
          <li>IENG 473 - Portföy Optimizasyonu</li>
          <li>ENM 503 - İstatistiksel Deney Tasarımı</li>
          <li>IENG 217 - Olasılık ve İstatistik</li>
          <li>IENG 426 - Çevreye Duyarlı Üretim</li>
          <li>MUHY 578 - Yönetim Bilişim Sistemleri</li>
          <li>IENG 108 - Endüstri Mühendisliği Uygulamaları</li>
          <li>MUHF 401 - Mühendislikte Vaka Çalışmaları</li>`,
  "teaching.thesesHeading": "Yönetilen Tezler",
  "teaching.thesesList": `<li>
            Yusuf Yılmaz, Doktora (2023) - Birincil Danışman<br />
            <em>Elektrikli Araç Rotalama Problemlerinin Çözümü için Değişken Komşuluk Arama Algoritmaları.</em>
          </li>
          <li>
            Mehmet Anıl Akbay, Yüksek Lisans (2019) - Birincil Danışman<br />
            <em>
              Kardinalite Kısıtlı Portföy Optimizasyonu için Değişken Komşuluk Arama
              Algoritmasına Dayalı Bir Çözüm Yaklaşımı.
            </em>
          </li>
          <li>
            Umut Mete, Yüksek Lisans (2019) - Birincil Danışman<br />
            <em>Permütasyon Akış Tipi Çizelgeleme için Değişken Komşuluk Arama Yaklaşımı.</em>
          </li>
          <li>
            Sevcan Karagöz, Yüksek Lisans (2019) - Birincil Danışman<br />
            <em>Mikro Yapılı Magnezyum Alaşımının Yorulma Davranışlarının Sezgisel Algoritmalar Kullanılarak Belirlenmesi.</em>
          </li>
          <li>
            Ökkeş Ertenlice, Yüksek Lisans (2018) - Birincil Danışman<br />
            <em>Kardinalite Kısıtlı Portföy Optimizasyonu için Yapay Arı Kolonisi Algoritması Tabanlı Bir Çözüm Yaklaşımı.</em>
          </li>
          <li>
            Can Kaya, Yüksek Lisans (2017) - Birincil Danışman<br />
            <em>
              Eşzamanlı Toplama ve Dağıtım İçeren Araç Rotalama Problemi için Karınca
              Kolonisi Sistemi Destekli Değişken Komşuluk Arama Algoritması.
            </em>
          </li>
          <li>
            Hasan Akyer, Doktora (2016) - Eş Danışman<br />
            <em>Optimum Portföy Yönetimi için Sezgisel Yaklaşımlar.</em>
          </li>`,
  "projects.title": "Projeler",
  "projects.subtitle": "Desteklenen araştırma projeleri ve hibeler",
  "projects.heading": "Araştırma Projeleri",
  "projects.list": `<li>
            <strong>Sürdürülebilir Kısmi Söküm Hattı Dengeleme Problemi için Yeni Modeller ve Çözüm Yaklaşımları</strong>
            (TÜBİTAK 1001 Projesi, Türkiye, 2024-Devam Ediyor). Yürütücü.
          </li>
          <li>
            <strong>Sürdürülebilir Şehir Lojistiği için Etkin Rotalama Algoritmalarının Geliştirilmesi</strong>
            (TÜBİTAK 1001 Projesi, Türkiye, 2019-2022). Yürütücü.
          </li>
          <li>
            <strong>Süt Toplama Problemi için Bütünleşik Bir Model ve Etkin Çözüm Yaklaşımlarının Geliştirilmesi</strong>
            (TÜBİTAK 3501 Projesi, Türkiye, 2018-2020). Araştırmacı. Proje yürütücüsü: Dr. Olcay Polat.
          </li>
          <li>
            <strong>Mikro Yapılı Magnezyum Alaşımının Yorulma Davranışlarının Sezgisel Algoritmalar Kullanılarak Belirlenmesi</strong>
            (Pamukkale Üniversitesi BAP Projesi, Türkiye, 2018-2019). Yürütücü.
          </li>
          <li>
            <strong>Kardinalite Kısıtlı Portföy Optimizasyonu için Etkin Algoritmaların Tasarlanması</strong>
            (TÜBİTAK 3501 Projesi, Türkiye, 2015-2017). Yürütücü.
          </li>
          <li>
            <strong>Araç Rotalama Problemleri için Model ve Çözüm Yaklaşımlarının Geliştirilmesi</strong>
            (Pamukkale Üniversitesi BAP Projesi, Türkiye, 2015-2016). Yürütücü.
          </li>
          <li>
            <strong>Besleyici Konteyner Gemisi Rotalama Problemi için Çözüm Yaklaşımları</strong>
            (Pamukkale Üniversitesi BAP Projesi, Türkiye, 2014-2015). Araştırmacı. Proje yürütücüsü: Dr. Olcay Polat.
          </li>
          <li>
            <strong>Zaman Kısıtları Altında Eşzamanlı Toplama ve Dağıtım İçeren Araç Rotalama Problemlerinin Metasezgisel Yöntemlerle Çözümü</strong>
            (Pamukkale Üniversitesi BAP Projesi, Türkiye, 2014-2015). Yürütücü.
          </li>`,
  "experience.title": "Deneyim",
  "experience.subtitle": "Akademik ve profesyonel roller",
  "experience.list": `<li>
            <strong>Dekan Yardımcısı</strong>, Mühendislik Fakültesi, Pamukkale Üniversitesi,
            Denizli, Türkiye (2021-2022). Akademik planlama ve kalite güvence süreçlerini
            yürüttü, disiplinler arası iş birliği girişimlerini koordine etti.
          </li>
          <li>
            <strong>Araştırma Danışmanı</strong>, Zapata Computing, Inc., Boston, MA
            (2021-2022). Kuantumdan ilham alan kombinatoryal optimizasyon ve
            metasezgisel yöntemlerin entegrasyonu alanlarında katkı sundu.
          </li>
          <li>
            <strong>Öğretim Asistanı</strong>, College of Engineering, Northeastern University,
            Boston, MA (2010-2011). Optimizasyon ve algoritma derslerini, laboratuvarları
            ve öğrenci projelerini destekledi.
          </li>
          <li>
            <strong>Araştırma Stajyeri</strong>, Cybernetics and AI Lab, Technical University of
            Košice, Slovakya (2003 Yaz Dönemi). Akıllı sistemler için yazılım bileşenleri
            geliştirdi.
          </li>`,
  "service.title": "Hizmet ve Ödüller",
  "service.subtitle": "Akademik hizmet, hakemlik ve ödüller",
  "service.serviceHeading": "Akademik Hizmetler",
  "service.serviceList": `<li>
            <strong>TÜBİTAK Proje Değerlendiricisi ve Panelisti</strong>,
            Endüstri Mühendisliği Bölümü, Pamukkale Üniversitesi (2015-Devam Ediyor).
            100'den fazla araştırma önerisinde panelist ve dış hakem olarak görev yaptı.
          </li>
          <li>
            <strong>Erasmus+ Bölüm Koordinatörü</strong>,
            Endüstri Mühendisliği Bölümü, Pamukkale Üniversitesi (2018-Devam Ediyor).
            Erasmus+ hareketlilik programları, ders eşdeğerliği ve danışmanlık süreçlerini yönetti.
          </li>`,
  "service.awardsHeading": "Burslar ve Ödüller",
  "service.awardsList": `<li>Dünyanın En Etkili %2 Bilim İnsanı listesinde yer alma (Stanford University / Elsevier), 2021-2024.</li>
          <li>Pamukkale Üniversitesi Yıllık Ödül Töreni Atıf Ödülü, 2019.</li>
          <li>MESS Metasezgisel Yarışması, Bronz Madalya, İtalya, 2018.</li>
          <li>Yükseköğretim Kurulu (YÖK) tam burslu doktora bursu, 2008-2012.</li>
          <li>Sakarya Üniversitesi, Yüksek Onur Derecesiyle Mezuniyet, 2005.</li>`,
  "service.reviewHeading": "Editörlük ve Hakemlik Faaliyetleri",
  "service.elsevierLabel": "Elsevier Dergileri",
  "service.springerLabel": "Springer Dergileri",
  "service.tfLabel": "Taylor & Francis Dergileri",
  "service.emeraldLabel": "Emerald Dergileri"
};

initMenu();
initLanguageToggle();
initPublicationFilters();

function initMenu() {
  const header = document.querySelector(".masthead");
  const toggle = header.querySelector(".menu-toggle");
  toggle.hidden = false;
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    header.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => {
    const open = !header.classList.contains("is-open");
    setOpen(open);
    if (open) header.querySelector(".top-nav a").focus();
  });
  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  header.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) setOpen(false);
  });
  matchMedia("(max-width: 920px)").addEventListener("change", () => setOpen(false));
}

function initLanguageToggle() {
  captureDefaultKeyContent();
  const switchNode = document.querySelector(".lang-switch");
  switchNode.hidden = false;
  let lang;
  try {
    lang = localStorage.getItem(I18N_STORAGE_KEY);
  } catch {
    // Browsers that block storage can still switch languages on this page.
  }
  switchNode.querySelectorAll(".lang-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.lang;
      applyLanguage(selected, switchNode);
      try {
        localStorage.setItem(I18N_STORAGE_KEY, selected);
      } catch {
        // Keep the in-page selection.
      }
    });
  });
  applyLanguage(SUPPORTED_LANGS.includes(lang) ? lang : "en", switchNode);
}

function captureDefaultKeyContent() {
  document.querySelectorAll("[data-i18n-key]").forEach((node) => {
    const key = node.dataset.i18nKey;
    if (!key || KEY_DEFAULTS.has(key)) {
      return;
    }
    KEY_DEFAULTS.set(key, readNodeValue(node));
  });
}

function readNodeValue(node) {
  const attrName = node.dataset.i18nAttr;
  if (attrName) {
    return node.getAttribute(attrName) || "";
  }
  if (node.dataset.i18nHtml === "true") {
    return node.innerHTML.trim();
  }
  return (node.textContent || "").trim();
}

function writeNodeValue(node, value) {
  const attrName = node.dataset.i18nAttr;
  if (attrName) {
    node.setAttribute(attrName, value);
    return;
  }
  if (node.dataset.i18nHtml === "true") {
    node.innerHTML = value;
    return;
  }
  node.textContent = value;
}

function applyLanguage(lang, switchNode) {
  document.documentElement.lang = lang;

  switchNode.querySelectorAll(".lang-btn").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
  });
  switchNode.setAttribute("aria-label", lang === "tr" ? "Dil seçimi" : "Language switch");

  applyKeyTranslations(lang);

  document.querySelectorAll("[data-i18n-en][data-i18n-tr]").forEach((node) => {
    const translated = lang === "tr" ? node.dataset.i18nTr : node.dataset.i18nEn;
    node.textContent = translated;
  });

  const path = document.querySelector('[data-i18n-key="notFound.title"]')
    ? "/404.html/"
    : normalizePath(window.location.pathname);
  applyHeadTranslations(path, lang);
  applyPublicationUiTranslations(lang);
}

function applyKeyTranslations(lang) {
  document.querySelectorAll("[data-i18n-key]").forEach((node) => {
    const key = node.dataset.i18nKey;
    if (!key) {
      return;
    }
    const defaultValue = KEY_DEFAULTS.get(key);
    const translatedValue = trKeyTranslations[key];
    const value = lang === "tr" ? translatedValue || defaultValue : defaultValue;
    if (typeof value === "string") {
      writeNodeValue(node, value);
    }
  });
}

function applyHeadTranslations(path, lang) {
  const headMap = pageHeadTranslations[path];
  if (!headMap) {
    return;
  }
  const selected = lang === "tr" ? headMap.tr : headMap.en;
  if (selected.title) {
    document.title = selected.title;
  }
  const description = document.querySelector('meta[name="description"]');
  if (description && selected.description) {
    description.setAttribute("content", selected.description);
  }
}

function applyPublicationUiTranslations(lang) {
  const input = document.getElementById("pub-search");
  if (!input) return;
  input.placeholder = lang === "tr" ? "Başlık, yazar, dergi veya DOI" : "Title, author, journal or DOI";
  updatePubCountLabel(lang);
}

function normalizeSearch(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i").replace(/\s+/g, " ").trim();
}

function initPublicationFilters() {
  const input = document.getElementById("pub-search");
  if (!input) return;
  document.querySelector(".pub-tools").hidden = false;
  const select = document.getElementById("pub-year-filter");
  const clear = document.getElementById("clear");
  const papers = Array.from(document.querySelectorAll(".pub-list > li"), (item) => ({
    item,
    text: normalizeSearch([item.dataset.year, item.querySelector(".paper").textContent,
      item.dataset.doi && "https://doi.org/" + item.dataset.doi].join(" "))
  }));

  const years = new Set(papers.map(({ item }) => item.dataset.year));
  years.forEach((year) => select.add(new Option(year, year)));

  const filter = () => {
    const query = normalizeSearch(input.value);
    papers.forEach(({ item, text }) => {
      const yearMatch = select.value === "all" || select.value === item.dataset.year;
      item.hidden = !yearMatch || !text.includes(query);
    });
    clear.hidden = !input.value && select.value === "all";
    updatePubCountLabel(document.documentElement.lang);
  };
  input.addEventListener("input", filter);
  select.addEventListener("change", filter);
  clear.addEventListener("click", () => {
    input.value = "";
    select.value = "all";
    filter();
    input.focus();
  });
  filter();
}

function updatePubCountLabel(lang) {
  const all = document.querySelectorAll(".pub-list > li").length;
  const shown = document.querySelectorAll(".pub-list > li:not([hidden])").length;
  const count = shown === all ? all : `${shown} / ${all}`;
  document.getElementById("pub-count").textContent = lang === "tr"
    ? `${count} yayın` : `${count} publications`;
  document.getElementById("no-results").hidden = shown > 0;
}

function normalizePath(pathname) {
  if (!pathname.endsWith("/")) {
    return `${pathname}/`;
  }
  return pathname;
}
