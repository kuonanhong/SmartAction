import {copyPose,neutralPose} from './training.js';
// Short controls remain readable on narrow screens. Movement names and notes
// come from the course itself, so one option always corresponds to one pose.
const labels={
 'zh-TW':['上一式','下一式','連續示範','回到跟練','示範速度','空手觀摩，請勿手持器械','新課程','選招','課程說明','示範結束'],
 'zh-CN':['上一式','下一式','连续示范','回到跟练','示范速度','空手观摩，请勿手持器械','新课程','选招','课程说明','示范结束'],
 en:['Previous move','Next move','Watch all','Practise','Demo speed','Empty hands only. Do not hold a weapon.','New course','Choose move','Course notes','Demo finished'],
 ja:['前の型','次の型','連続演武','練習に戻る','演武速度','道具は持たず、素手で見学してください','新講座','型を選ぶ','講座の説明','演武終了'],
 ko:['이전 동작','다음 동작','연속 시범','연습 복귀','시범 속도','도구를 들지 말고 맨손으로 관찰하세요','새 강좌','동작 선택','강좌 소개','시범 끝'],
 es:['Anterior','Siguiente','Ver serie','Practicar','Velocidad','Manos vacías, sin armas.','Nuevo curso','Elegir paso','Sobre el curso','Fin de la serie'],
 fr:['Précédent','Suivant','Démo suivie','Pratiquer','Vitesse','Gardez les mains vides, sans arme.','Nouveau cours','Choisir','Présentation','Fin de la démo'],
 de:['Zurück','Weiter','Vorführung','Üben','Tempo','Nur mit leeren Händen, ohne Waffen.','Neuer Kurs','Auswahl','Kursinfo','Vorführung beendet'],
 pt:['Anterior','Próximo','Ver série','Praticar','Velocidade','Mãos vazias, sem armas.','Novo curso','Escolher','Sobre o curso','Fim da série'],
 it:['Precedente','Seguente','Vedi serie','Pratica','Velocità','A mani vuote, senza armi.','Nuovo corso','Scegli','Info sul corso','Fine della serie'],
 id:['Sebelumnya','Berikutnya','Peragaan','Latihan','Kecepatan','Tangan kosong, tanpa senjata.','Kelas baru','Pilih gerakan','Info kelas','Peragaan selesai'],
 vi:['Thế trước','Thế sau','Xem liền','Tập theo','Tốc độ','Tay không, không cầm vũ khí.','Bài mới','Chọn thế','Giới thiệu','Xong bài mẫu'],
 th:['ท่าก่อนหน้า','ท่าถัดไป','ดูต่อเนื่อง','กลับไปฝึก','ความเร็ว','มือเปล่าเท่านั้น ห้ามถืออาวุธ','คอร์สใหม่','เลือกท่า','ข้อมูลคอร์ส','จบการสาธิต'],
 ar:['الحركة السابقة','الحركة التالية','عرض متواصل','تدرّب','السرعة','شاهد بيدين فارغتين ولا تمسك سلاحًا.','درس جديد','اختر حركة','عن الدرس','انتهى العرض'],
 hi:['पिछली मुद्रा','अगली मुद्रा','क्रम देखें','अभ्यास','गति','खाली हाथ देखें। हथियार न उठाएँ।','नया पाठ','मुद्रा चुनें','पाठ की जानकारी','प्रदर्शन समाप्त'],
 ru:['Назад','Вперёд','Показ','К практике','Скорость','Только с пустыми руками, без оружия.','Новый курс','Выбор','О курсе','Показ окончен'],
 tr:['Önceki','Sonraki','Gösteri','Çalış','Hız','Eller boş olmalı, silah tutmayın.','Yeni ders','Seç','Ders bilgisi','Gösteri bitti'],
 nl:['Vorige','Volgende','Bekijk reeks','Oefenen','Tempo','Houd je handen leeg, zonder wapen.','Nieuwe les','Kies','Over de les','Einde van de reeks']
};
export function navLabels(language){
 const [prev,next,watch,exit,speed,safe,featured,pick,about,end]=labels[language]||labels.en;
 return {prev,next,watch,exit,speed,safe,featured,pick,about,end};
}
export function deepLink(href,courses,defaultId){
 const q=new URL(href).searchParams;
 const course=courses.find(c=>c.id===q.get('course'))||courses.find(c=>c.id===defaultId)||courses[0];
 const n=Number(q.get('move'));
 return {course,index:q.get('course')===course.id&&Number.isInteger(n)&&n>=1&&n<=course.moves.length?n-1:0};
}
export function selectStep(session,index){
 if(!Number.isInteger(index)||index<0||index>=session.moves.length)return false;
 session.index=index;
 session.paused=false;
 session.previous=index?copyPose(session.moves[index-1].pose):neutralPose();
 session.teacher=copyPose(session.previous);
 session.beginDemo();
 return true;
}
