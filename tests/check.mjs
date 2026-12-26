// kiểm tra data/*.json và index.html, chạy: node tests/check.mjs
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const bad=[],ok=(c,m)=>{if(!c)bad.push(m)};
const done=()=>{if(bad.length){console.error(bad.join('\n'));console.error(`\n${bad.length} lỗi`);process.exit(1)}console.log('Dữ liệu ổn');process.exit(0)};
const D={};
for(const n of['tiem','hoa','com-tam','xoi','nau-an','meo']){try{D[n]=JSON.parse(read(`data/${n}.json`))}catch(e){bad.push(`data/${n}.json: ${e.message}`)}}
if(bad.length)done();

// kiểu: 's' chữ, 'n' số, 'b' đúng/sai, [kiểu] danh sách, {khóa:kiểu} bản ghi (khóa có ? là không bắt buộc), hàm tự kiểm
const check=(v,t,at)=>{
 if(typeof t==='function')return ok(t(v),`${at}: giá trị không hợp lệ ${JSON.stringify(v)}`);
 if(t==='s')return ok(typeof v==='string'&&v.trim()&&!/<[a-z\/!]/i.test(v),`${at}: cần chữ, không có HTML`);
 if(t==='n')return ok(Number.isFinite(v),`${at}: cần số`);
 if(t==='b')return ok(typeof v==='boolean',`${at}: cần true/false`);
 if(Array.isArray(t)){ok(Array.isArray(v),`${at}: cần danh sách`);return Array.isArray(v)&&v.forEach((x,i)=>check(x,t[0],`${at}[${i}]`))}
 if(!v||typeof v!=='object'||Array.isArray(v))return ok(false,`${at}: cần bản ghi`);
 const known=Object.keys(t).map(k=>k.replace('?',''));
 for(const k in v)ok(known.includes(k),`${at}: khóa lạ "${k}"`);
 for(const[k,s]of Object.entries(t)){const key=k.replace('?','');if(v[key]===undefined)ok(k.endsWith('?'),`${at}: thiếu "${key}"`);else check(v[key],s,`${at}.${key}`)}};
const map=t=>v=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(x=>{const n=bad.length;check(x,t,'map');return bad.length===n});
const tip={ten:'s',noiDung:'s',nguon:'s',tuKhoa:['s']};

check(D.tiem,{nhan:[{ma:'s',ten:'s',tuKhoa:['s']}],
 tiem:[{id:'s',ten:'s',von:'n',ngay:'n','phongDoan?':'b',diem:map('n'),tuKhoa:['s'],'vonDung?':{goc:'n',moiM2:'n'},'kemThem?':{ten:'s',gia:'n'},'cachLam?':'s','dienTich?':'s'}],
 dienTichThu:'s',m2ViDu:'n',duoi18:{m2:'n',ghiChu:'s'},
 dienTichHoa:{nho:'n',ghiChuNho:'s',rong:'n',ghiChuRong:'s',dep:['n'],ghiChuDep:'s'},
 dienTichLan:{nho:'n',ghiChuNho:'s',toiUu:'n',ghiChuDu:'s'},
 sieuThi:{toiThieu:'n',ghiChuM2:'s',ghiChuChi:'s',vonThat:'n',ghiChuVon:'s',canhBaoVon:'s'},
 giaThue:{re:'n',dat:'n',soVoi:'s'},luongKhach:{cau:'s',nhan:map({khach:'n',thue:'n'})},
 ghiChuNhan:'s',ghiChuXepHang:'s',nguonVon:{huongDan:'s',trongGame:'s',phongDoan:'s',muc:'s',cho:'s'}},'tiem');
