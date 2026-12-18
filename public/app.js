const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const poster = $('.poster img[data-fallback]');
if (poster) {
  function usePosterFallback() {
    poster.removeEventListener('error', usePosterFallback);
    poster.src = poster.dataset.fallback;
  }
  // The WebP request may have failed before this deferred script ran.
  if (poster.complete && !poster.naturalWidth) usePosterFallback();
  else if (!poster.complete) poster.addEventListener('error', usePosterFallback);
}

const toggle = $('#toggle');
const links = $('#links');
const header = $('header');
const desktopMenu = matchMedia('(min-width: 961px)');
function menu(open) {
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  links.classList.toggle('visible', open);
  toggle.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}
toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') === 'false');
links.addEventListener('click', event => {
  if (event.target.closest('a')) menu(false);
});
document.addEventListener('click', event => {
  if (!links.contains(event.target) && !toggle.contains(event.target)) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('visible')) {
    menu(false);
    toggle.focus();
  }
});
desktopMenu.addEventListener('change', event => {
  if (event.matches) menu(false);
});

const nav = all('#links a');
const defaultLink = links.querySelector('[aria-current]');
const anchoredLinks = nav
  .filter(link => link.getAttribute('href').startsWith('#'))
  .map(link => [link, document.getElementById(link.hash.slice(1))])
  .filter(([, section]) => section);
