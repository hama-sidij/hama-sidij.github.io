// Les textes de l'histoire de Medinaty.
export const flips = [6.36, 6.72], statutsA = 3, rolesA = 5;
export const textes = {
  fr: {
    suivre: "Suivre la réclamation",
    services: ["Éclairage", "Eau", "Propreté", "Voirie"],
    hero: "Une réclamation, du signalement jusqu’à la solution.",
    pas: [["L’habitant signale", "Dans sa rue, un lampadaire ne marche plus. Il choisit une catégorie, décrit le problème et ajoute une photo, une vidéo ou un message audio. Sa position GPS devient une adresse lisible."], ["L’API affecte", "Elle calcule la priorité et confie le dossier à un agent du service concerné. L’habitant et l’agent sont prévenus."], ["L’agent traite", "Il fait avancer le statut du dossier, et l’habitant suit chaque étape."], ["La commune pilote", "Un tableau de bord montre le délai moyen de résolution, le taux par service et les dossiers ouverts depuis plus de sept jours."], ["Qui voit quoi ?", "Chacun n’a accès qu’aux dossiers qui le concernent. Touchez un rôle pour voir."]],
    roles: [["Habitant", "Il voit seulement ses propres dossiers."], ["Agent", "Il voit tous les dossiers de son service, et aucun autre."], ["Commune", "L’administrateur voit les dossiers de tous les services."]],
    fiche: [["Mon rôle", "Conception et développement, seul, de l’API à l’application mobile"], ["Cadre", "Projet de fin d’études, en stage chez SMART MS SA à Nouakchott, de mars à juin 2026"], ["Technologies", "Laravel 12, Angular 20, Flutter, MySQL, Firebase"]],
    choix: "Trois choix techniques",
    choixL: [["Des droits vérifiés par l’API", "La règle est écrite une seule fois, côté serveur, et s’applique aux listes, aux fiches et aux statistiques."], ["Un suivi en temps réel", "Quand un statut change, le site se met à jour sans recharger la page, grâce à un canal WebSocket privé. Sur mobile, une notification push prend le relais."], ["Des alertes selon l’importance", "Chaque événement part en notification push. Le SMS est réservé aux changements de statut et aux dossiers urgents, et seulement si la personne l’a accepté."]],
    site: "Le site web",
    images: ["Côté habitant : signaler un problème", "Côté commune : suivre les dossiers (données de démonstration)"],
    mieux: "Ce que j’améliorerais",
    mieuxL: [["Répartir la charge", "Aujourd’hui, un dossier va toujours au premier agent du service. Il devrait aller au moins chargé."], ["Tester davantage", "Les tests automatiques couvrent surtout le démarrage. Je commencerais par les droits d’accès."], ["Classer avec l’IA", "Un modèle pourrait proposer la catégorie et l’urgence à partir du texte, en français ou en arabe, et repérer les doublons d’un même quartier."]],
    statuts: ["En attente", "En cours", "Résolue"],
    fiche3d: {"titre": "Lampadaire éteint", "puce": "Éclairage"}
  },
  en: {
    suivre: "Follow the report",
    services: ["Lighting", "Water", "Cleaning", "Roads"],
    hero: "One report, from the first tap to the fix.",
    pas: [["The resident reports", "A street light no longer works. They choose a category, describe the problem and add a photo, a video or a voice message. Their GPS position becomes a readable address."], ["The API assigns", "It computes the priority and gives the case to an agent of the right department. The resident and the agent are both notified."], ["The agent handles it", "They move the case forward, and the resident follows every step."], ["The municipality steers", "A dashboard shows the average resolution time, the rate per department and the cases open for more than seven days."], ["Who sees what?", "Everyone only has access to the cases that concern them. Tap a role to see."]],
    roles: [["Resident", "They only see their own cases."], ["Agent", "They see every case of their department, and no other."], ["Municipality", "The administrator sees the cases of every department."]],
    fiche: [["My role", "Design and development, alone, from the API to the mobile app"], ["Context", "Final-year project, during an internship at SMART MS SA in Nouakchott, from March to June 2026"], ["Technologies", "Laravel 12, Angular 20, Flutter, MySQL, Firebase"]],
    choix: "Three technical choices",
    choixL: [["Rights checked by the API", "The rule is written once, on the server, and applies to lists, case pages and statistics."], ["Real-time tracking", "When a status changes, the website updates without reloading, through a private WebSocket channel. On mobile, a push notification takes over."], ["Alerts that match the importance", "Every event sends a push notification. SMS is kept for status changes and urgent cases, and only if the person agreed to it."]],
    site: "The website",
    images: ["For residents: reporting a problem", "For the municipality: following the cases (demo data)"],
    mieux: "What I would improve",
    mieuxL: [["Share the workload", "Today, a case always goes to the first agent of the department. It should go to the least busy one."], ["Test more", "Automated tests mostly cover the start-up. I would begin with access rights."], ["Classify with AI", "A model could suggest the category and urgency from the text, in French or Arabic, and spot duplicates in the same neighbourhood."]],
    statuts: ["Pending", "In progress", "Solved"],
    fiche3d: {"titre": "Street light out", "puce": "Lighting"}
  },
  ar: {
    suivre: "تابع البلاغ",
    services: ["الإنارة", "الماء", "النظافة", "الطرق"],
    hero: "بلاغ واحد، من أول لمسة حتى الحل.",
    pas: [["الساكن يبلّغ", "في شارعه عمود إنارة لا يعمل. يختار فئة ويصف المشكلة ويضيف صورة أو فيديو أو رسالة صوتية، ويتحول موقع GPS إلى عنوان مقروء."], ["الواجهة البرمجية توزّع", "تحسب الأولوية وتسند الملف إلى موظف في المصلحة المعنية، ويصل إشعار إلى الساكن والموظف."], ["الموظف يعالج", "يحدّث حالة الملف، ويتابع الساكن كل خطوة."], ["البلدية تتابع", "لوحة قيادة تُظهر متوسط مدة الحل، والنسبة لكل مصلحة، والملفات المفتوحة منذ أكثر من سبعة أيام."], ["من يرى ماذا؟", "لا يصل كل شخص إلا إلى الملفات التي تخصه. المس دورا لترى."]],
    roles: [["الساكن", "يرى ملفاته فقط."], ["الموظف", "يرى كل ملفات مصلحته، ولا يرى غيرها."], ["البلدية", "يرى المدير ملفات كل المصالح."]],
    fiche: [["دوري", "التصميم والتطوير وحدي، من الواجهة البرمجية إلى تطبيق الهاتف"], ["الإطار", "مشروع تخرج خلال تدريب في SMART MS SA بنواكشوط، من مارس إلى يونيو 2026"], ["التقنيات", "Laravel 12، Angular 20، Flutter، MySQL، Firebase"]],
    choix: "ثلاثة خيارات تقنية",
    choixL: [["صلاحيات يتحقق منها الخادم", "القاعدة مكتوبة مرة واحدة على الخادم، وتُطبَّق على القوائم والملفات والإحصائيات."], ["متابعة فورية", "عندما تتغير الحالة، يتحدّث الموقع دون إعادة تحميل الصفحة عبر قناة WebSocket خاصة، وعلى الهاتف يصل إشعار."], ["تنبيهات حسب الأهمية", "كل حدث يرسل إشعارا. أما الرسائل القصيرة فهي لتغيّر الحالة والملفات المستعجلة، وبموافقة الشخص فقط."]],
    site: "الموقع",
    images: ["من جهة الساكن: الإبلاغ عن مشكلة", "من جهة البلدية: متابعة الملفات (بيانات تجريبية)"],
    mieux: "ما الذي سأحسّنه",
    mieuxL: [["توزيع العبء", "اليوم يذهب الملف دائما إلى أول موظف في المصلحة. يجب أن يذهب إلى الأقل انشغالا."], ["اختبارات أكثر", "الاختبارات الآلية تغطي أساسا بدء التشغيل. سأبدأ بصلاحيات الوصول."], ["التصنيف بالذكاء الاصطناعي", "يمكن لنموذج أن يقترح الفئة ودرجة الاستعجال من النص، بالفرنسية أو العربية، ويكشف البلاغات المكررة في الحي نفسه."]],
    statuts: ["في الانتظار", "قيد المعالجة", "تم الحل"],
    fiche3d: {"titre": "عمود إنارة معطّل", "puce": "الإنارة"}
  }
};