check(D.hoa,{hoa:[{ten:'s',gia:'n',ngoai:'n',tuMat:'n',mua:v=>v===0||v==='tet'||(Array.isArray(v)&&v.length===2&&v.every(m=>Number.isInteger(m)&&m>=1&&m<=12))}],
 tong:[{ten:'s',hoa:['s']}],goiTong:map(['s']),hoaLot:['s'],la:['s'],
 dip:[{ten:'s','goiKhac?':['s'],'lanAt?':['s'],nen:['s'],tranh:['s'],'camNangNen?':['s'],'camNangTranh?':['s']}],
 choTet:'s',ghiChuMua:'s'},'hoa');
check(D['com-tam'],{goiMo:'s',giaPhan:map('n'),thucDon:[{ten:'s',gia:'n',gom:['s']}],nhom:[{ten:'s',meo:[tip]}],
 meo:[{ten:'s',noiDung:'s',nguon:'s',tuKhoa:['s']}],ghiChuLoi:'s',ghiChuHuongDan:'s',dauTraLoiLoi:'s'},'com-tam');
check(D.xoi,{goiMo:'s',ghiChu:'s',meo:[tip]},'xoi');
check(D['nau-an'],{loai:map('s'),cach:map('s'),rauThem:'s',tenRieng:['s'],
 mon:[{ten:'s',phan:'n',loai:'s',cach:'s',nguyenLieu:['s'],'themRau?':'b','donVi?':'s','hoiChat?':'b'}],
 tenKhac:map(['s']),meo:[{ten:'s',noiDung:'s'}],ghiChu:'s',ghiChuTu:'s'},'nau-an');
check(D.meo,{meo:[tip],meoChung:[tip],hoiRieng:{tuKhoa:'s',meo:['s']},nguonKhongGhi:['s'],ghiChuNguon:'s',ghiChuVon:'s'},'meo');
if(bad.length)done();

const{tiem:T,hoa:H,'com-tam':C,xoi:X,'nau-an':N,meo:M}=D;
const uniq=(a,m)=>a.forEach((x,i)=>ok(a.indexOf(x)===i,`${m}: trùng "${x}"`));
const inSet=(a,set,m)=>a.forEach(x=>ok(set.has(x),`${m}: không có "${x}"`));
const flowers=new Set(H.hoa.map(f=>f.ten)),labels=new Set(T.nhan.map(t=>t.ma)),occs=new Set(H.dip.map(o=>o.ten));
const tones=new Set(H.tong.map(t=>t.ten)),ings=new Set(N.mon.flatMap(d=>d.nguyenLieu));
uniq(T.nhan.map(t=>t.ma),'mã nhãn');uniq(T.tiem.map(s=>s.id),'id tiệm');uniq(T.tiem.map(s=>s.ten),'tên tiệm');
uniq(H.hoa.map(f=>f.ten),'hoa');uniq(H.dip.map(o=>o.ten),'dịp');uniq(H.tong.map(t=>t.ten),'tông');
uniq(N.mon.map(d=>d.ten),'món');uniq(C.thucDon.map(m=>m.ten),'thực đơn');uniq(M.meo.map(t=>t.ten),'mẹo');
H.dip.forEach(o=>{for(const k of['nen','tranh','camNangNen','camNangTranh']){inSet(o[k]??[],flowers,`dịp ${o.ten}.${k}`);uniq(o[k]??[],`dịp ${o.ten}.${k}`)}inSet(o.lanAt??[],occs,`dịp ${o.ten}.lanAt`)});
H.tong.forEach(t=>inSet(t.hoa,flowers,`tông ${t.ten}`));uniq(H.tong.flatMap(t=>t.hoa),'hoa ở hai tông');
inSet([...flowers],new Set(H.tong.flatMap(t=>t.hoa)),'hoa chưa có tông');
inSet(H.hoaLot,flowers,'hoaLot');inSet(H.la,flowers,'la');inSet(Object.values(H.goiTong).flat(),tones,'goiTong');
T.tiem.forEach(s=>inSet(Object.keys(s.diem),labels,`tiệm ${s.id}.diem`));inSet(Object.keys(T.luongKhach.nhan),labels,'luongKhach');
// trang cần đúng các id này cho luật riêng và tab đồ ăn
inSet(['hoa','lan','st','com','xoi'],new Set(T.tiem.map(s=>s.id)),'id tiệm');inSet(['okst','nost'],labels,'mã nhãn');
// id tiệm và mã nhãn nằm trong dữ liệu người dùng đã lưu: được thêm, không được đổi hay bỏ
for(const[have,ids,m]of[[T.tiem.map(s=>s.id),'hoa lan xoi com tra may nuoc banh gel st','id tiệm'],[T.nhan.map(t=>t.ma),'bv cho chua truong tro vp dc mt goc bo oto hem okst nost','mã nhãn']])
 ids.split(' ').forEach(i=>ok(have.includes(i),`${m} "${i}" bị mất: id/ma không được đổi, muốn đổi tên hiển thị thì sửa "ten"`));