function syncHeader() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const marker = header.getBoundingClientRect().bottom + 18;
  const reached = anchoredLinks.findLast(([, section]) => section.getBoundingClientRect().top <= marker);
  const current = atEnd ? nav.at(-1) : reached?.[0] || defaultLink;
  nav.forEach(link => {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', syncHeader, {passive:true});
window.addEventListener('resize', syncHeader);
window.addEventListener('pageshow', syncHeader);
if ('ResizeObserver' in window) new ResizeObserver(syncHeader).observe(document.body);
syncHeader();

const pages=["public/tieng-anh-ielts","public/lap-trinh","public/tri-tue-nhan-tao","public/robotics"];
const groups=['all','hoc-sinh','sinh-vien','nguoi-di-lam'];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const detail=document.body.classList.contains('detail');
let audience=0;
if(!detail){
const headings=[
 ['Vững ngoại ngữ.','Giỏi công nghệ.','Khám phá khóa học'],
 ['Tự tin giao tiếp','bằng tiếng Anh.','Khám phá tiếng Anh'],
 ['Từ ý tưởng đến','dòng mã đầu tiên.','Khám phá lập trình']
];
const tracks=all('[data-slide]');
let slide=0;
function changeSlide(index){
  slide=(index+headings.length)%headings.length;
  all('.backdrop').forEach((el,i)=>el.classList.toggle('active',i===slide));
  tracks.forEach((el,i)=>el.setAttribute('aria-pressed',i===slide));
  const [line1,line2,cta]=headings[slide];
  $('h1').innerHTML=line1+'<br><span>'+line2+'</span>';
  $('.banner a').textContent=cta;
  $('.banner a').href=slide?pages[slide-1]+'.html':'#khoa-hoc';
  if(!motion.matches)$('.banner').animate([{opacity:.1,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:650,easing:'cubic-bezier(.2,.75,.2,1)'});
  restart();
}
tracks.forEach((el,i)=>el.onclick=()=>changeSlide(i));
all('.sliders .controls button:not(#playback)').forEach((el,i)=>el.onclick=()=>changeSlide(slide+(i?1:-1)));
let touchX=0,touchY=0;
$('.hero').addEventListener('touchstart',e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY},{passive:true});
$('.hero').addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;
 if(Math.abs(dx)>65 && Math.abs(dx)>Math.abs(dy)*1.5)changeSlide(slide+(dx>0?-1:1));
},{passive:true});


const hero=$('.hero'),pause=$('#playback');
tracks.forEach(b=>b.append(document.createElement('span')));
let paused=motion.matches,inView=true,remaining=6500,clockId,start=0,progress;
function stopTimer(){
 if(!clockId)return;
 clearTimeout(clockId);
 clockId=0;
 remaining=Math.max(0,remaining-(performance.now()-start));
 progress?.pause();
}
function runTimer(){
 if(paused||document.hidden||!inView||$('dialog[open]')||$('#links.visible')||hero.matches(':focus-within')&&hero.matches(':has(:focus-visible)')){
  stopTimer();return
 }
 if(clockId)return;
 start=performance.now();
 clockId=setTimeout(()=>changeSlide(slide+1),remaining);
 progress?.play();
}
function restart(){
 stopTimer();
 progress?.cancel();
 remaining=6500;
 progress=tracks[slide].querySelector("span").animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:remaining,fill:'forwards'});
 progress.pause();
 runTimer();
}
function renderControl(){
 pause.setAttribute('aria-label',paused?'Bật chuyển ảnh':'Tạm dừng chuyển ảnh');
 pause.querySelector('path').setAttribute('d',paused?'M6 4v16l13-8Z':'M8 5v14M16 5v14');
}
pause.onclick=()=>{paused=!paused;renderControl();runTimer()};
motion.addEventListener('change',()=>{paused=motion.matches;renderControl();runTimer()});
document.addEventListener('visibilitychange',runTimer);
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;runTimer()}).observe(hero);
hero.addEventListener('focusin',runTimer);
hero.addEventListener('focusout',()=>requestAnimationFrame(runTimer));
new MutationObserver(runTimer).observe($('#links'),{attributes:true,attributeFilter:['class']});
all('dialog').forEach(el=>new MutationObserver(runTimer).observe(el,{attributes:true,attributeFilter:['open']}));
renderControl();
restart();
const filters=all('.filters button');
const catalog=[
 {
  "title": "Tiếng Anh & IELTS",
  "image": "english",
  "paths": [
   [
    null,
    "Giao tiếp, tiếng Anh học thuật và luyện thi IELTS theo mục tiêu cá nhân.",
    [
     "Trẻ em luyện nghe và kể chuyện theo giáo trình NGL Cengage.",
     "Học viên IELTS luyện cách đọc biểu đồ và lập luận trong bài viết.",
     "Người đi làm thực hành phỏng vấn, họp và viết email."
    ],
    "Kể về một địa điểm yêu thích trong một phút và trả lời câu hỏi của bạn cùng lớp."
   ],
   [
    "Tiếng Anh cho học sinh",
    "Luyện phát âm, phản xạ hội thoại và diễn đạt ý tưởng với Global English.",
    [
     "Nghe hội thoại ngắn và nhận biết trọng âm, ngữ điệu.",
     "Đặt câu hỏi, kể chuyện và mô tả tranh bằng từ vựng theo chủ đề.",
     "Làm quen với cách đọc tìm ý chính và viết đoạn văn."
    ],
    "Giới thiệu một địa điểm yêu thích trong một phút, sau đó trả lời câu hỏi của bạn cùng lớp."
   ],
   [
    "Tiếng Anh học thuật và IELTS",
    "Rèn bốn kỹ năng IELTS, đọc tài liệu chuyên ngành và thuyết trình bằng tiếng Anh.",
    [
     "Xác định kỹ năng cần ưu tiên dựa trên điểm mục tiêu.",
     "Nghe bài giảng, ghi chú và tìm thông tin trong bài đọc.",
     "Lập dàn ý bài viết, trình bày quan điểm và luyện phản hồi câu hỏi."
    ],
    "Đọc một biểu đồ, viết đoạn mô tả xu hướng và trình bày nhận xét bằng tiếng Anh."
   ],
   [
    "Giao tiếp trong công việc",
    "Luyện phỏng vấn, trao đổi với đối tác và viết email công việc bằng tiếng Anh.",
    [
     "Giới thiệu kinh nghiệm và mô tả trách nhiệm trong một dự án.",
     "Luyện nghe trong cuộc họp, hỏi lại và xác nhận thông tin.",
     "Soạn email hẹn lịch, báo tiến độ và phản hồi yêu cầu."
    ],
    "Mô phỏng cuộc họp với khách hàng rồi viết email tóm tắt những việc hai bên đã thống nhất."
   ]
  ]
 },
 {
  "title": "Lập trình",
  "image": "technology",
  "paths": [
   [
    null,
    "Từ tư duy thuật toán với Scratch đến viết chương trình và xử lý dữ liệu bằng Python.",
    [
     "Học sinh dùng Scratch để điều khiển nhân vật và tính điểm.",
     "Sinh viên viết ứng dụng Python có chức năng lưu và tra cứu.",
     "Người đi làm tự động hóa việc tổng hợp báo cáo từ bảng tính."
    ],
    "Viết chương trình quản lý chi tiêu, phân nhóm giao dịch và tính tổng theo tháng."
   ],
   [
    "Scratch và tư duy thuật toán",
    "Tạo trò chơi với Scratch, sau đó chuyển từ khối lệnh sang mã Python.",
    [
     "Điều khiển nhân vật bằng sự kiện và tọa độ.",
     "Dùng biến, vòng lặp và điều kiện để tính điểm.",
     "Thử nhiều tình huống, tìm lỗi và sửa chương trình."
    ],
    "Lập trình trò chơi thu thập vật phẩm có bộ đếm thời gian và bảng điểm."
   ],
   [
    "Python cho dự án cá nhân",
    "Củng cố tư duy thuật toán, cấu trúc dữ liệu và thực hành xây dựng ứng dụng nhỏ.",
    [
     "Tổ chức dữ liệu bằng danh sách và từ điển.",
     "Tách chương trình thành hàm để tái sử dụng và kiểm thử.",
     "Đọc, ghi tệp và xử lý dữ liệu nhập sai."
    ],
    "Viết ứng dụng quản lý chi tiêu, lưu giao dịch và tổng hợp theo tháng."
   ],
   [
    "Python trong công việc",
    "Dùng Python để xử lý bảng dữ liệu và tự động hóa các tác vụ lặp lại.",
    [
     "Làm quen với biến, hàm và cách đọc lỗi.",
     "Đọc dữ liệu CSV, chuẩn hóa định dạng và tìm dòng trùng lặp.",
     "Gộp nhiều tệp, tính tổng theo nhóm và xuất báo cáo."
    ],
    "Gộp các bảng bán hàng theo tuần thành một báo cáo tháng và đối chiếu số liệu gốc."
   ]
  ]
 },
 {
  "title": "Trí tuệ nhân tạo",
  "image": "ai",
  "paths": [
   [
    null,
    "Tìm hiểu cách AI học từ dữ liệu và ứng dụng AI vào học tập, công việc.",
    [
     "Học sinh tìm hiểu vì sao máy nhận diện sai một hình ảnh.",
     "Sinh viên huấn luyện và đánh giá mô hình dự đoán đơn giản.",
     "Người đi làm đối chiếu bản tóm tắt của AI với tài liệu gốc."
    ],
    "Từ một biên bản họp mẫu, lập bảng công việc rồi kiểm tra từng thời hạn và người phụ trách."
   ],
   [
    "Khám phá AI",
    "Khám phá nhận diện hình ảnh, dữ liệu và cách kiểm tra câu trả lời từ AI.",
    [
     "Nhận diện ví dụ về AI trong đời sống.",
     "Tìm hiểu cách dữ liệu mẫu giúp máy phân loại hình ảnh.",
     "So sánh dự đoán với kết quả thật và tìm nguyên nhân nhầm lẫn."
    ],
    "Chọn ví dụ về hai loại trái cây và tìm tình huống khiến máy nhận diện sai."
   ],
   [
    "AI Foundations",
    "Tìm hiểu học máy, dữ liệu huấn luyện và cách đánh giá một mô hình dự đoán.",
    [
     "Phân biệt AI, học máy và học sâu qua ví dụ.",
     "Chọn đặc trưng đầu vào, phân chia dữ liệu huấn luyện và kiểm tra.",
     "So sánh dự đoán với kết quả thực để hiểu sai số."
    ],
    "Thử dự đoán giá nhà từ diện tích trên một bộ dữ liệu mẫu và giải thích các trường hợp sai lệch."
   ],
   [
    "AI ứng dụng cho người đi làm",
    "Soạn thảo, tổng hợp tài liệu và kiểm tra kết quả AI trước khi sử dụng.",
    [
     "Viết yêu cầu rõ mục tiêu, bối cảnh và định dạng đầu ra.",
     "Tóm tắt tài liệu, so sánh phương án và lập danh sách việc cần làm.",
     "Đối chiếu kết quả với nguồn và loại bỏ dữ liệu riêng tư trước khi sử dụng công cụ."
    ],
    "Dùng biên bản họp mẫu để tạo bảng công việc, người phụ trách và thời hạn, rồi kiểm tra từng dòng."
   ]
  ]
 },
 {
  "title": "Robotics",
  "image": "robotics",
  "paths": [
   [
    null,
    "Lắp ráp mô hình, lập trình cảm biến và thử nghiệm robot trong các nhiệm vụ thực tế.",
    [
     "Tìm hiểu cấu tạo bộ robot, bánh xe và động cơ.",
     "Viết lệnh điều khiển hướng di chuyển, tốc độ và thời gian.",
     "Đọc tín hiệu cảm biến, kiểm tra phản ứng và điều chỉnh chương trình."
    ],
    "Thiết kế đường chạy và lập trình robot dừng trước vật cản ở khoảng cách đã chọn."
   ],
   [
    "Robotics cho học sinh",
    "Kết hợp cơ khí, cảm biến và lập trình để điều khiển robot.",
    [
     "Tìm hiểu cấu tạo bộ robot, bánh xe và động cơ.",
     "Viết lệnh điều khiển hướng di chuyển, tốc độ và thời gian.",
     "Đọc tín hiệu cảm biến, kiểm tra phản ứng và điều chỉnh chương trình."
    ],
    "Thiết kế đường chạy và lập trình robot dừng trước vật cản ở khoảng cách đã chọn."
   ]
  ]
 }
];
function drawCourses(index){
 audience=index;
 filters.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index));
 const grid=$('.catalog');
 grid.replaceChildren();
 catalog.forEach((item,id)=>{
  if(!item.paths[index])return;
  const article=document.createElement('article');
  article.dataset.course=id;
  const href=pages[id]+'.html'+(index?'?nhom='+groups[index]:'');
  const [track,summary,skills,exercise]=item.paths[index];
  article.innerHTML=`
   <a href="${href}" class="picture" aria-label="Khám phá ${item.title}"><div class="pic ${item.image}"></div></a>
   <div class="syllabus">
    <p class="label">${track||['Ngôn ngữ','Khoa học máy tính','AI ứng dụng','Robot cho học sinh'][id]}</p>
    <h3>${item.title}</h3>
    <p>${summary}</p>
    <ul>${skills.map(skill=>'<li>'+skill+'</li>').join('')}</ul>
    <p class="exercise"><strong>Bài tập mẫu</strong> ${exercise}</p>
    <div class="actions"><button class="primary" data-enroll="${id}" aria-label="Đăng ký học ${item.title}">Đăng ký học</button>
    <a class="course-link" href="${href}" aria-label="Chi tiết ${item.title}">Xem chi tiết <span aria-hidden="true">↗</span></a></div>
   </div>`;
  grid.append(article);
  if(!motion.matches && document.readyState==='complete')article.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:450,delay:55*id,fill:'backwards',easing:'ease-out'});
 });
}
filters.forEach((btn,i)=>btn.onclick=()=>{drawCourses(i);history.replaceState({audience:i},'',location.href)});
drawCourses(history.state?.audience||0);
const album=$('#lightbox'),photos=all('.photo img');
let cursor=0;
function displayPhoto(i){
 cursor=(i+photos.length)%photos.length;
 const picture=photos[cursor];
 $('#lightbox img').src=picture.src;
 $('#lightbox img').alt=picture.alt;
 $('#lightbox span').textContent=picture.alt+' · '+(cursor+1)+' / '+photos.length;
}
photos.forEach((p,i)=>p.parentElement.onclick=()=>{displayPhoto(i);album.showModal()});
all('#lightbox .controls button').forEach((b,i)=>b.onclick=()=>displayPhoto(cursor+(i?1:-1)));
album.onkeydown=e=>{if(e.key==='ArrowLeft')displayPhoto(cursor-1);if(e.key==='ArrowRight')displayPhoto(cursor+1)};
}else{
 const plans=all('[data-plan]');
 function select(group,update){
  if(!plans.some(el=>el.dataset.plan===group))group=plans[0].dataset.plan;
  audience=groups.indexOf(group);
  all('[data-group]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.group===group));
  plans.forEach(el=>{
   el.hidden=el.dataset.plan!==group;
   if(!el.hidden&&!motion.matches)el.animate([{opacity:.2,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:400});
  });
  if(update)history.replaceState(null,'','?nhom='+group+location.hash);
 }
 all('[data-group]').forEach(b=>b.onclick=()=>select(b.dataset.group,true));
 select(new URLSearchParams(location.search).get('nhom'));
 const result=$('#result');
 all('[data-reply]').forEach(b=>b.onclick=()=>{
   all('[data-reply]').forEach(el=>el.setAttribute('aria-pressed',b===el));
   result.textContent=b.dataset.reply;
 });
 const range=$('.demo input');
 if(range){
  range.oninput=()=>{
   const n=Number(range.value);
   const fmt=v=>v.toLocaleString('vi-VN',{maximumFractionDigits:1});
   const ai=document.body.dataset.id==='2';
   $('#value').textContent=fmt(n)+(ai?' tỷ đồng':' cm');
   result.textContent=ai?'Sai số tuyệt đối là '+fmt(Math.abs(n-3)*1000)+' triệu đồng. '+(n===3?'Dự đoán trùng với giá thực tế.':'Khoảng cách từ dự đoán đến 3 tỷ đồng càng nhỏ, sai số càng thấp.'):n<10?'Robot dừng vì cảm biến báo dưới 10 cm.':n===10?'Robot vẫn đi. Đúng 10 cm chưa thỏa điều kiện nhỏ hơn 10 cm.':'Robot tiếp tục đi vì vật cản còn cách hơn 10 cm.';
  };
  range.oninput();
 }
}
const form=$('#registration'),subject=$('#subject'),learner=$('#learner'),signup=$('#signup');
const fields=signup.elements,receipt=$('#receipt'),error=$('#regError'),submit=signup.querySelector('button');
let sending=false;
function syncFields(){
 const robot=subject.value==='Robotics';
 if(robot)learner.selectedIndex=0;
 for(const opt of [...learner.options].slice(1))opt.disabled=robot;
 const adult=learner.selectedIndex>0;
 $('#childAge').hidden=$('#childName').hidden=fields.age.disabled=fields.student.disabled=adult;
}
subject.onchange=learner.onchange=syncFields;
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-enroll]');
 if(!button||sending)return;
 $('#reg-title').textContent='Đăng ký học';
 error.textContent='';
 signup.hidden=false;
 receipt.hidden=true;
 subject.selectedIndex=Number(button.dataset.enroll||document.body.dataset.id||0);
 learner.selectedIndex=Math.max(0,audience-1);
 syncFields();
 form.showModal();
 form.scrollTop=0;
});
function validateContact(){
 const phone=fields.phone.value.replace(/[\s.()-]/g,'');
 fields.phone.setCustomValidity(/^(0|\+84)\d{9}$/.test(phone)?'':'Nhập 10 chữ số bắt đầu bằng 0 hoặc dùng mã +84.');
 fields.namedItem('name').setCustomValidity(/^[\p{L}][^\r\n]+$/u.test(fields.namedItem('name').value.trim())?'':'Vui lòng điền họ tên của bạn.');
}
signup.oninput=validateContact;
form.oncancel=e=>{if(sending)e.preventDefault()};
$('#receipt button').onclick=()=>form.close();
signup.onsubmit=async e=>{
 e.preventDefault();
 if(sending)return;
 validateContact();
 if(!signup.reportValidity())return;
 const data=Object.fromEntries(new FormData(signup));
 sending=true;
 error.textContent='';
 $('#signup fieldset').disabled=submit.disabled=form.querySelector('.close').disabled=true;
 submit.textContent='Đang gửi…';
 try{
  const r=await fetch('/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const reply=await r.json();
  if(!r.ok||!reply.ok){
   if(r.status===400){error.textContent='Hãy kiểm tra lại họ tên, số điện thoại và các lựa chọn.';return}
   throw Error();
  }
  signup.reset();
  signup.hidden=true;
  $('#reg-title').textContent='Đã nhận đăng ký';
  $('#receipt p').textContent='Cảm ơn bạn đã đăng ký '+data.course+'. RocketEdu sẽ liên hệ qua số điện thoại bạn đã cung cấp để xác nhận lịch và học phí.';
  receipt.hidden=false;
  form.scrollTop=0;
  receipt.focus();
 }catch{
  error.innerHTML='Chưa xác nhận được đăng ký. Vui lòng gọi <a href="tel:0968284266">096 828 4266</a> để kiểm tra trước khi gửi lại.';
 }finally{
  $('#signup fieldset').disabled=submit.disabled=form.querySelector('.close').disabled=sending=false;
  submit.textContent='Gửi đăng ký';
 }
};
const consult=$('#consult');
all('[data-contact]').forEach(button=>button.onclick=()=>{
 const context=detail?$('h1').textContent+' · '+learner.options[audience-1].textContent:'';
 $('#topic').textContent=context;
 $('#mail').href='mailto:info@rocket.edu.vn?subject='+encodeURIComponent('Tư vấn khóa học RocketEdu '+context);
 consult.showModal();
});
all('dialog').forEach(dialog=>{
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{
  if(e.target!==dialog||sending)return;
  const box=dialog.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();
 };
});
if(!motion.matches && 'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
   observer.unobserve(target);
   if(!motion.matches)target.animate([{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'translateY(0)'}],{duration:780,delay:Number(target.dataset.delay||0),easing:'cubic-bezier(.2,.78,.22,1)',fill:'backwards'});
  }
 },{rootMargin:'0px 0px -4% 0px'});
 all('.course-head,.catalog article,.about-lead>*,.gallery-title,.photo,.readings>h2,.reading-grid>div,.faq>div,.enrollment,.foot>div,.training>.wrap,.insight>*,.lab,.course-intro>*').forEach(el=>{
  if(el.matches('.photo,.reading-grid>div,.foot>div'))el.dataset.delay=Array.from(el.parentElement.children).indexOf(el)*75;
  observer.observe(el);
 });
}

