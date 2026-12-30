<p align="center">
  <img src="docs/hero.png" alt="Shutdown Timer" width="100%" />
</p>

<h1 align="center">Shutdown Timer</h1>

<p align="center">
  <a href="README.md">English</a> · <strong>فارسی</strong>
</p>

<p align="center">
  <strong>کامپیوترت، سر ساعت خودش.</strong><br />
  تایمر قدرت سبک و آفلاین ویندوز برای خاموشی، ری‌استارت، خواب، هایبرنیت و قفل سیستم.
</p>

<p align="center">
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/latest"><img src="https://img.shields.io/github/v/release/sadeghfarajisf2008-cyber/shutdown-timer?style=for-the-badge&color=e94560&label=release" alt="آخرین نسخه" /></a>
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases"><img src="https://img.shields.io/github/downloads/sadeghfarajisf2008-cyber/shutdown-timer/total?style=for-the-badge&color=ff7a59&label=downloads" alt="دانلودها" /></a>
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/stargazers"><img src="https://img.shields.io/github/stars/sadeghfarajisf2008-cyber/shutdown-timer?style=for-the-badge&color=ffb199&label=stars" alt="ستاره‌ها" /></a>
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-0078D6?style=for-the-badge" alt="ویندوز ۱۰ و ۱۱" />
  <img src="https://img.shields.io/badge/license-MIT-green?style=for-the-badge" alt="مجوز MIT" />
</p>

<p align="center">
  <a href="#امکانات">امکانات</a> ·
  <a href="#تصاویر-برنامه">تصاویر</a> ·
  <a href="#دانلود">دانلود</a> ·
  <a href="#شروع-سریع">شروع سریع</a> ·
  <a href="#اتوماسیون">اتوماسیون</a> ·
  <a href="#امنیت-و-حریم-خصوصی">امنیت</a> ·
  <a href="#رفع-اشکال">رفع اشکال</a> ·
  <a href="#ساخت-از-سورس">توسعه</a>
</p>

---

## معرفی

دانلود شبانه را روشن گذاشته‌ای یا وسط فیلم خوابت برده؟ Shutdown Timer سر ساعت مشخص، آرام و بی‌دردسر سیستم را خاموش، قفل یا وارد خواب می‌کند.

حالت قدرت را انتخاب کن، شمارش معکوس یا ساعت دقیق را روی ساعت دیواری تنظیم کن و پنجره را ببند؛ یک دقیقه قبل از اجرا، هشدار واضح با امکان **۱۰ دقیقه تعویق (Snooze)**، توقف یا لغو فوری نمایش داده می‌شود.

- **کاملاً آفلاین و خصوصی** — بدون حساب کاربری، تبلیغات، ردیابی یا ارتباط با اینترنت.
- **هسته بومی ویندوز** — ساخته‌شده با Rust و Tauri v2 (نصاب سبک حدود ۱.۴ مگابایت).
- **بهینه و کم‌مصرف** — زمان‌بندی با `Condvar` (مصرف CPU نزدیک صفر در انتظار)، مینی‌تایمر تنبل (Lazy) و CSS سبک بدون blurهای سنگین.

<p align="center">
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/latest"><strong>دانلود آخرین نسخه ←</strong></a>
  ·
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/issues">گزارش مشکل</a>
</p>

## امکانات

| بخش | توضیح |
| --- | --- |
| **حالت‌های قدرت** | خاموشی، ری‌استارت، خواب، هایبرنیت و قفل (فراخوانی مستقیم Win32 API) |
| **شمارش معکوس** | دکمه‌های آماده ۵ تا ۱۲۰ دقیقه، اسلایدر و زمان دلخواه تا ۷ روز |
| **ساعت دقیق** | ساعت دیواری به سبک Google Clock با AM/PM و نمایش روز برای بازه‌های طولانی |
| **اتوماسیون** | تکرار هفتگی (زمان‌بندی مجدد خودکار برای قفل/خواب/هایبرنیت)، تشخیص بی‌کاری و قانون باتری |
| **امنیت اجرا** | هشدار ۶۰ ثانیه‌ای، هشدار صوتی، Snooze (+۱۰ دقیقه)، توقف/ادامه و لغو فوری |
| **System Tray** | بستن پنجره تایمر را متوقف نمی‌کند؛ نمایش زمان باقی‌مانده در Tooltip |
| **مینی‌تایمر** | شمارش شناور همیشه روی صفحه (ساخت تنبل فقط هنگام باز کردن) |
| **زبان** | فارسی و انگلیسی کامل با راست‌چین (RTL) در پنجره اصلی و مینی‌تایمر |
| **تم و ذخیره تنظیمات** | تم روشن و تیره با ذخیره خودکار تنظیمات بین اجراها |
| **میانبر و استارتاپ** | کلید سراسری `Ctrl+Shift+S` و اجرای اختیاری با ویندوز (بدون نیاز به دسترسی ادمین) |

