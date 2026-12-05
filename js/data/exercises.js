// Egzersiz kütüphanesi.
// slot   : programdaki görevi (motor bu etiketle seçer)
// equip  : machine | cable | barbell | dumbbell | body | band
// lvl    : en düşük seviye (1 başlangıç, 2 orta, 3 ileri)
// avoid  : bu sakatlıklarda seçilmez (bel, diz, omuz)
// img    : assets/exercises/<img>-0.jpg ve -1.jpg (free-exercise-db, public domain)
// video  : varsa elle seçilmiş video; yoksa YouTube araması kullanılır
// cue    : PDF'te hareketin altına yazılan kısa ipucu

export const EXERCISES = [
  // ---------- GÖĞÜS ----------
  { id: 'incline_machine_press', name: 'Incline Chest Press Machine', tr: 'Makinede eğimli göğüs pres', slot: ['chest_incline'], equip: 'machine', lvl: 1, img: 'Leverage_Incline_Chest_Press', video: 'https://www.youtube.com/watch?v=u12ixijaB7c', cue: 'Kürek kemiklerini geride tut, dirsekleri gövdeden 45° açıda indir.' },
  { id: 'smith_incline_press', name: 'Smith Machine Incline Bench Press', tr: 'Smith makinede eğimli bench press', slot: ['chest_incline', 'chest_compound'], equip: 'machine', lvl: 2, avoid: ['omuz'], img: 'Smith_Machine_Incline_Bench_Press', video: 'https://www.youtube.com/watch?v=b8DqTO6ak0k', cue: 'Bar üst göğse insin, sehpa 30° olsun.' },
  { id: 'incline_db_press', name: 'Incline Dumbbell Press', tr: 'Eğimli dambıl pres', slot: ['chest_incline', 'chest_compound'], equip: 'dumbbell', lvl: 1, img: 'Incline_Dumbbell_Press', cue: 'Dambılları göğsün üst hizasına kontrollü indir.' },
  { id: 'machine_chest_press', name: 'Chest Press Machine', tr: 'Makinede göğüs pres', slot: ['chest_compound'], equip: 'machine', lvl: 1, img: 'Machine_Bench_Press', cue: 'Tutacak göğüs ortası hizasında olsun, sırtını pedden ayırma.' },
  { id: 'barbell_bench', name: 'Barbell Bench Press', tr: 'Barbell bench press', slot: ['chest_compound'], equip: 'barbell', lvl: 2, avoid: ['omuz'], img: 'Barbell_Bench_Press_-_Medium_Grip', cue: 'Ayaklar yerde sabit, bar göğüs ucuna insin.' },
  { id: 'db_bench', name: 'Dumbbell Bench Press', tr: 'Düz sehpada dambıl pres', slot: ['chest_compound'], equip: 'dumbbell', lvl: 1, img: 'Dumbbell_Bench_Press', cue: 'Alt noktada göğsün gerildiğini hisset.' },
  { id: 'pec_deck', name: 'Pec Deck Machine Fly', tr: 'Pec deck (kelebek) makinesi', slot: ['chest_iso'], equip: 'machine', lvl: 1, img: 'Butterfly', video: 'https://www.youtube.com/watch?v=OSHy78fsNfo', cue: 'Kollar hafif bükük, ortada 1 saniye sık.' },
  { id: 'cable_crossover', name: 'Cable Crossover', tr: 'Kabloda çapraz fly', slot: ['chest_iso'], equip: 'cable', lvl: 2, img: 'Cable_Crossover', cue: 'Elleri göbek hizasında birleştir, göğsü sık.' },
  { id: 'db_fly', name: 'Dumbbell Fly', tr: 'Dambıl fly', slot: ['chest_iso'], equip: 'dumbbell', lvl: 1, avoid: ['omuz'], img: 'Dumbbell_Flyes', cue: 'Dirsekler sabit açıda, omuz hizasının altına inme.' },
  { id: 'push_up', name: 'Push-Up', tr: 'Şınav', slot: ['chest_compound', 'chest_iso'], equip: 'body', lvl: 1, img: 'Push-Up_Wide', cue: 'Gövde düz bir tahta gibi, göğüs yere yaklaşsın. Zorlanırsan dizler yerde yap.' },
  { id: 'incline_push_up', name: 'Incline Push-Up', tr: 'Eğimli şınav (eller yüksekte)', slot: ['chest_incline'], equip: 'body', lvl: 1, img: 'Incline_Push-Up', cue: 'Eller sehpa ya da koltukta, gövde düz.' },

  // ---------- OMUZ ----------
  { id: 'machine_shoulder_press', name: 'Shoulder Press Machine', tr: 'Makinede omuz pres', slot: ['shoulder_press'], equip: 'machine', lvl: 1, img: 'Machine_Shoulder_Military_Press', video: 'https://www.youtube.com/watch?v=Wqq43dKW1TU', cue: 'Belini pedden ayırma, tutacakları çene hizasına kadar indir.' },
  { id: 'db_shoulder_press', name: 'Seated Dumbbell Shoulder Press', tr: 'Oturarak dambıl omuz pres', slot: ['shoulder_press'], equip: 'dumbbell', lvl: 1, img: 'Dumbbell_Shoulder_Press', cue: 'Dirsekler hafif önde, tepede dambılları çarpıştırma.' },
  { id: 'smith_shoulder_press', name: 'Smith Machine Shoulder Press', tr: 'Smith makinede omuz pres', slot: ['shoulder_press'], equip: 'machine', lvl: 2, avoid: ['omuz'], img: 'Smith_Machine_Overhead_Shoulder_Press', cue: 'Bar çene hizasına insin, core sıkı.' },
  { id: 'db_lateral', name: 'Dumbbell Lateral Raise', tr: 'Dambıl yana açış', slot: ['shoulder_lateral'], equip: 'dumbbell', lvl: 1, img: 'Side_Lateral_Raise', video: 'https://www.youtube.com/shorts/G-piLwLu0d4', cue: 'Dirsekten kaldır, omuz hizasını geçme, trapez devreye girmesin.' },
  { id: 'cable_lateral', name: 'Cable Lateral Raise', tr: 'Kabloda yana açış', slot: ['shoulder_lateral'], equip: 'cable', lvl: 2, img: 'Cable_Seated_Lateral_Raise', video: 'https://www.youtube.com/watch?v=lq7eLC30b9w', cue: 'Tek kol, hareket boyunca gerilimi kaybetme.' },
  { id: 'band_lateral', name: 'Band Lateral Raise', tr: 'Lastik bantla yana açış', slot: ['shoulder_lateral'], equip: 'band', lvl: 1, img: 'Lateral_Raise_-_With_Bands', cue: 'Bandı ayağının altına bas, yavaş indir.' },
  { id: 'rear_delt_machine', name: 'Rear Delt Fly Machine', tr: 'Makinede arka omuz', slot: ['rear_delt'], equip: 'machine', lvl: 1, img: 'Reverse_Machine_Flyes', video: 'https://www.youtube.com/shorts/TxoDSfcObdU', cue: 'Kollar düz, kürek kemiklerini sıkıştırmadan arka omuzla aç.' },
  { id: 'face_pull', name: 'Face Pull', tr: 'Face pull (kabloda yüze çekiş)', slot: ['rear_delt'], equip: 'cable', lvl: 2, img: 'Face_Pull', cue: 'İpi alına doğru çek, dirsekler yüksekte.' },
  { id: 'db_rear_delt', name: 'Bent-Over Dumbbell Rear Delt Raise', tr: 'Eğilerek dambıl arka omuz', slot: ['rear_delt'], equip: 'dumbbell', lvl: 1, avoid: ['bel'], img: 'Seated_Bent-Over_Rear_Delt_Raise', cue: 'Oturarak öne eğil, kolları yana aç.' },

  // ---------- TRICEPS ----------
  { id: 'triceps_pushdown', name: 'Triceps Pushdown', tr: 'Kabloda triceps pushdown', slot: ['triceps'], equip: 'cable', lvl: 1, img: 'Triceps_Pushdown', video: 'https://www.youtube.com/shorts/WjLJ7zIppXQ', cue: 'Dirsekler gövdeye yapışık, sadece ön kol hareket etsin.' },
  { id: 'rope_overhead_ext', name: 'Cable Rope Overhead Triceps Extension', tr: 'Kabloda ip ile baş üstü triceps', slot: ['triceps'], equip: 'cable', lvl: 2, avoid: ['omuz'], img: 'Cable_Rope_Overhead_Triceps_Extension', video: 'https://www.youtube.com/watch?v=vB5OHsJ3EME', cue: 'Dirsekleri sabit tut, tam açılışta 1 saniye sık.' },
  { id: 'rope_pushdown', name: 'Rope Triceps Pushdown', tr: 'İp ile triceps pushdown', slot: ['triceps'], equip: 'cable', lvl: 1, img: 'Triceps_Pushdown_-_Rope_Attachment', cue: 'Altta ipi iki yana aç.' },
  { id: 'db_overhead_ext', name: 'Dumbbell Overhead Triceps Extension', tr: 'Dambılla baş üstü triceps', slot: ['triceps'], equip: 'dumbbell', lvl: 1, avoid: ['omuz'], img: 'Dumbbell_One-Arm_Triceps_Extension', cue: 'Dirsekler tavana baksın, ense arkasına kontrollü indir.' },
  { id: 'bench_dips', name: 'Bench Dips', tr: 'Sehpada triceps dips', slot: ['triceps'], equip: 'body', lvl: 1, avoid: ['omuz'], img: 'Bench_Dips', cue: 'Kalça sehpaya yakın, dirsekler geriye baksın.' },

  // ---------- SIRT ----------
  { id: 'lat_pulldown', name: 'Lat Pulldown', tr: 'Lat pulldown (önden çekiş)', slot: ['back_vertical'], equip: 'cable', lvl: 1, img: 'Wide-Grip_Lat_Pulldown', video: 'https://www.youtube.com/shorts/JtR_jfdHYwY', cue: 'Barı üst göğse çek, dirsekleri aşağı ve geriye götür.' },
  { id: 'close_pulldown', name: 'Close-Grip Lat Pulldown', tr: 'Dar tutuş lat pulldown', slot: ['back_vertical'], equip: 'cable', lvl: 1, img: 'Close-Grip_Front_Lat_Pulldown', cue: 'Göğsü bara doğru kaldır, kanatları sık.' },
  { id: 'single_arm_high_row', name: 'Single Arm High Row', tr: 'Tek kol yüksek çekiş', slot: ['back_vertical', 'back_horizontal'], equip: 'machine', lvl: 2, img: 'One_Arm_Lat_Pulldown', video: 'https://www.youtube.com/watch?v=4QDCC2gU5_E', cue: 'Dirseği kalçaya doğru çek, gövdeyi döndürme.' },
  { id: 'assisted_pull_up', name: 'Assisted Pull-Up', tr: 'Destekli barfiks', slot: ['back_vertical'], equip: 'machine', lvl: 2, img: 'Band_Assisted_Pull-Up', cue: 'Çeneyi barın üstüne çıkar, kontrollü in.' },
  { id: 'seated_cable_row', name: 'Seated Cable Row', tr: 'Oturarak kablo row', slot: ['back_horizontal'], equip: 'cable', lvl: 1, img: 'Seated_Cable_Rows', video: 'https://www.youtube.com/watch?v=GZbfZ033f74', cue: 'Göğüs dik, tutacağı göbeğe çek, kürekleri sık.' },
  { id: 'db_row', name: 'One-Arm Dumbbell Row', tr: 'Tek kol dambıl row', slot: ['back_horizontal'], equip: 'dumbbell', lvl: 1, img: 'One-Arm_Dumbbell_Row', cue: 'Bir el ve diz sehpada, sırt düz, dambılı kalçaya çek.' },
  { id: 'barbell_row', name: 'Bent Over Barbell Row', tr: 'Öne eğilerek barbell row', slot: ['back_horizontal'], equip: 'barbell', lvl: 3, avoid: ['bel'], img: 'Bent_Over_Barbell_Row', cue: 'Sırt nötr, bar göbeğe gelsin.' },
  { id: 'chest_supported_row', name: 'Chest Supported Dumbbell Row', tr: 'Göğüs destekli dambıl row', slot: ['back_horizontal'], equip: 'dumbbell', lvl: 1, img: 'Dumbbell_Incline_Row', cue: 'Göğsün eğimli sehpada, belin yük almaz.' },
  { id: 'reverse_grip_pullover', name: 'Reverse Grip Pullover', tr: 'Ters tutuş pullover', slot: ['back_pullover'], equip: 'cable', lvl: 2, img: 'Straight-Arm_Pulldown', video: 'https://www.youtube.com/shorts/Ybd0M3wfAzg', cue: 'Sırtını iyice esnet, kontrol kanatlarında olsun.' },
  { id: 'straight_arm_pulldown', name: 'Straight-Arm Pulldown', tr: 'Düz kol pulldown', slot: ['back_pullover'], equip: 'cable', lvl: 1, img: 'Rope_Straight-Arm_Pulldown', cue: 'Kollar düz, barı uyluklara kadar indir.' },
  { id: 'db_pullover', name: 'Dumbbell Pullover', tr: 'Dambıl pullover', slot: ['back_pullover'], equip: 'dumbbell', lvl: 2, avoid: ['omuz'], img: 'Straight-Arm_Dumbbell_Pullover', cue: 'Kalça hafif aşağıda, göğüs kafesini aç.' },
  { id: 'band_row', name: 'Band Row', tr: 'Lastik bantla row', slot: ['back_horizontal', 'back_vertical'], equip: 'band', lvl: 1, img: 'Bodyweight_Mid_Row', cue: 'Bandı sabitle, dirsekleri geriye çek.' },
  { id: 'db_shrug', name: 'Dumbbell Shrugs', tr: 'Dambıl shrug (trapez)', slot: ['traps'], equip: 'dumbbell', lvl: 2, img: 'Dumbbell_Shrug', video: 'https://www.youtube.com/watch?v=cJRVVxmytaM', cue: 'Omuzları kulaklara doğru kaldır, tepede 1 saniye bekle.' },
  { id: 'hyperextension', name: 'Back Extension', tr: 'Hiperekstansiyon (bel)', slot: ['lower_back'], equip: 'machine', lvl: 1, img: 'Hyperextensions_Back_Extensions', cue: 'Gövde bacaklarla düz çizgiye gelene kadar kalk, fazla bükme.' },

  // ---------- BICEPS ----------
  { id: 'preacher_curl', name: 'Preacher Curl', tr: 'Preacher curl (scott sehpası)', slot: ['biceps'], equip: 'barbell', lvl: 1, img: 'Preacher_Curl', video: 'https://www.youtube.com/watch?v=Ja6ZlIDONac', cue: 'Kolun arkası pedde, altta tam açılma.' },
  { id: 'barbell_curl', name: 'Barbell Curl', tr: 'Barbell curl', slot: ['biceps'], equip: 'barbell', lvl: 1, img: 'Barbell_Curl', video: 'https://www.youtube.com/shorts/2ZlISIiQJ4Y', cue: 'Dirsekler sabit, gövdeyi sallama.' },
  { id: 'db_curl', name: 'Dumbbell Biceps Curl', tr: 'Dambıl biceps curl', slot: ['biceps'], equip: 'dumbbell', lvl: 1, img: 'Dumbbell_Bicep_Curl', cue: 'Yukarı çıkarken bileği dışa çevir.' },
  { id: 'hammer_curl', name: 'Hammer Curl', tr: 'Hammer curl', slot: ['biceps'], equip: 'dumbbell', lvl: 1, img: 'Hammer_Curls', cue: 'Avuç içleri birbirine baksın.' },
  { id: 'cable_curl', name: 'Cable Curl', tr: 'Kabloda biceps curl', slot: ['biceps'], equip: 'cable', lvl: 1, img: 'Standing_Biceps_Cable_Curl', cue: 'Tepede 1 saniye sık, yavaş indir.' },
  { id: 'incline_db_curl', name: 'Incline Dumbbell Curl', tr: 'Eğimli sehpada dambıl curl', slot: ['biceps'], equip: 'dumbbell', lvl: 2, img: 'Incline_Dumbbell_Curl', cue: 'Kollar gövdenin arkasında, uzun açıdan çalış.' },

  // ---------- BACAK ----------
  { id: 'barbell_squat', name: 'Squat', tr: 'Barbell squat', slot: ['quad_compound'], equip: 'barbell', lvl: 2, avoid: ['bel', 'diz'], img: 'Barbell_Squat', video: 'https://www.youtube.com/watch?v=SW_C1A-rejs', cue: 'Göğüs dik, dizler ayak ucu yönünde, kalça diz hizasına insin.' },
  { id: 'smith_squat', name: 'Smith Machine Squat', tr: 'Smith makinede squat', slot: ['quad_compound'], equip: 'machine', lvl: 1, avoid: ['bel'], img: 'Smith_Machine_Squat', cue: 'Ayaklar hafif önde, sırt düz.' },
  { id: 'goblet_squat', name: 'Goblet Squat', tr: 'Goblet squat', slot: ['quad_compound'], equip: 'dumbbell', lvl: 1, avoid: ['diz'], img: 'Goblet_Squat', cue: 'Dambılı göğsünde tut, dirsekler dizlerin içinden geçsin.' },
  { id: 'hack_squat', name: 'Hack Squat', tr: 'Hack squat', slot: ['quad_compound'], equip: 'machine', lvl: 2, avoid: ['diz'], img: 'Barbell_Hack_Squat', cue: 'Sırt pedde, derin ve kontrollü in.' },
  { id: 'leg_press', name: 'Leg Press', tr: 'Leg press', slot: ['quad_secondary', 'quad_compound'], equip: 'machine', lvl: 1, img: 'Leg_Press', video: 'https://www.youtube.com/watch?v=oujca3_Shgw', cue: 'Belini pedden kaldırma, dizleri tam kilitleme.' },
  { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', tr: 'Bulgarian split squat', slot: ['quad_secondary'], equip: 'dumbbell', lvl: 2, avoid: ['diz'], img: 'Split_Squat_with_Dumbbells', video: 'https://www.youtube.com/watch?v=K-6DG1hcHzU', cue: 'Arka ayak sehpada, ön diz ayak ucunu çok geçmesin.' },
  { id: 'walking_lunge', name: 'Dumbbell Walking Lunge', tr: 'Dambılla yürüyerek lunge', slot: ['quad_secondary'], equip: 'dumbbell', lvl: 1, avoid: ['diz'], img: 'Dumbbell_Lunges', cue: 'Uzun adım, arka diz yere yaklaşsın.' },
  { id: 'bodyweight_squat', name: 'Bodyweight Squat', tr: 'Vücut ağırlığıyla squat', slot: ['quad_compound', 'quad_secondary'], equip: 'body', lvl: 1, img: 'Bodyweight_Squat', cue: 'Topuklar yerde, kalçayı geriye it.' },
  { id: 'step_up', name: 'Dumbbell Step-Up', tr: 'Dambılla basamağa çıkış', slot: ['quad_secondary'], equip: 'dumbbell', lvl: 1, img: 'Dumbbell_Step_Ups', cue: 'Öndeki bacakla it, arka ayaktan destek alma.' },
  { id: 'leg_extension', name: 'Leg Extension', tr: 'Leg extension', slot: ['quad_iso'], equip: 'machine', lvl: 1, img: 'Leg_Extensions', cue: 'Tepede 1 saniye sık, yavaş indir.' },
  { id: 'rdl', name: 'Romanian Deadlift', tr: 'Romanian deadlift', slot: ['hinge'], equip: 'barbell', lvl: 2, avoid: ['bel'], img: 'Romanian_Deadlift', video: 'https://www.youtube.com/shorts/d-hn_0sEpRQ', cue: 'Kalçayı geriye it, bar bacağa yakın, sırt düz.' },
  { id: 'db_rdl', name: 'Dumbbell Romanian Deadlift', tr: 'Dambılla Romanian deadlift', slot: ['hinge'], equip: 'dumbbell', lvl: 1, avoid: ['bel'], img: 'Stiff-Legged_Dumbbell_Deadlift', cue: 'Arka bacakta gerilmeyi hisset, sırtı yuvarlama.' },
  { id: 'hip_thrust', name: 'Hip Thrust', tr: 'Hip thrust', slot: ['glute', 'hinge'], equip: 'barbell', lvl: 1, img: 'Barbell_Hip_Thrust', cue: 'Tepede kalçayı 1 saniye sık, çene göğse yakın.' },
  { id: 'glute_bridge', name: 'Glute Bridge', tr: 'Kalça köprüsü', slot: ['glute', 'hinge'], equip: 'body', lvl: 1, img: 'Single_Leg_Glute_Bridge', cue: 'Topuklardan it, belini değil kalçanı kaldır.' },
  { id: 'lying_leg_curl', name: 'Lying Leg Curl', tr: 'Yüzüstü leg curl', slot: ['ham_iso'], equip: 'machine', lvl: 1, img: 'Lying_Leg_Curls', video: 'https://www.youtube.com/shorts/ANKSmhT0dTk', cue: 'Kalçanı pedden kaldırma.' },
  { id: 'seated_leg_curl', name: 'Seated Leg Curl', tr: 'Oturarak leg curl', slot: ['ham_iso'], equip: 'machine', lvl: 1, img: 'Seated_Leg_Curl', cue: 'Altta 1 saniye sık.' },
  { id: 'ball_leg_curl', name: 'Swiss Ball Leg Curl', tr: 'Pilates topunda leg curl', slot: ['ham_iso'], equip: 'body', lvl: 1, img: 'Ball_Leg_Curl', cue: 'Kalça havada, topu topuklarla kendine çek.' },
  { id: 'calf_press', name: 'Calf Press', tr: 'Leg press\'te baldır', slot: ['calf'], equip: 'machine', lvl: 1, img: 'Calf_Press_On_The_Leg_Press_Machine', video: 'https://www.youtube.com/watch?v=YMmgqO8Jo-k', cue: 'Tam esnet, tepede 1 saniye bekle.' },
  { id: 'standing_calf', name: 'Standing Calf Raise', tr: 'Ayakta baldır', slot: ['calf'], equip: 'body', lvl: 1, img: 'Rocking_Standing_Calf_Raise', cue: 'Basamakta yap, altta tam esnet.' },
  { id: 'seated_calf', name: 'Seated Calf Raise', tr: 'Oturarak baldır', slot: ['calf'], equip: 'machine', lvl: 1, img: 'Seated_Calf_Raise', cue: 'Yavaş tempo, tepede sık.' },

  // ---------- KARIN ----------
  { id: 'plank', name: 'Plank', tr: 'Plank', slot: ['core'], equip: 'body', lvl: 1, img: 'Plank', video: 'https://www.youtube.com/watch?v=pSHjTRCQxIw', cue: 'Kalça düşmesin, karın ve kalçayı sık.', timed: true },
  { id: 'lying_leg_raise', name: 'Lying Leg Raise', tr: 'Yerde bacak kaldırma', slot: ['core'], equip: 'body', lvl: 1, avoid: ['bel'], img: 'Flat_Bench_Lying_Leg_Raise', video: 'https://www.youtube.com/watch?v=FZbT-m046Fs', cue: 'Bel yere yapışık, bacakları kontrollü indir.' },
  { id: 'weighted_crunch', name: 'Weighted Crunch', tr: 'Ağırlıklı mekik', slot: ['core'], equip: 'body', lvl: 2, img: 'Crunches', video: 'https://www.youtube.com/watch?v=6L5GptvvQaU', cue: 'Boynu çekme, karınla kalk.' },
  { id: 'cable_crunch', name: 'Cable Crunch', tr: 'Kabloda mekik', slot: ['core'], equip: 'cable', lvl: 2, img: 'Cable_Crunch', cue: 'Kalça sabit, kaburgaları leğene doğru bük.' },
  { id: 'flutter_kicks', name: 'Flutter Kicks', tr: 'Flutter kicks', slot: ['core'], equip: 'body', lvl: 2, avoid: ['bel'], img: 'Flutter_Kicks', video: 'https://www.youtube.com/watch?v=ANVdMDaYRts', cue: 'Bel yere yapışık, küçük ve hızlı vuruşlar.' },
  { id: 'hanging_leg_raise', name: 'Hanging Leg Raise', tr: 'Barda asılı bacak kaldırma', slot: ['core'], equip: 'body', lvl: 3, img: 'Hanging_Leg_Raise', cue: 'Sallanmadan, dizleri göğse çek.' },
  { id: 'crunch', name: 'Crunch', tr: 'Mekik (crunch)', slot: ['core'], equip: 'body', lvl: 1, img: 'Crunches', cue: 'Kürek kemikleri yerden kalksın yeter.' },
  { id: 'russian_twist', name: 'Russian Twist', tr: 'Russian twist', slot: ['core'], equip: 'body', lvl: 2, avoid: ['bel'], img: 'Russian_Twist', cue: 'Gövdeyi yanlara döndür, kalça sabit.' },
  { id: 'mountain_climber', name: 'Mountain Climbers', tr: 'Mountain climber', slot: ['core'], equip: 'body', lvl: 1, img: 'Mountain_Climbers', cue: 'Kalça omuz hizasında, dizleri göğse hızlı çek.', timed: true },
];

export function videoLink(ex) {
  if (ex.video) return ex.video;
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(ex.name + ' nasıl yapılır');
}

export const byId = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