// Keep the glass indicator aligned when the fonts load or the tabs wrap.
all('.filters,.paths').forEach(group=>{
 function alignTab(animate){
  const tab=group.querySelector('button[aria-pressed="true"]');
  if(!tab || !tab.offsetWidth)return;
  group.classList.toggle('moving',animate);
  group.style.setProperty('--tab-x',tab.offsetLeft+'px');
  group.style.setProperty('--tab-y',tab.offsetTop+'px');
  group.style.setProperty('--tab-w',tab.offsetWidth+'px');
  group.style.setProperty('--tab-h',tab.offsetHeight+'px');
  group.classList.add('glass-tabs');
 }
 alignTab(false);
 new MutationObserver(()=>alignTab(true)).observe(group,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 if('ResizeObserver' in window){
  const resize=new ResizeObserver(()=>alignTab(false));
  resize.observe(group);
  group.querySelectorAll('button').forEach(tab=>resize.observe(tab));
 }else window.addEventListener('resize',()=>alignTab(false));
});

const hoverLight=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
document.addEventListener('pointermove',event=>{
 if(!hoverLight.matches || event.pointerType==='touch')return;
 const button=event.target.closest('.primary,.outline,.controls button');
 if(!button)return;
 const bounds=button.getBoundingClientRect();
 button.style.setProperty('--glint-x',(event.clientX-bounds.left)+'px');
 button.style.setProperty('--glint-y',(event.clientY-bounds.top)+'px');
},{passive:true});