T.tiem.filter(s=>s.id==='com'||s.id==='xoi').forEach(s=>ok(s.vonDung,`tiệm ${s.id}: thiếu vonDung`));
// các câu được thay {tên} bằng số: chỉ nhận tên có trong cùng nhóm
const nums=o=>Object.keys(o).filter(k=>typeof o[k]==='number');
for(const[text,names,m]of[[T.dienTichHoa.ghiChuNho,nums(T.dienTichHoa),'dienTichHoa.ghiChuNho'],[T.dienTichLan.ghiChuNho,nums(T.dienTichLan),'dienTichLan.ghiChuNho'],
 [T.sieuThi.ghiChuM2,nums(T.sieuThi),'sieuThi.ghiChuM2'],[T.duoi18.ghiChu,nums(T.duoi18),'duoi18.ghiChu'],[T.luongKhach.cau,['khach','thue'],'luongKhach.cau']])
 for(const[all,name]of text.matchAll(/\{([^{}]*)\}/g))ok(names.includes(name),`${m}: không có ${all}, chỉ dùng được ${names.map(n=>`{${n}}`).join(' ')}`);
ok('com'in C.giaPhan,'giaPhan: thiếu com');C.thucDon.forEach(m=>inSet(m.gom,new Set(Object.keys(C.giaPhan)),`món ${m.ten}`));
N.mon.forEach(d=>{inSet([d.loai],new Set(Object.keys(N.loai)),d.ten);inSet([d.cach],new Set(Object.keys(N.cach)),d.ten)});
inSet(Object.keys(N.tenKhac),ings,'tenKhac');inSet(M.hoiRieng.meo,new Set(M.meo.map(t=>t.ten)),'hoiRieng');
// TIPS gốc có 26 mẹo; bài thứ 27 trên tab Mẹo là dòng ghi nguồn (ghiChuNguon)
for(const[a,n,m]of[[T.tiem,10,'tiệm'],[H.hoa,48,'hoa'],[H.dip,26,'dịp'],[N.mon,52,'món'],[C.thucDon,9,'thực đơn'],[M.meo,26,'mẹo']])ok(a.length>=n,`chỉ có ${a.length} ${m}, cần ít nhất ${n}`);

// index.html không được còn nội dung. ALLOW: chuỗi buộc phải ở lại vì là chữ giao diện hoặc logic, kèm lý do
// "Lưu ý": vừa là tên một mẹo cơm tấm, vừa là nhãn giao diện "Lưu ý: …" trong kết quả xếp hạng
const ALLOW=new Set(['Lưu ý']);
const html=read('index.html');
const titles=[...M.meo,...M.meoChung,...X.meo,...C.meo,...C.nhom.flatMap(g=>g.meo),...N.meo].map(t=>t.ten);
for(const s of new Set([...N.mon.map(d=>d.ten),...titles,...occs,...flowers]))if(s.trim().includes(' ')&&!ALLOW.has(s))ok(!html.includes(s),`index.html còn nội dung: "${s}"`);
ok(/connect-src 'self' https:\/\/api\.github\.com;/.test(html),'CSP connect-src chưa đúng');
done();