## تصاویر برنامه

| شمارش معکوس | ساعت دیواری |
| --- | --- |
| <img src="docs/screenshots/screenshot-main.png" alt="شمارش معکوس" width="100%" /> | <img src="docs/screenshots/screenshot-clock.png" alt="ساعت دیواری" width="100%" /> |

| اتوماسیون | مینی‌تایمر شناور |
| --- | --- |
| <img src="docs/screenshots/screenshot-automation.png" alt="اتوماسیون" width="100%" /> | <img src="docs/screenshots/screenshot-mini.png" alt="مینی‌تایمر شناور" width="100%" /> |

## دانلود

لینک‌های مستقیم زیر مربوط به آخرین نسخه منتشرشده (**v2.0.0**) هستند. برای نسخه‌های جدیدتر به صفحه [Releases](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases) سر بزن.

| نسخه | لینک دانلود | مناسب برای |
| --- | --- | --- |
| **Setup (x64)** | [![Setup x64](https://img.shields.io/badge/Setup-x64-0550ae?style=flat-square&logo=windows&logoColor=white)](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v2.0.0/Shutdown.Timer_2.0.0_x64-setup.exe) | نصب‌کننده پیشنهادی برای بیشتر کاربرهای ویندوز ۱۰ و ۱۱ |
| **MSI (x64)** | [![MSI x64](https://img.shields.io/badge/MSI-x64-0550ae?style=flat-square&logo=windows&logoColor=white)](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v2.0.0/Shutdown.Timer_2.0.0_x64_en-US.msi) | نصب‌های سازمانی و مدیریت‌شده |
| **Portable (x64)** | [![Portable x64](https://img.shields.io/badge/Portable-x64-0969da?style=flat-square&logo=windows&logoColor=white)](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v2.0.0/Shutdown-Timer-v2-Portable.exe) | اجرای مستقیم بدون نیاز به نصب |

> **توجه:** برنامه هنوز امضای دیجیتال (Code Signing) ندارد؛ اگر Windows SmartScreen هشدار داد، روی **More info** و سپس **Run anyway** بزن یا مستقیم از سورس بیلد بگیر.

## شروع سریع

1. حالت موردنظر را انتخاب کن: **خاموشی**، **ری‌استارت**، **خواب**، **هایبرنیت** یا **قفل**.
2. بین **شمارش معکوس** و **ساعت دقیق** انتخاب کن و زمان را تنظیم کن.
3. دکمه **شروع** را بزن.
4. در صورت تمایل پنجره را ببند؛ تایمر در System Tray ادامه پیدا می‌کند.
5. هر زمان خواستی از پنجره اصلی، مینی‌تایمر یا منوی Tray گزینه **توقف**، **+۱۰ دقیقه** یا **لغو** را بزن.

## اتوماسیون

بخش **اتوماسیون** را باز کن تا قوانین خودکار فعال شوند:

- **تکرار هفتگی** — اجرای زمان‌بندی ساعت دقیق در روزهای انتخابی هفته (برای **قفل**، **خواب** و **هایبرنیت** پس از اجرا خودکار برای نوبت بعدی زمان‌بندی می‌شود).
- **تشخیص بی‌کاری** — اجرا پس از مدت مشخص بدون حرکت موس و کیبورد (`GetLastInputInfo`).
- **قانون باتری** — اجرا وقتی شارژ در حالت قطع بودن شارژر به درصد انتخابی برسد (`GetSystemPowerStatus`).
- **شروع با ویندوز** — اجرای بی‌صدا در Tray از مسیر `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` بدون نیاز به دسترسی ادمین.

تمام قوانین اتوماسیون ابتدا یک شمارش معکوس ۶۰ ثانیه‌ای نمایش می‌دهند تا هیچ عملیاتی غافلگیرکننده انجام نشود.

## امنیت و حریم خصوصی

- **۱۰۰٪ آفلاین** — بدون حساب کاربری، ردیابی، تبلیغات یا درخواست شبکه.
- **ذخیره محلی** — تنظیمات فقط روی سیستم خودت ذخیره می‌شوند.
- **CSP محدود** — سیاست امنیت محتوا (Content Security Policy) در Tauri اسکریپت‌ها و ارتباط IPC را به منابع محلی (`ipc:` / `http://ipc.localhost`) محدود می‌کند.
- **خاموشی ایمن** — دستورات Shutdown و Restart بدون پارامتر `/f` اجرا می‌شوند تا برنامه‌های باز فرصت ذخیره کارهای ذخیره‌نشده را داشته باشند.
- **فراخوانی مستقیم Win32** — عملیات خواب، هایبرنیت و قفل مستقیم از `SetSuspendState` و `LockWorkStation` استفاده می‌کنند (بدون `rundll32`).

## رفع اشکال

<details>
<summary><strong>هشدار Windows SmartScreen نمایش داده می‌شود</strong></summary>

فایل اجرایی هنوز امضای دیجیتال ندارد. روی **More info ← Run anyway** کلیک کن یا برنامه را از سورس بیلد بگیر.
</details>

<details>
<summary><strong>آنتی‌ویروس به فایل نصب‌کننده گیر می‌دهد</strong></summary>

نصاب‌های NSIS بدون امضای دیجیتال گاهی هشدار اشتباه (False Positive) می‌گیرند. از نسخه MSI یا Portable استفاده کن یا مستقیم از سورس بساز.
</details>

<details>
<summary><strong>حالت Hibernate کار نمی‌کند</strong></summary>

ممکن است Hibernate در ویندوز خاموش باشد. یک ترمینال با دسترسی Administrator باز کن و این دستور را بزن:

```powershell
powercfg /hibernate on
```
</details>

<details>
<summary><strong>با بستن پنجره تایمر متوقف نشد</strong></summary>

این رفتار عمدی است؛ با بستن پنجره، برنامه در System Tray مخفی می‌شود تا تایمر فعال متوقف نشود. برای خروج کامل روی آیکون Tray راست‌کلیک کن و **Quit** را بزن.
</details>

## ساخت از سورس

### پیش‌نیازها

- [Rust](https://www.rust-lang.org) (نسخه 2024)
- [Node.js](https://nodejs.org)
- Microsoft C++ Build Tools (MSVC + Windows SDK)

### اجرا و بیلد

```powershell
git clone https://github.com/sadeghfarajisf2008-cyber/shutdown-timer.git
cd shutdown-timer
npm install

npm run tauri dev     # اجرا در حالت توسعه
npm run tauri build   # ساخت نصاب‌ها و نسخه Portable
```

خروجی‌های Release در این مسیرها ساخته می‌شوند:
- نسخه Portable: `src-tauri/target/release/shutdown-timer.exe`
- نصاب Setup: `src-tauri/target/release/bundle/nsis/`
- نصاب MSI: `src-tauri/target/release/bundle/msi/`

### ساختار پروژه

```text
shutdown-timer/
├── src/                        # فرانت‌اند (HTML، CSS و JS خام)
│   ├── index.html              # ساختار پنجره اصلی
│   ├── styles.css              # تم تیره/روشن بهینه و ساعت دیواری
│   ├── main.js                 # موتور تایمر، اتوماسیون، i18n و Tray
│   ├── mini.html               # ساختار مینی‌تایمر شناور
│   ├── mini.css                # استایل مینی‌تایمر
│   └── mini.js                 # ارتباط IPC و RTL مینی‌تایمر
├── src-tauri/                  # بک‌اند Rust (Tauri v2)
│   ├── src/lib.rs              # Win32 API، زمان‌بندی Condvar، Tray و میانبر
│   ├── src/main.rs             # نقطه ورود ویندوز
│   ├── capabilities/           # مجوزهای Tauri
│   ├── icons/                  # آیکون‌های برنامه
│   ├── Cargo.toml              # وابستگی‌ها و تنظیمات حجم Release
│   └── tauri.conf.json         # تنظیمات پنجره، CSP و بیلد
└── docs/                       # بنر و اسکرین‌شات‌های README
```

### فناوری‌های استفاده‌شده

- **Rust (edition 2024)** — ادغام بومی با ویندوز و زمان‌بندی `Condvar`
- **Tauri v2** — پوسته سبک دسکتاپ با استفاده از WebView2 سیستم
- **HTML / CSS / Vanilla JS** — رابط کاربری بدون فریم‌ورک با حداقل مصرف گرافیک

## نقشه راه

- انتشار نسخه **v2.1**
- بیلدهای 32-bit (x86) و ARM64
- انتشار در `winget` و Microsoft Store
- امضای دیجیتال (Code Signing) برای حذف هشدار SmartScreen
- ثبت تاریخچه زمان‌بندی‌ها و اجراهای انجام‌شده

## مشارکت

گزارش باگ، پیشنهاد و Pull Request همیشه خوش‌آمد است. می‌تونی یک [issue](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/issues) باز کنی یا روی یک شاخه جدید PR بفرستی.

## مجوز

این پروژه با مجوز [MIT](LICENSE) منتشر شده است.

---

<p align="center">ساخته‌شده با ❤️ توسط <a href="https://github.com/sadeghfarajisf2008-cyber">صادق</a></p>
