const endpoint='https://docs.google.com/forms/d/e/1FAIpQLSfkhvbtnyGXxlLxCSBKwIKS3rU7VhdufIpvLKYEYgsWz_F_og/formResponse?hl=en';
const courses=new Map([['Tiếng Anh & IELTS','Rocket English'],['Lập trình','Lập trình'],['Trí tuệ nhân tạo','Cần tư vấn thêm'],['Robotics','Robotics']]);
const ages=['4–6 tuổi','7–10 tuổi','11–14 tuổi','Từ 15 tuổi trở lên'];
const schedules=['Trong tuần','Thứ 7','Chủ nhật','Linh hoạt theo lịch trung tâm'];
function result(status){
 return Response.json({ok:status===200},{status,headers:{'Cache-Control':'no-store'}});
}
async function register(request){
 if(request.method!=='POST')return result(405);
 if(request.headers.get('Sec-Fetch-Site')==='cross-site'||request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return result(403);
 if(+request.headers.get('Content-Length')>6000)return result(413);
 let d;
 try{
  const input=await request.text();
  if(input.length>4000)return result(413);
  d=JSON.parse(input);
 }catch{return result(400)}
 if(!d || d.website || d.consent!=='on'||!courses.has(d.course)||!schedules.includes(d.schedule)
   ||!['Học sinh','Sinh viên','Người đi làm'].includes(d.group))return result(400);
 const school=d.group==='Học sinh';
 const age=school?d.age:ages[3];
 const clean=s=>typeof s==='string'?s.trim().replace(/\s+/g,' '):'';
 const name=clean(d.name), phone=clean(d.phone).replace(/[\s.()-]/g,'').replace(/^\+84/,'0');
 const student=school?clean(d.student):name;
 const notes=clean(d.notes);
 if(!ages.includes(age)||(!school&&d.course==='Robotics')||!/^0\d{9}$/.test(phone)
   ||name.length<2||name.length>90||!/^\p{L}/u.test(name)||student.length>90
   ||(student&&!/^\p{L}/u.test(student))||notes.length>500)return result(400);
 const body=new URLSearchParams({
  'entry.1294414109':name,'entry.1453969766':phone,'entry.508802610':student,
  'entry.2121849705':age,'entry.789645143':courses.get(d.course),'entry.1270059663':d.schedule,
  'entry.1460496683':'Khác','entry.2136266560':['Đăng ký học trên web',d.course,d.group,notes].filter(Boolean).join(' | '),
  'entry.229876137':'Tôi đồng ý'
 });
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),16000);
 try{
  const response=await fetch(endpoint,{method:'POST',body,signal:controller.signal,
   headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8','Accept-Language':'en-US'}});
  if(!response.ok)return result(502);
  const html=await response.text();
  const confirmed=/class="[^"]*\b(?:vHW8K|freebirdFormviewerViewResponseConfirmationMessage)\b|Your response has been recorded|Câu trả lời của bạn đã được ghi lại/i.test(html);
  return result(confirmed&&!/<form[^>]*action="[^"]*formResponse/i.test(html)?200:502);
 }catch{return result(502)}
 finally{clearTimeout(timer)}
}
export default {
 async fetch(request){
  let path=new URL(request.url).pathname;
  if(path==='/api/register')return register(request);
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
  if(path==='/')path='/index.html';
  if(!path.includes('.'))path+='.html';
  // Keep links from the earlier root-level layout working.
  const file=files[path] ?? files['/public'+path];
  if(!file)return new Response('Không tìm thấy trang',{status:404});
  const [type,encoded]=file;
  const data=request.method==='HEAD'?null:Uint8Array.from(atob(encoded),char=>char.charCodeAt(0));
  return new Response(data,{headers:{'Content-Type':type,'Cache-Control':path.startsWith('/public/assets/') || path.startsWith('/assets/')?'public, max-age=86400':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'}});
 }
};

