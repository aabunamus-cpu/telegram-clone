# Narrated video walkthrough — script and checklist

هدف الفيديو: إثبات أن التطبيق يعمل فعليًا، وأن الشاشات العشرين مترابطة، مع توضيح البيانات المحلية
والميزات المطلوبة (تثبيت، غير مقروء، كتم، بحث حي، إرسال رسائل، مظهر، إنشاء مجموعة وقناة).

- **المدة المستهدفة:** 5–7 دقائق
- **التسجيل:** Expo Go على هاتف أندرويد (أو `npx expo start --web` مع OBS) + تسجيل الشاشة بصوت واضح.
- **قبل التسجيل:** افتح التطبيق من البداية (Welcome) حتى تظهر رحلة تسجيل الدخول.
- **الرمز التجريبي:** `12345` — الرقم مُعبأ مسبقًا (أو أي 6 أرقام).

## Scene list

| الوقت | الشاشة / الحركة | التعليق المقترح |
|-------|-----------------|-----------------|
| 0:00 | Welcome | "هذا مشروع تخرج: نسخة من تيليجرام أندرويد مبنية بـ React Native وExpo. كل البيانات محلية وتخيلية، ولا يوجد سيرفر." |
| 0:15 | Phone Number | "أضغط Start Messaging. شاشة رقم الهاتف فيها اختيار الدولة، والرقم مُعبأ مسبقًا كنموذج. أي رقم من 6 أرقام يكفي." |
| 0:30 | Country picker | "أفتح قائمة الدول وأغيّر الدولة ثم أعود — الاختيار ينعكس على كود الدولة." |
| 0:45 | Verification | "أدخل الرمز التجريبي 12345. التحقق محلي بالكامل، وأي رمز آخر يظهر رسالة خطأ." |
| 1:00 | Chat List | "هذه قائمة المحادثات. Maya Haddad مثبتة في الأعلى، وعليها شارة غير مقروء. محادثة Weekend Trip مكتومة وشارتها رمادية. الزر الأزرق لإنشاء محادثة جديدة." |
| 1:20 | Side menu | "القائمة الجانبية تعرض الملف الشخصي، الإعدادات، المظهر، وزر الوضع الليلي." |
| 1:35 | Global Search | "أبحث بكلمة cabin — النتائج تظهر لحظيًا في المحادثات والرسائل. أفتح نتيجة منها." |
| 1:50 | Private Chat (Maya) | "داخل المحادثة: رسائل نصية وصورة، وقت لكل رسالة، وعلامة قراءة. أكتب رسالة جديدة وأرسلها — تظهر علامة صح واحدة ثم تتحول إلى صحين أزرقين بعد لحظة." |
| 2:15 | Attachment | "زر المشبك يفتح خيارات المرفقات: صورة أو ملف. أرسل صورة نموذجية." |
| 2:30 | Contact Profile | "من اسم المحادثة أفتح الملف: الصورة، المعرف، الهاتف، الإشعارات، والوسائط المشتركة." |
| 2:45 | Shared Media / Viewer | "تبويبات Media وFiles وLinks. أفتح صورة في العارض الكامل، وأتنقل بالأسهم أو بالسحب، وأرى الوصف والتاريخ." |
| 3:05 | Group Chat (Design Team) | "مجموعة Design Team: أسماء المرسلين بألوان مختلفة، صور رمزية، ورسالة ملف PDF. عمر هو الأدمن." |
| 3:25 | Group Info | "معلومات المجموعة: الوصف، الأعضاء، شارة admin، كتم الإشعارات، والوسائط." |
| 3:45 | New Group flow | "أنشئ مجموعة جديدة: New Message ← New Group. أختار Maya وSara، ثم Next. الاسم والأعضاء وصلوا للشاشة التالية. أكتب Weekend Crew وأختار صورة، ثم Create — تفتح المجموعة الجديدة وأنا الأدمن." |
| 4:20 | Back to chats | "أرجع لقائمة المحادثات: المجموعة الجديدة ظهرت في الأعلى." |
| 4:30 | Channel Feed (Tech Daily) | "قناة Tech Daily: منشورات نصية وصورة، عدد المشاهدات، وتفاعلات. أضغط على تفاعل فيزيد العدد." |
| 4:50 | Channel Info | "معلومات القناة: المشتركون، الوصف، كتم، رابط الدعوة، ومغادرة القناة." |
| 5:05 | New Channel | "أنشئ قناة Study Notes: الاسم والوصف والصورة وخيار عام/خاص، ثم Create. القناة الجديدة تُفتح مع منشور ترحيبي." |
| 5:25 | Settings | "الإعدادات: الملف، الوضع الليلي، المظهر، تسجيل الخروج." |
| 5:40 | Chat Appearance | "أغيّر الثيم إلى Dark، واللون إلى Purple، وحجم النص إلى XL — المعاينة وكل التطبيق يتحدثان فورًا. أرجّع الافتراضي." |
| 6:05 | Sign out | "تسجيل الخروج يطلب تأكيدًا ثم يعيدني لشاشة البداية. بذلك تكون الرحلة كاملة." |
| 6:15 | Code (optional) | "الهيكل: src/app لكل الشاشات، src/store للحالة، src/data للبيانات المحلية، src/components للمكوّنات المشتركة." |

## Required screen checklist (tick while recording)

- [ ] Welcome
- [ ] Phone Number
- [ ] Verification Code
- [ ] Chat List
- [ ] Global Search
- [ ] Contacts
- [ ] New Message
- [ ] Private Chat
- [ ] Contact Profile
- [ ] Shared Media
- [ ] Media Viewer
- [ ] Group Chat
- [ ] Group Information
- [ ] New Group — Select Members
- [ ] New Group — Details
- [ ] Channel Feed
- [ ] Channel Information
- [ ] New Channel
- [ ] Settings
- [ ] Chat Appearance

## Recording tips

1. Use a screen recorder that captures system audio + microphone (Android: built-in recorder; iOS: Control Center).
2. Record at 1080p/30fps, keep the phone in portrait, and disable notifications.
3. Start with a fresh app launch so the demo code is necessary.
4. Pause briefly after every tap so the viewer can see the result — especially the read tick and the
   theme change.
5. If a native build is unavailable, record the web build in a phone-sized browser window; the flows are identical.
6. Keep the video under 7 minutes; speed up typing if needed.
