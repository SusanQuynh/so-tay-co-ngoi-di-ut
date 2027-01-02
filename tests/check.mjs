// kiểm tra data/*.json và index.html, chạy: node tests/check.mjs
import {readFileSync,readdirSync,existsSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const bad=[],ok=(c,m)=>{if(!c)bad.push(m)};
const done=()=>{if(bad.length){console.error(bad.join('\n'));console.error(`\n${bad.length} lỗi`);process.exit(1)}console.log('Dữ liệu ổn');process.exit(0)};
const D={};
for(const n of['tiem','hoa','com-tam','xoi','sieu-thi','nau-an','meo','lan','menu']){try{D[n]=JSON.parse(read(`data/${n}.json`))}catch(e){bad.push(`data/${n}.json: ${e.message}`)}}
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
 tiem:[{id:'s',ten:'s','von?':'n','ngay?':'n','phongDoan?':'b','toiThieu?':'n',diem:map('n'),tuKhoa:['s'],'vonDung?':{goc:'n',moiM2:'n','ngayGoc?':'n','m2MoiNgay?':'n'},'kemThem?':{ten:'s',gia:'n'},'dung?':{nho:'n',giaNho:'n',to:'n',giaTo:'n',ngayGoc:'n',m2MoiNgay:'n'},'cachLam?':'s','dienTich?':'s'}],
 dienTichThu:'s',duoiToiThieu:'s',duoi18:{m2:'n',ghiChu:'s'},
 dienTichHoa:{nho:'n',ghiChuNho:'s',rong:'n',ghiChuRong:'s',dep:['n'],ghiChuDep:'s'},
 dienTichLan:{nho:'n',ghiChuNho:'s',toiUu:'n',ghiChuDu:'s'},
 sieuThi:{toiThieu:'n',ghiChuM2:'s',ghiChuChi:'s',ghiChuVon:'s',canhBaoVon:'s'},
 giaThue:{re:'n',dat:'n',soVoi:'s'},luongKhach:{cau:'s',nhan:map({khach:'n',thue:'n'})},
 chuaRo:{von:'s',ngay:'s',the:'s',nhap:'s',tieuDe:'s',daRo:'s'},
 ghiChuNhan:'s',ghiChuXepHang:'s',nguonVon:{huongDan:'s',trongGame:'s',phongDoan:'s'}},'tiem');
check(D.hoa,{hoa:[{ten:'s',gia:'n',ngoai:'n',tuMat:'n',mua:v=>v===0||v==='tet'||(Array.isArray(v)&&v.length===2&&v.every(m=>Number.isInteger(m)&&m>=1&&m<=12))}],
 tong:[{ten:'s',hoa:['s']}],goiTong:map(['s']),hoaLot:['s'],la:['s'],
 dip:[{ten:'s','goiKhac?':['s'],'lanAt?':['s'],nen:['s'],tranh:['s'],'camNangNen?':['s'],'camNangTranh?':['s']}],
 choTet:'s',ghiChuMua:'s'},'hoa');
check(D['com-tam'],{goiMo:'s',giaPhan:map('n'),thucDon:[{ten:'s',gia:'n',gom:['s']}],nhom:[{ten:'s',meo:[tip]}],
 meo:[{ten:'s',noiDung:'s',nguon:'s',tuKhoa:['s']}],ghiChuLoi:'s',ghiChuHuongDan:'s',dauTraLoiLoi:'s'},'com-tam');
check(D.xoi,{goiMo:'s',ghiChu:'s',meo:[tip]},'xoi');
check(D['sieu-thi'],{goiMo:'s',ghiChuHuongDan:'s',ghiChuDung:'s',ghiChuKe:'s',dienTichXem:['n'],ke:[{ten:'s',o:'n',thue:'n'}],nhom:[{ten:'s',meo:[tip]}],meo:[tip]},'sieu-thi');
check(D.lan,{goiMo:'s',ghiChuHuongDan:'s',ghiChuDung:'s',ghiChuDiem:'s',ghiChuGia:'s',dienTichXem:['n'],
 sucChua:{cayMoiM2:'n',cayNho:'n',cayTo:'n',m2MoiChau:'n',chauNho:'n',chauTo:'n'},diem:[{ten:'s',diem:'n',cach:'s'}],gia:[{ten:'s',gia:'n'}],
 nhom:[{ten:'s',meo:[tip]}],chonLan:[tip],meo:[tip],
 tieuDe:{hangNgay:'s',diem:'s',gia:'s',dienTich:'s',huongDan:'s'},cot:{diem:['s'],gia:['s'],dung:['s']},
 locLan:{tieuDe:'s',huongDan:'s',chau:[{ma:'s',ten:'s',canh:'n',gia:'n',mua:'s',mauToiDa:'n','khay?':'n','dang?':'s','chauDep?':'b','cay?':'b','tenCay?':'s','can?':map('n')}],the:[{ma:'s',ten:'s',canh:'s',can:map(map('n')),'doan?':'b'}],theBoTrong:'s',
  loai:[{ma:'s',ten:'s','cayXanh?':'b','day?':'n','gia?':map('n')}],kieu:map('s'),kieuNgan:map('s'),theCay:[{ma:'s',ten:'s',canh:'s',can:map(map('n')),'doan?':'b'}],theBoTrongMa:'s',theCayBoTrongMa:'s',ghiChuDoan:'s',chauDepCay:['s'],bang:{tieuDe:'s',cot:['s']},
  o:{loai:'s',chau:'s',the:'s',mau:'s',mien:'s',soChau:'s',thang:'s',dem:'s',bong:'s'},xoa:'s',viSao:'s',toiDa:'s',canhMoiKhay:'n',gioiHan:{soChau:{tu:'n',den:'n'},dem:{tu:'n',den:'n'},bong:{tu:'n',den:'n'},mauToiDa:'n'},
  mau:[{ma:'s',ten:'s',heSo:'n'}],mauBoTrong:'s',mauTet:'s',mauTetThang:['n'],mien:[{ma:'s',ten:'s',dem:'n'}],
  no:{tu:'n',den:'n',bongMau:'n',lanhThang:['n'],lanhMien:'s',lanh:'n',nongThang:['n'],nong:'n'},chauDep:[{ten:'s',hop:['s']}],ghiChu:'s',
  nhan:{mua:'s',dang:'s',no:'s',noiMua:'s',chau:'s',chauDep:'s',gia:'s',cach:'s',chonCay:'s',chauDepCay:'s'},
  cau:{mua:'s',muaTrong:'s',khay:'s',khayTrong:'s',chuaChau:'s',chia:'s',chum:'s',nhieuChau:'s',giaTong:'s',no:'s',noNgay:'s',noSom:'s',vua:'s',vuaSat:'s',cho:'s',vomTre:'s',noiChung:'s',noiChungVom:'s',gia:'s',giaTrong:'s',muaCay:'s',tach:'s',muc:'s',doan:'s',moiChau:'s',chonCay:'s',vuaCay:'s',vuaSatCay:'s',choCay:'s',noiChungCay:'s'}},
 hoi:{tienTo:'s',chon:['s'],camCay:[{tu:['s'],nhom:'s'}]}},'lan');
check(D['nau-an'],{loai:map('s'),cach:map('s'),rauThem:'s',tenRieng:['s'],
 mon:[{ten:'s',phan:'n',loai:'s',cach:'s',nguyenLieu:['s'],'themRau?':'b','donVi?':'s','hoiChat?':'b'}],
 tenKhac:map(['s']),meo:[{ten:'s',noiDung:'s'}],ghiChu:'s',ghiChuTu:'s'},'nau-an');
check(D.meo,{meo:[tip],meoChung:[tip],hoiRieng:{tuKhoa:'s',meo:['s']},nguonKhongGhi:['s'],ghiChuNguon:'s',ghiChuVon:'s'},'meo');
// menu và các tab chỉ có dữ liệu
check(D.menu,{nhom:[{ma:'s',ten:'s',tab:['s']}],ten:map('s'),the:{von:'s',ngay:'s',dienTich:'s',nen:'s',tranh:'s',phongDoan:'s',trieu:'s',ngayDung:'s'}},'menu');
if(bad.length)done();
const M0=D.menu,ids=M0.nhom.flatMap(g=>g.tab),page=read('index.html'),TAB={};
const coSan=i=>page.includes(`<section id="v-${i}"`);
ids.forEach((i,x)=>{ok(/^[a-z0-9-]+$/.test(i),`menu: id tab "${i}" chỉ được có a-z, 0-9, -`);ok(ids.indexOf(i)===x,`menu: tab "${i}" nằm ở hơn một chỗ`)});
M0.nhom.forEach((g,x)=>{ok(g.tab.length,`menu: nhóm "${g.ma}" trống`);ok(M0.nhom.findIndex(h=>h.ma===g.ma)===x,`menu: trùng mã nhóm "${g.ma}"`)});
for(const i in M0.ten)ok(ids.includes(i)&&coSan(i),`menu.ten: "${i}" không phải tab có sẵn trong nhóm nào`);
for(const k of['trieu','ngayDung'])ok(M0.the[k].includes('{so}'),`menu.the.${k}: thiếu {so}`);
for(const i of ids){const f=`data/tab/${i}.json`;
 if(coSan(i)){ok(M0.ten[i],`menu.ten: thiếu tên cho "${i}"`);ok(!existsSync(new URL(f,root)),`${f}: tab "${i}" đã có sẵn trong index.html, file này không được dùng`);continue}
 try{TAB[i]=JSON.parse(read(f))}catch(e){bad.push(`${f}: ${e.message}`)}}
for(const f of readdirSync(new URL('data/tab/',root)))ok(f.endsWith('.json')&&ids.includes(f.slice(0,-5))&&!coSan(f.slice(0,-5)),`data/tab/${f}: file mồ côi, không tab nào trong menu.json dùng`);
for(const[i,t]of Object.entries(TAB))check(t,{ten:'s','ghiChu?':'s','conThieu?':'s','tiem?':'s','tuKhoa?':['s'],'meo?':[tip],'meoChiHoi?':'b','khoThue?':{tieuDe:'s',huongDan:'s',goiY:'s',ghi:'s',choMoiM2:'n',tuanMoiThang:'n',nguongDay:'n',nguongHet:'n',ganBang:'n',tuanDuTru:'n',giaMoc:['n'],toiDaLuu:'n',khung:{co:'s',xem:'s'},o:{co:'s',dung:'s',thue:'s'},oXem:{n:'s',m2:'s',rent:'s',cho:'s',hd:'s'},
  gioiHan:{co:{tren:'n'},dung:{tren:'n'},thue:{tren:'n'},m2:{tren:'n'},rent:{tren:'n'},cho:{tren:'n'},hd:{tren:'n'}},ketLuan:{nen:'s',can:'s',khong:'s'},mucGia:{re:'s',thuong:'s',dat:'s'},
  cau:Object.fromEntries('cho uoc tuan gia ky trieu nghin dat re bang chuyen khongChua chuaCo thieuTien conTrong day chuaHet giaOn datHon onMoc datMoc vanDay reTuan duDung themKho thieuKho chuaKho moc theoKho theoTien theoCa'.split(' ').map(k=>[k,'s'])),
  loi:{dung:'s',so:'s',thieu:'s'},luu:Object.fromEntries('tieuDe huongDan trong nut moi xoa thieu daLuu capNhat trenMay ban xungDot chuaRo dem m2 tuan chuaTien'.split(' ').map(k=>[k,'s'])),
  hoi:{them:['s'],khong:['s'],ruoi:['s'],m2:['s'],cho:['s'],thang:['s'],gia:['s'],nghin:['s'],trieu:['s']}},'gopVon?':{tieuDe:'s',huongDan:'s',goiY:'s',sai:'s',ghi:'s',hoiGiu:'s',hoiTien:'s',saiThem:'s',nguong:'n',saiSo:'n',o:{tien:'s',pt:'s',giu:'s',dinhGia:'s',lai:'s'},gioiHan:{tien:{tren:'n','duoi?':'n','den?':'n'},pt:{tren:'n','duoi?':'n','den?':'n'},giu:{tren:'n','duoi?':'n','den?':'n'},dinhGia:{tren:'n','duoi?':'n','den?':'n'},lai:{tren:'n','duoi?':'n','den?':'n'}},
  nhan:{ketLuan:'s',giaTri:'s',phan:'s',gia:'s',cai:'s'},ketLuan:{nhan:'s',traGia:'s',tuChoi:'s',thieu:'s'},
  cau:{ketLuan:'s',on:'s',tot:'s',re:'s',sat:'s',mat:'s',xem:'s',giaTri:'s',conMot:'s',conHai:'s',anToan:'s',ganMat:'s',daMat:'s',toiDa:'s',hetCho:'s',sauSat:'s',trongGame:'s',giaOn:'s',giaTot:'s',giaRe:'s',giaChua:'s',cai:'s',thuVe:'s',trongGiu:'s',daIt:'s',caiHai:'s',caiDeu:'s',giaReGon:'s'},
  hoi:{khong:['s'],loiMoi:['s'],nguoiKhac:['s'],ruoi:['s'],trieu:['s'],ty:['s'],tyRaTrieu:'n',phanTram:['s'],giu:['s'],dinhGia:['s'],congTy:['s'],lai:['s'],cuaMinh:['s'],dem:['s'],demDon:['s']}},nhom:[{ten:'s',meo:[tip]}]},`tab/${i}`);
if(bad.length)done();
const tabTips=Object.values(TAB).flatMap(t=>[...(t.meo??[]),...t.nhom.flatMap(g=>g.meo)]),allTips=[...D.meo.meo,...tabTips];
for(const[i,t]of Object.entries(TAB)){if(t.tiem!==undefined)ok(D.tiem.tiem.some(s=>s.id===t.tiem),`tab/${i}.tiem: không có tiệm "${t.tiem}"`);
 ok(t.nhom.length||t.conThieu,`tab/${i}: chưa có nhóm mẹo nào thì cần conThieu`);ok(t.nhom.every(g=>g.meo.length),`tab/${i}: có nhóm mẹo trống`)}

const{tiem:T,hoa:H,'com-tam':C,xoi:X,'sieu-thi':U,'nau-an':N,meo:M,lan:L}=D;
const uniq=(a,m)=>a.forEach((x,i)=>ok(a.indexOf(x)===i,`${m}: trùng "${x}"`));
const inSet=(a,set,m)=>a.forEach(x=>ok(set.has(x),`${m}: không có "${x}"`));
const flowers=new Set(H.hoa.map(f=>f.ten)),labels=new Set(T.nhan.map(t=>t.ma)),occs=new Set(H.dip.map(o=>o.ten));
const tones=new Set(H.tong.map(t=>t.ten)),ings=new Set(N.mon.flatMap(d=>d.nguyenLieu));
uniq(T.nhan.map(t=>t.ma),'mã nhãn');uniq(T.tiem.map(s=>s.id),'id tiệm');uniq(T.tiem.map(s=>s.ten),'tên tiệm');
uniq(H.hoa.map(f=>f.ten),'hoa');uniq(H.dip.map(o=>o.ten),'dịp');uniq(H.tong.map(t=>t.ten),'tông');
uniq(N.mon.map(d=>d.ten),'món');uniq(C.thucDon.map(m=>m.ten),'thực đơn');uniq(allTips.map(t=>t.ten),'mẹo');
H.dip.forEach(o=>{for(const k of['nen','tranh','camNangNen','camNangTranh']){inSet(o[k]??[],flowers,`dịp ${o.ten}.${k}`);uniq(o[k]??[],`dịp ${o.ten}.${k}`)}inSet(o.lanAt??[],occs,`dịp ${o.ten}.lanAt`)});
H.tong.forEach(t=>inSet(t.hoa,flowers,`tông ${t.ten}`));uniq(H.tong.flatMap(t=>t.hoa),'hoa ở hai tông');
inSet([...flowers],new Set(H.tong.flatMap(t=>t.hoa)),'hoa chưa có tông');
inSet(H.hoaLot,flowers,'hoaLot');inSet(H.la,flowers,'la');inSet(Object.values(H.goiTong).flat(),tones,'goiTong');
T.tiem.forEach(s=>inSet(Object.keys(s.diem),labels,`tiệm ${s.id}.diem`));inSet(Object.keys(T.luongKhach.nhan),labels,'luongKhach');
// trang cần đúng các id này cho luật riêng và tab đồ ăn
inSet(['hoa','lan','st','com','xoi'],new Set(T.tiem.map(s=>s.id)),'id tiệm');inSet(['okst','nost'],labels,'mã nhãn');
// id tiệm và mã nhãn nằm trong dữ liệu người dùng đã lưu: được thêm, không được đổi hay bỏ
for(const[have,ids,m]of[[T.tiem.map(s=>s.id),'hoa lan xoi com tra trai may nuoc banh gel st','id tiệm'],[T.nhan.map(t=>t.ma),'bv cho chua truong tro vp dc mt goc bo oto hem okst nost','mã nhãn']])
 ids.split(' ').forEach(i=>ok(have.includes(i),`${m} "${i}" bị mất: id/ma không được đổi, muốn đổi tên hiển thị thì sửa "ten"`));
T.tiem.filter(s=>s.id==='com'||s.id==='xoi').forEach(s=>ok(s.vonDung,`tiệm ${s.id}: thiếu vonDung`));
// tiệm chưa rõ vốn mở: bỏ cả von và ngay, chỉ tiệm phỏng đoán mới được bỏ. Câu thay thế nằm ở chuaRo
T.tiem.forEach(s=>{ok((s.von===undefined)===(s.ngay===undefined),`tiệm ${s.id}: von và ngay phải bỏ cùng nhau`);ok(s.von!==undefined||s.phongDoan||s.toiThieu,`tiệm ${s.id}: chỉ tiệm phongDoan hoặc có toiThieu mới được bỏ von, ngay`)});
for(const n of['{tiem}','{tien}'])ok(T.chuaRo.daRo.includes(n),`chuaRo.daRo: thiếu ${n}`);
for(const[all,name]of T.chuaRo.daRo.matchAll(/\{([^{}]*)\}/g))ok(['tiem','tien'].includes(name),`chuaRo.daRo: không có ${all}`);
{const h=read('index.html');for(const[k,x]of Object.entries(T.chuaRo))if(k!=='the')ok(!h.includes(x.split('{')[0].trim()),`index.html còn chữ của chuaRo.${k}`)}
// siêu thị: tiền dựng tính theo diện tích, vốn và số ngày ghi sẵn là mức nhỏ nhất
const st=T.tiem.find(s=>s.id==='st'),g=st.dung;
ok(g,'tiệm st: thiếu dung');ok(st.kemThem,'tiệm st: thiếu kemThem');
if(g){ok(g.nho>0&&g.to>g.nho&&g.giaNho>0&&g.giaTo>=g.giaNho&&g.m2MoiNgay>0,'tiệm st.dung: số không hợp lệ');ok(g.nho===T.sieuThi.toiThieu,'tiệm st.dung.nho phải bằng sieuThi.toiThieu');
 ok(st.von===Math.round(g.nho*g.giaNho*10)/10,'tiệm st.von phải là tiền dựng ở diện tích nhỏ nhất');ok(st.ngay===g.ngayGoc+Math.ceil(g.nho/g.m2MoiNgay),'tiệm st.ngay phải là số ngày ở diện tích nhỏ nhất')}
uniq([...U.nhom.flatMap(n=>n.meo),...U.meo].map(t=>t.ten),'siêu thị: tên mẹo');uniq(U.nhom.map(n=>n.ten),'siêu thị: tên nhóm');uniq(U.ke.map(k=>k.ten),'loại kệ');
ok(U.nhom.length===8,`siêu thị: ${U.nhom.length} nhóm, cần 8`);ok(U.ke.length===4,`siêu thị: ${U.ke.length} loại kệ, cần 4`);
U.ke.forEach(k=>ok(k.o>0&&k.thue>0,`kệ ${k.ten}: o và thue phải lớn hơn 0`));
ok(U.dienTichXem.length&&U.dienTichXem.every((a,i)=>a>0&&(!i||a>U.dienTichXem[i-1])),'dienTichXem: cần số tăng dần');ok(!g||U.dienTichXem[0]>=g.nho,'dienTichXem: có diện tích nhỏ hơn mức mở được');
ok(U.meo.length&&U.nhom.every(n=>n.meo.length),'siêu thị: có nhóm mẹo trống');
// tiệm lan: tiền dựng và số ngày theo diện tích, vốn và số ngày ghi sẵn là mức ở 18 m²
const lan=T.tiem.find(s=>s.id==='lan'),v=lan.vonDung;
ok(v&&v.goc===5&&v.moiM2===0.18&&v.ngayGoc===3&&v.m2MoiNgay===25,'tiệm lan: vonDung phải là goc 5, moiM2 0.18, ngayGoc 3, m2MoiNgay 25');
T.tiem.forEach(s=>s.vonDung&&ok((s.vonDung.ngayGoc===undefined)===(s.vonDung.m2MoiNgay===undefined),`tiệm ${s.id}.vonDung: ngayGoc và m2MoiNgay phải đi cùng nhau`));
if(v){ok(lan.von===Math.round((v.goc+v.moiM2*18)*10)/10,'tiệm lan.von phải là tiền dựng ở 18 m²');ok(lan.ngay===v.ngayGoc+Math.ceil(18/v.m2MoiNgay),'tiệm lan.ngay phải là số ngày ở 18 m²')}
const lanTips=[...L.chonLan,...L.meo,...L.nhom.flatMap(n=>n.meo)];
uniq(lanTips.map(t=>t.ten),'tiệm lan: tên mẹo');uniq(L.nhom.map(n=>n.ten),'tiệm lan: tên nhóm');uniq(L.diem.map(d=>d.ten),'tiệm lan: mục chấm');uniq(L.gia.map(g=>g.ten),'tiệm lan: loại chậu');
ok(L.nhom.length===16,`tiệm lan: ${L.nhom.length} nhóm, cần 16`);ok(L.nhom.every(n=>n.meo.length),'tiệm lan: có nhóm mẹo trống');ok(L.chonLan.length&&L.meo.length,'tiệm lan: chonLan hoặc meo trống');
ok(L.diem.reduce((a,d)=>a+d.diem,0)===100&&L.diem.every(d=>d.diem>0),'tiệm lan.diem: tổng phải là 100');
ok(L.gia.length&&L.gia.every(g=>g.gia>0),'tiệm lan.gia: cần giá lớn hơn 0');
ok(L.dienTichXem.length&&L.dienTichXem.every((a,i)=>a>0&&(!i||a>L.dienTichXem[i-1])),'tiệm lan.dienTichXem: cần số tăng dần');
{const c=L.sucChua;ok(c.cayMoiM2>0&&c.m2MoiChau>0&&c.cayNho>0&&c.cayTo>=c.cayNho&&c.chauNho>0&&c.chauTo>=c.chauNho,'tiệm lan.sucChua: số không hợp lệ')}
// số trong game: 35 m² chứa 77 cây, trưng 14 chậu
{const c=D.lan.sucChua;ok(Math.floor(+(35*c.cayMoiM2).toFixed(6))===77&&Math.floor(35/c.m2MoiChau)===14&&c.cayNho===22&&c.cayTo===220&&c.chauNho===5&&c.chauTo===36,'lan.sucChua: sai so với hướng dẫn trong game')}
// các câu được thay {tên} bằng số: chỉ nhận tên có trong cùng nhóm
const nums=o=>Object.keys(o).filter(k=>typeof o[k]==='number');
for(const[text,names,m]of[[T.dienTichHoa.ghiChuNho,nums(T.dienTichHoa),'dienTichHoa.ghiChuNho'],[T.dienTichLan.ghiChuNho,nums(T.dienTichLan),'dienTichLan.ghiChuNho'],
 [T.sieuThi.ghiChuM2,nums(T.sieuThi),'sieuThi.ghiChuM2'],[T.duoi18.ghiChu,nums(T.duoi18),'duoi18.ghiChu'],[T.duoiToiThieu,['toiThieu'],'duoiToiThieu'],[T.luongKhach.cau,['khach','thue'],'luongKhach.cau']])
 for(const[all,name]of text.matchAll(/\{([^{}]*)\}/g))ok(names.includes(name),`${m}: không có ${all}, chỉ dùng được ${names.map(n=>`{${n}}`).join(' ')}`);
ok('com'in C.giaPhan,'giaPhan: thiếu com');C.thucDon.forEach(m=>inSet(m.gom,new Set(Object.keys(C.giaPhan)),`món ${m.ten}`));
N.mon.forEach(d=>{inSet([d.loai],new Set(Object.keys(N.loai)),d.ten);inSet([d.cach],new Set(Object.keys(N.cach)),d.ten)});
inSet(Object.keys(N.tenKhac),ings,'tenKhac');inSet(M.hoiRieng.meo,new Set(allTips.map(t=>t.ten)),'hoiRieng');
// TIPS có ít nhất 28 mẹo (meo.json và các tab), mẹo siêu thị và tiệm lan nằm ở file riêng; bài cuối trên tab Mẹo là dòng ghi nguồn (ghiChuNguon)
for(const[a,n,m]of[[T.tiem,10,'tiệm'],[H.hoa,48,'hoa'],[H.dip,26,'dịp'],[N.mon,52,'món'],[C.thucDon,9,'thực đơn'],[allTips,28,'mẹo']])ok(a.length>=n,`chỉ có ${a.length} ${m}, cần ít nhất ${n}`);

// index.html không được còn nội dung. ALLOW: chuỗi buộc phải ở lại vì là chữ giao diện hoặc logic, kèm lý do
// "Lưu ý": vừa là tên một mẹo cơm tấm, vừa là nhãn giao diện "Lưu ý: …" trong kết quả xếp hạng
// "Tiền dựng": vừa là tên một mẹo siêu thị, vừa là tiêu đề bảng và tên cột trên tab Siêu thị
// "Diện tích": vừa là tên một mẹo tiệm lan, vừa là nhãn ô nhập và tên cột trên các bảng
// "Tra hoa": chỉ còn trong chú thích code về tab Tra hoa (section có sẵn trong trang)
// "Siêu thị": tiêu đề, chú thích của tab Siêu thị có sẵn và tiền tố câu trả lời mẹo siêu thị, trùng tên tab
// "Vốn mở": nằm trong tiêu đề "Vốn mở tiệm (triệu)" của tab Mẹo chung, trùng nhãn thẻ tiệm
// "Nên chọn": câu trả lời "Nên chọn: …" khi hỏi tên tiệm, trùng nhãn thẻ tiệm
const ALLOW=new Set(['Lưu ý','Tiền dựng','Diện tích','Tra hoa','Siêu thị','Vốn mở','Nên chọn']);
const html=read('index.html');
const titles=[...allTips,...M.meoChung,...X.meo,...C.meo,...C.nhom.flatMap(g=>g.meo),...U.meo,...U.nhom.flatMap(g=>g.meo),...N.meo,...lanTips].map(t=>t.ten);
const nhan=[...M0.nhom.map(g=>g.ten),...Object.values(M0.ten),...Object.values(TAB).map(t=>t.ten),...Object.values(M0.the)];
for(const s of new Set([...N.mon.map(d=>d.ten),...titles,...occs,...flowers,...nhan]))if(s.trim().includes(' ')&&!ALLOW.has(s))ok(!html.includes(s),`index.html còn nội dung: "${s}"`);
ok(/connect-src 'self' https:\/\/api\.github\.com;/.test(html),'CSP connect-src chưa đúng');
// bộ lọc cách chọn lan (locLan trong data/lan.json)
const F=L.locLan;
for(const k of['loai','chau','the','theCay','mau','mien']){ok(F[k].length,`locLan.${k}: trống`);uniq(F[k].map(x=>x.ma),`locLan.${k}: mã`);uniq(F[k].map(x=>x.ten),`locLan.${k}: tên`)}
F.chauDep.forEach(c=>inSet(c.hop,new Set(F.mau.map(m=>m.ma)),`locLan.chauDep ${c.ten}`));uniq(F.chauDep.map(c=>c.ten),'locLan.chauDep');
for(const c of F.chau)ok(c.dang||!(c.ma==='mini'||c.khay),`locLan.chau ${c.ten}: thiếu dang`);
ok(!html.includes(F.toiDa.split('{so}')[0].trim()),'index.html còn chữ của tab Tiệm lan: toiDa');
ok(!/trong kho/i.test(F.ghiChu),'locLan.ghiChu: còn câu về số trong kho');ok(!/loc-co/.test(html),'index.html còn ô số đã có trong kho');
ok(F.no.tu>0&&F.no.tu<F.no.den&&F.no.den<=1,'locLan.no: cần 0 < tu < den <= 1');ok(F.no.lanh>0&&F.no.nong>0,'locLan.no: lanh, nong phải lớn hơn 0');
// giới hạn ô nhập: số nguyên, tu <= den; số bông mặc định phải nằm trong khoảng được nhập
const G=F.gioiHan;
for(const k of['soChau','dem','bong'])ok(Number.isInteger(G[k].tu)&&Number.isInteger(G[k].den)&&G[k].tu>=0&&G[k].tu<=G[k].den,`locLan.gioiHan.${k}: cần số nguyên 0 <= tu <= den`);
ok(G.soChau.tu===1,'locLan.gioiHan.soChau: tu phải là 1 (để trống là 1 chậu)');
ok(Number.isInteger(F.canhMoiKhay)&&F.canhMoiKhay>=1,'locLan.canhMoiKhay: cần số nguyên từ 1');
ok(Number.isInteger(G.mauToiDa)&&G.mauToiDa>=1,'locLan.gioiHan.mauToiDa: cần số nguyên từ 1');
ok(Number.isInteger(F.no.bongMau)&&F.no.bongMau>=G.bong.tu&&F.no.bongMau<=G.bong.den,`locLan.no.bongMau: cần số ${G.bong.tu}–${G.bong.den}`);
ok(F.toiDa.includes('{so}'),'locLan.toiDa: thiếu {so}');
for(const[all,name]of F.toiDa.matchAll(/\{([^{}]*)\}/g))ok(name==='so',`locLan.toiDa: không có ${all}`);
for(const[k,n]of Object.entries({diem:3,gia:2,dung:5}))ok(L.cot[k].length===n,`lan.cot.${k}: cần ${n} cột`);
ok(L.hoi.chon.length,'lan.hoi.chon: trống');
for(const k of['mauTetThang','lanhThang','nongThang'])ok((F[k]??F.no[k]).every(m=>Number.isInteger(m)&&m>=1&&m<=12),`locLan.${k}: tháng phải từ 1 tới 12`);
ok(F.mien.every(m=>m.dem>0),'locLan.mien: dem phải lớn hơn 0');inSet([F.no.lanhMien],new Set(F.mien.map(m=>m.ma)),'locLan.no.lanhMien');
F.mau.forEach(m=>ok(m.heSo>0,`locLan.mau ${m.ten}: heSo`));
for(const c of F.chau){const ten=c.ma==='mini'?'Lan mini':c.khay?`Lan vòm ${c.canh} cành`:`Lan ${c.canh} cành`,g=L.gia.find(g=>g.ten===ten);
 ok(g&&g.gia===c.gia,`locLan.chau ${c.ten}: giá không khớp bảng gia "${ten}"`);ok(c.canh>0&&c.mauToiDa>=1&&(!c.khay||c.khay*F.canhMoiKhay===c.canh),`locLan.chau ${c.ten}: canh, khay, mauToiDa không hợp lệ`)}
for(const[k,names]of Object.entries({mua:['so','mau','kieu'],muaTrong:['so','mau','kieu'],khay:['khay','canhKhay','mau'],khayTrong:['khay','canhKhay','mau'],chuaChau:['mau'],chia:[],chum:[],nhieuChau:['so','chau'],giaTong:['gia','tong'],no:['no','tong'],noNgay:['no','tong'],noSom:['dem'],vua:[],vuaSat:[],cho:[],vomTre:['mien','dem'],noiChung:[],noiChungVom:['canhKhay'],gia:['gia'],giaTrong:['gia'],muaCay:['so','cay','kieu'],tach:['ds'],muc:['so','kieu'],doan:['ds'],moiChau:['ds'],chonCay:['day'],vuaCay:[],vuaSatCay:[],choCay:[],noiChungCay:[]}))
 for(const[all,name]of F.cau[k].matchAll(/\{([^{}]*)\}/g))ok(names.includes(name),`locLan.cau.${k}: không có ${all}`);
// chia cành, cây theo kiểu: tổng mỗi can bằng số cành của chậu, kiểu phải có trong kieu, mã và tên chậu khớp
const potOf=m=>F.chau.find(c=>c.ma===m),cayPots=F.chau.filter(c=>c.cay);
ok(cayPots.every(c=>c.tenCay),'locLan.chau: chậu nhận cây xanh cần tenCay');
ok(cayPots.map(c=>c.ma).join()==='c3,c5','locLan.chau: chỉ chậu c3, c5 nhận cây xanh');
const chkCan=(can,pot,at)=>{ok(pot,`${at}: không có chậu`);if(!pot)return;const k=Object.keys(can??{});inSet(k,new Set(Object.keys(F.kieu)),`${at}: kiểu`);inSet(k,new Set(Object.keys(F.kieuNgan)),`${at}: kiểu ngắn`);
 ok(k.length>=1&&k.length<=2&&k.every(x=>Number.isInteger(can[x])&&can[x]>0),`${at}: cần 1 hoặc 2 kiểu, số nguyên dương`);ok(k.reduce((a,x)=>a+can[x],0)===pot.canh,`${at}: tổng phải là ${pot.canh}`)};
for(const th of[...F.the,...F.theCay]){ok(Object.keys(th.can).sort().join()===cayPots.map(c=>c.ma).sort().join(),`thế ${th.ten}: can cần đủ các chậu ${cayPots.map(c=>c.ma)}`);for(const[m,can]of Object.entries(th.can))chkCan(can,potOf(m),`thế ${th.ten}.${m}`)}
for(const c of F.chau)if(c.can)chkCan(c.can,c,`chậu ${c.ten}`);
ok(F.chau.filter(c=>c.ma==='mini').every(c=>c.can?.dungDai===1),'chậu mini: cần 1 cành đứng dài');
inSet([F.theBoTrongMa],new Set(F.the.map(x=>x.ma)),'theBoTrongMa');inSet([F.theCayBoTrongMa],new Set(F.theCay.map(x=>x.ma)),'theCayBoTrongMa');
ok(!F.loai[0].cayXanh,'locLan.loai: mục đầu phải là Lan (mặc định)');
for(const l of F.loai)if(l.cayXanh){ok(l.day>0,`loại ${l.ten}: thiếu day`);for(const[m,v]of Object.entries(l.gia??{})){const n=potOf(m)?.canh,g=L.gia.find(g=>g.ten===`${l.ten} ${n} cây`);ok(g&&g.gia===v,`loại ${l.ten}.${m}: giá không khớp bảng gia`)}}
inSet(F.chauDepCay,new Set(F.chauDep.map(c=>c.ten)),'chauDepCay');uniq(F.chauDepCay,'chauDepCay');
ok(F.bang.cot.length===1+cayPots.length,'locLan.bang.cot: cần cột Thế và mỗi chậu một cột');
for(const x of L.hoi.camCay){inSet([x.nhom],new Set(L.nhom.map(n=>n.ten)),'hoi.camCay.nhom');ok(x.tu.length,'hoi.camCay.tu trống')}
// chậu vòm: số cành theo chùm phải cộng đủ số cành của chậu, ví dụ 4 chùm 3 cành + 4 chùm 2 cành = 20
for(const c of F.chau.filter(c=>c.khay)){const x=[...c.dang.matchAll(/(\d+) chùm (\d+) cành/g)];ok(x.reduce((a,m)=>a+m[1]*m[2],0)===c.canh&&+c.dang.match(/^\d+/)?.[0]===x.reduce((a,m)=>a+ +m[1],0),`locLan.chau ${c.ten}: số chùm không khớp`)}
ok(!/['"](kimtien|luoiho|phattai|thacben|c3|c5)['"]/.test(html),'index.html ghi cứng mã loại, thế hoặc chậu');
for(const s of new Set([...Object.values(F.kieu),...Object.values(F.kieuNgan),...F.loai.map(x=>x.ten),...F.theCay.flatMap(x=>[x.ten,x.canh]),F.ghiChuDoan,F.bang.tieuDe,...F.bang.cot,...Object.values(F.nhan),...Object.values(F.cau),...F.chauDepCay,...L.hoi.camCay.flatMap(x=>x.tu)]))
 ok(!new RegExp(`[>'"\`]\\s*${s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\s*[<'"\`$]`).test(html),`index.html ghi cứng chữ: "${s}"`);
// chữ riêng của tab Tiệm lan không được ghi cứng trong index.html. SHARED: tab khác cũng dùng
const SHARED=new Set(['Nên làm mỗi ngày','Hướng dẫn chi tiết','Tháng','Diện tích m²','Tiền dựng triệu','Số ngày']);
for(const s of new Set([...Object.values(F.o),F.xoa,F.viSao,F.toiDa.replace('{so}','').replace(/\)$/,'').trim(),F.tieuDe,F.huongDan,...Object.values(L.tieuDe),...Object.values(L.cot).flat(),L.hoi.tienTo,...L.hoi.chon,...F.chau.flatMap(c=>c.dang??[])]))
 if(!SHARED.has(s))ok(!new RegExp(`[>'"\`]\\s*${s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\s*[<'"\`$]`).test(html),`index.html còn chữ của tab Tiệm lan: "${s}"`);
ok(!/[!=]==?\s*['"]mini['"]|['"]mini['"]\s*[!=]==?/.test(html),'index.html còn luật riêng theo mã chậu mini');
// hàm tính của bộ lọc nằm giữa hai dòng đánh dấu trong index.html
const code=html.match(/\/\/ <locTinh>\n([\s\S]*?)\/\/ <\/locTinh>/);
ok(code,'index.html: thiếu hàm locTinh');
if(code&&!bad.length){const locTinh=new Function(code[1]+'return locTinh')(),goc={chau:'',the:'',mau:[],mien:'',thang:0,dem:null,bong:null,soChau:null};
 const t=(c,w)=>{const r=locTinh(F,{...goc,...c});for(const k in w)ok(r[k]===w[k],`locTinh ${JSON.stringify(c)}: ${k} là ${r[k]}, cần ${w[k]}`);ok(r.dong.every(d=>d.every(x=>x&&!/NaN|undefined|null|[{}]/.test(x))),`locTinh ${JSON.stringify(c)}: dòng hỏng`)};
 t({},{lo:7,hi:9,cho:0});t({dem:0},{lo:7,hi:9});t({dem:4},{lo:3,hi:5});t({mien:'bac',thang:1,dem:5},{lo:4,hi:6});t({thang:6,dem:4},{lo:2,hi:4});
 t({dem:12},{cho:3});t({bong:1},{lo:1,hi:1});
 // chậu mini không có kiểu Quảng Châu; mỗi khay lan chỉ một tông nên chậu vòm nhiều tông cần thêm khay
 const dg=(c,k)=>locTinh(F,{...goc,...c}).dong.find(d=>d[0]===k)?.[1];
 ok(dg({chau:'mini',mau:['trang']},F.nhan.chauDep)===undefined,'locTinh: chậu mini không có kiểu Quảng Châu');
 ok(dg({chau:'c3',mau:['trang']},F.nhan.chauDep),'locTinh: 3 cành trắng phải có chậu hợp tông');
 for(const[c,m,k]of[['v20',[],2],['v20',['trang','tim','hong','vang'],4],['v30',['trang'],3],['v30',['trang','tim','hong','vang'],4]])ok(dg({chau:c,mau:m},F.nhan.mua).startsWith(k+' khay'),`locTinh ${c} ${m.length} tông: cần ${k} khay`);
 // số cây cần đặt, chia theo kiểu cành: 1 cành là 1 cây, chậu vòm tính theo khay một tông
 const N=F.nhan,la=(c,k,w)=>ok(dg(c,k)===w,`locTinh ${JSON.stringify(c)}: "${k}" là "${dg(c,k)}", cần "${w}"`);
 la({chau:'c5',mau:['vang'],soChau:3},N.mua,'15 cây vàng: 3 cành đứng dài, 12 cành đứng ngắn (mỗi chậu 1 đứng dài, 4 đứng ngắn)');
 la({chau:'c5'},N.mua,'5 cây: 1 cành đứng dài, 4 cành đứng ngắn. Trắng hoặc tím, rẻ nhất');
 la({chau:'v20',mau:['trang'],soChau:2},N.mua,'4 khay 10 cành trắng');
 la({chau:'c5',mau:['vang','trang'],soChau:2},N.mua,'10 cây vàng và trắng: 2 cành đứng dài, 8 cành đứng ngắn (mỗi chậu 1 đứng dài, 4 đứng ngắn). Chia màu theo đơn');
 for(const[c,m,n,k]of[['v20',4,1,4],['v20',4,3,6],['v30',2,1,3],['v20',0,100,200]])ok(dg({chau:c,mau:['trang','tim','hong','vang'].slice(0,m),soChau:n},N.mua).startsWith(k+' khay'),`locTinh ${c} ×${n}, ${m} tông: cần ${k} khay`);
 la({},N.mua,'Trắng hoặc tím, rẻ nhất. Chọn cỡ chậu để tính số cây');
 la({mau:['vang'],soChau:3},N.mua,'Vàng. Chọn cỡ chậu để tính số cây');
 // chậu và giá
 la({chau:'c5',soChau:3},N.chau,'3 × chậu sứ 200 nghìn');la({chau:'c5'},N.chau,'chậu sứ 200 nghìn');
 la({chau:'c5',mau:['vang'],soChau:3},N.gia,'2625 nghìn mỗi chậu, cả đơn 7875 nghìn');
 la({chau:'c5',mau:['vang']},N.gia,'2625 nghìn mỗi chậu');
 la({chau:'c5',soChau:3},N.gia,'2100 nghìn mỗi chậu (trắng, tím), cả đơn 6300 nghìn');
 for(const c of['',...F.chau.map(x=>x.ma)])ok(dg({chau:c,dem:5},N.noiMua),`locTinh ${c}: thiếu dòng mua ở đâu`);
 // cành đứng, cành rủ: tách theo thế, chưa dặn thế thì theo thế mặc định
 const kq=c=>locTinh(F,{...goc,...c}),line=(c,k,w)=>{const v=kq(c).dong.find(d=>d[0]===k)?.[1];ok(v===w,`locTinh ${JSON.stringify(c)}: "${k}" là "${v}", cần "${w}"`)},ghi=(c,w)=>{t(c,{});ok((kq(c).ghi===F.ghiChuDoan)===w&&(w||!kq(c).ghi),`locTinh ${JSON.stringify(c)}: ghi chú ước tính sai`)};
 const la3={chau:'c5',the:'thac',mau:['vang'],soChau:3};
 line(la3,N.mua,'15 cây vàng: 3 cành đứng dài, 12 cành rủ dài (mỗi chậu 1 đứng dài, 4 rủ dài)');ghi(la3,false);
 line({chau:'c3',the:'thac'},N.mua,'3 cây: 1 cành đứng dài, 2 cành rủ dài. Trắng hoặc tím, rẻ nhất');
 line({chau:'c5',the:'ru',mau:['vang']},N.mua,'5 cây vàng: 5 cành rủ dài/ngắn');
 const lech={chau:'c5',the:'thacben',mau:['vang'],soChau:2};line(lech,N.mua,'10 cây vàng: ~6 cành đứng dài/ngắn, ~4 cành rủ dài/ngắn (mỗi chậu ~3 đứng dài/ngắn, ~2 rủ dài/ngắn)');ghi(lech,true);
 line({chau:'mini',mau:['vang']},N.mua,'1 cây vàng: 1 cành đứng dài');ghi({chau:'mini',the:'thacben'},false);line({chau:'v20',the:'thac',mau:['vang']},N.mua,'2 khay 10 cành vàng');ghi({chau:'v30',the:'thacben'},false);
 // cây xanh
 const kt={loai:'kimtien',chau:'c5',soChau:3};
 line(kt,N.mua,'15 cây kim tiền: 3 cây cao, 12 cây thấp (mỗi chậu 1 cao, 4 thấp)');line(kt,N.cach,'Cây cao để giữa, cây thấp ra hai bên');line(kt,N.chonCay,'Từ 7 nhánh trở lên (theo cẩm nang)');
 line(kt,N.chau,'3 × chậu sứ 200 nghìn');line(kt,N.chauDepCay,F.chauDepCay.join(', '));line(kt,N.gia,'1300 nghìn mỗi chậu, cả đơn 3900 nghìn');line(kt,N.noiMua,F.cau.noiChungCay);
 for(const k of[N.no,N.dang,N.chauDep])line(kt,k,undefined);
 const bac={...kt,the:'bac'};line(bac,N.mua,'15 cây kim tiền: ~6 cây cao, ~9 cây thấp (mỗi chậu ~2 cao, ~3 thấp)');ghi(bac,true);
 line({...kt,the:'deu'},N.mua,'15 cây kim tiền: 15 cây bằng nhau (mỗi chậu 5 bằng nhau)');
 line({loai:'phattai',chau:'c3'},N.mua,'3 cây phát tài: 1 cây cao, 2 cây thấp');line({loai:'luoiho',chau:'c5'},N.mua,'5 cây lưỡi hổ: 1 cây cao, 4 cây thấp');
 line({loai:'kimtien',chau:'c3'},N.gia,'800 nghìn mỗi chậu');line({loai:'luoiho',chau:'c3'},N.gia,undefined);line({loai:'phattai',chau:'c5'},N.chonCay,'Từ 4 nhánh trở lên (theo cẩm nang)');
 line({loai:'kimtien'},N.mua,'Kim tiền. Chọn cỡ chậu để tính số cây');for(const m of['mini','v20','v30'])line({loai:'kimtien',chau:m},N.chau,undefined);
 line({...kt,mau:['vang'],mien:'bac',dem:3},N.noiMua,F.cau.vuaSatCay);line({...kt,mien:'bac',dem:4},N.noiMua,F.cau.vuaCay);line({...kt,mien:'bac',dem:2},N.noiMua,F.cau.choCay);
 // thế của cây xanh không dùng cho lan và ngược lại: mã lạ thì theo mặc định
 line({...kt,the:'thac'},N.cach,F.theCay[0].canh);
 for(const l of F.loai.filter(x=>x.cayXanh))for(const c of['',...F.chau.map(x=>x.ma)])for(const th of['',...F.theCay.map(x=>x.ma)])for(const mien of['','bac'])for(const dem of[null,0,30])for(const soChau of[null,3,100])t({loai:l.ma,chau:c,the:th,mien,dem,soChau,thang:12},{});
 for(const c of F.chau)for(const th of F.the)t({chau:c.ma,the:th.ma,soChau:3},{});
 for(const c of['',...F.chau.map(x=>x.ma)])for(const th of['',...F.the.map(x=>x.ma)])for(const mau of[[],['vang'],['vang','trang']])for(const mien of['','nam','bac'])for(const dem of[null,0,3,30])for(const bong of[null,1,30])for(const soChau of[null,1,3,100])t({chau:c,the:th,mau,mien,dem,bong,soChau,thang:12},{})}
// máy tính góp vốn (gopVon trong data/tab/cong-ty.json)
const GV=TAB['cong-ty'].gopVon,gcode=html.match(/\/\/ <gopTinh>\n([\s\S]*?)\/\/ <\/gopTinh>/);
ok(GV,'tab/cong-ty: thiếu gopVon');ok(gcode,'index.html: thiếu hàm gopTinh');
if(GV){ok(GV.nguong>0&&GV.nguong<100&&GV.saiSo>=0&&GV.saiSo<1&&GV.hoi.tyRaTrieu>0,'gopVon: nguong, saiSo, tyRaTrieu không hợp lệ');
 for(const[k,g]of Object.entries(GV.gioiHan))ok(g.tren>=0&&(g.duoi??g.den??Infinity)>g.tren,`gopVon.gioiHan.${k}: không hợp lệ`);
 // chữ của máy tính không được ghi cứng. Từ khóa một chữ ("tr") trùng id trong trang nên chỉ xét cụm có dấu cách. "đang có" còn là chữ giao diện của tab Tra hoa
 const{hoi,...hien}=GV,strs=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strs):[];
 for(const s of new Set([...strs(hien),...strs(hoi).filter(x=>x.includes(' ')&&x!=='đang có')])){ok(!new RegExp(`[>'"\`]\\s*${s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\s*[<'"\`$]`).test(html),`index.html ghi cứng chữ của gopVon: "${s}"`);ok(!s.includes('\u2014'),`gopVon: có gạch dài "${s}"`)}}
if(GV&&gcode&&!bad.length){const{gopTinh,gopHoi}=new Function(gcode[1]+'return{gopTinh,gopHoi}')(),K=GV.ketLuan,N=GV.nhan;
 const t=(c,kl,co={},khong={})=>{const r=gopTinh(GV,{tien:21,pt:15,giu:null,dinhGia:null,lai:null,...c}),at=`gopTinh ${JSON.stringify(c)}`,d=k=>r.dong.find(x=>x[0]===N[k])?.[1]??'';
  ok(r.dong[0]?.[0]===N.ketLuan&&r.dong[0][1].startsWith(K[kl]),`${at}: kết luận là "${r.dong[0]?.[1]}", cần "${K[kl]}"`);ok(r.ghi===GV.ghi,`${at}: thiếu ghi chú`);
  ok(r.dong.every(x=>x.every(y=>y&&!/NaN|undefined|null|Infinity|[{}]/.test(y))),`${at}: dòng hỏng`);
  for(const[k,w]of Object.entries(co))for(const x of[w].flat())ok(d(k).includes(x),`${at}: ${k} là "${d(k)}", cần có "${x}"`);
  for(const[k,w]of Object.entries(khong))ok(!d(k).includes(w),`${at}: ${k} không được có "${w}"`)};
 t({},'thieu',{giaTri:['140','119'],phan:'85%',gia:'119 triệu',cai:'17,6%'},{phan:'nếu'});
 t({giu:70},'thieu',{phan:['59,5%','55%']});
 t({giu:60},'traGia',{phan:['51%','45%','9,9%']});
 t({giu:55},'tuChoi',{phan:['46,8%','40%','4,9%']});
 t({giu:50},'tuChoi',{phan:['42,5%','35%',GV.cau.hetCho.replace('{n}',50)]},{phan:'-'});
 t({giu:65},'traGia',{phan:['55,3%','50%','14,9%']});
 t({dinhGia:119},'nhan',{gia:GV.cau.giaOn.split('{')[0]});
 t({dinhGia:200},'traGia',{gia:['9,5%','35,3']});
 t({dinhGia:60},'nhan',{gia:'10,6'});
 t({giu:55,dinhGia:60},'tuChoi');
 t({lai:20},'thieu',{cai:['17,6%','3 triệu','7 tháng']});
 t({lai:NaN,dinhGia:-1},'thieu',{gia:'119 triệu'},{cai:'tháng'});
 for(const[c,w]of[[{tien:null},'goiY'],[{pt:null},'goiY'],[{tien:0},'sai'],[{tien:NaN},'sai'],[{pt:0},'sai'],[{pt:100},'sai'],[{giu:0},'sai'],[{giu:101},'sai'],[{giu:NaN},'sai']]){
  const r=gopTinh(GV,{tien:21,pt:15,giu:null,dinhGia:null,lai:null,...c});ok(!r.dong.length&&r.ghi===GV[w],`gopTinh ${Object.entries(c)}: phải chỉ có câu ${w}`)}
 const h=(q,w)=>{const r=gopHoi(GV,q),got=r&&[r.tien,r.pt,r.giu,r.dinhGia,r.lai].join();ok(got===(w&&w.join()),`gopHoi "${q}": ${got}, cần ${w&&w.join()}`)};
 h('bán 20 triệu đóng thuế 10%',null);h('giá thuê 20 triệu tăng 10%',null);
 // vòng 3: định giá, lãi đứng trước lời mời, "rưỡi", nhiều số tiền hay phần của người khác thì hỏi lại
 for(const x of['công ty trị giá','công ty đáng giá','công ty mình','định giá công ty mình','định giá'])h(`${x} 200 triệu, họ góp 21 triệu lấy 15%`,[21,15,null,200,null]);
 for(const x of['lãi mỗi tháng','lãi tháng','lãi'])h(`${x} 20 triệu, góp 21 triệu lấy 15%`,[21,15,null,null,20]);
 h('21 triệu cho 15%, lãi mỗi tháng 20 triệu',[21,15,null,null,20]);
 h('vốn 50 triệu, có người góp 21 triệu lấy 15%',[21,15,null,null,null]);
 for(const x of['vợ giữ 30%','người khác giữ 30%','cổ đông khác giữ 30%','vợ mình giữ 30%','vo giu 30%'])h(`mình giữ 70%, ${x}, có người góp 21 triệu lấy 15%`,[21,15,70,null,null]);
 h('có người góp 21 triệu lấy 15%, mình giữ 70%, chồng mình giữ 30%',[21,15,70,null,null]);
 h('1 tỷ rưỡi lấy 15%',[1500,15,null,null,null]);h('2 ty ruoi lay 15%',[2500,15,null,null,null]);h('1 triệu rưỡi cho 15%',[1.5,15,null,null,null]);
 for(const x of['mình nắm','phần mình','mình hiện có','phần của mình'])h(`21 triệu cho 15%, ${x} 70%`,[21,15,70,null,null]);
 for(const[q,k]of[['người khác giữ 30%, góp 21 triệu lấy 15%','hoiGiu'],['vợ giữ 30%, mình 70%, góp 21 triệu lấy 15%','hoiGiu'],['vợ mình giữ 30%, góp 21 triệu lấy 15%','hoiGiu'],['21 triệu cho 15%, có 1 cổ đông khác giữ 20%','hoiGiu'],['50 triệu với 21 triệu lấy 15%','hoiTien']]){const r=gopHoi(GV,q),o=r&&gopTinh(GV,r);ok(o&&!o.dong.length&&o.ghi===GV[k],`gopHoi "${q}": phải hỏi lại`)}
 h('21 triệu cho 15%',[21,15,null,null,null]);
 h('có người góp 21 triệu lấy 15%, mình đang giữ 70%',[21,15,70,null,null]);
 h('co nguoi gop 21tr lay 15 % minh con 70%',[21,15,70,null,null]);
 h('mình giữ 60%, góp 1,5 tỷ lấy 12,5%',[1500,12.5,60,null,null]);
 h('21 triệu cho 15%, định giá 200 triệu',[21,15,null,200,null]);
 h('công ty 200 triệu, họ góp 21 triệu lấy 15 phần trăm',[21,15,null,200,null]);
 h('góp vào công ty 21 triệu lấy 15%',[21,15,null,null,null]);
 h('lãi 20 triệu, góp 21 triệu lấy 15%',[21,15,null,null,20]);
 for(const q of['gần trường 20 triệu','vốn mở 50 triệu','mình giữ 70%','thuế 10%','21 triệu, mình giữ 70%','15% cho 3 người'])h(q,null)
 // vòng 2: phần đang giữ, số ghép, mức tối đa, để trống phần giữ, lãi phải tăng, giữ không quá nửa, báo ô sai, số nhỏ và số lớn
 h('15% giá 21 triệu, mình có 60%',[21,15,60,null,null]);
 for(const[q,g]of[['mình có 70%, họ góp 21 triệu lấy 15%',70],['mình có 70% cổ phần, bán 15% giá 21 triệu',70],['mình sở hữu 60%, góp 21 triệu lấy 15%',60],['toi dang co 60%, gop 21tr lay 15%',60],['họ góp 21 triệu để giữ 15%, mình giữ 70%',70]])h(q,[21,15,g,null,null]);
 h('có người góp 21 triệu lấy 15%',[21,15,null,null,null]);
 for(const q of['góp 21 triệu lấy 15%, người kia 60%','21 triệu 15% 60%']){const r=gopHoi(GV,q),o=r&&gopTinh(GV,r);ok(o&&!o.dong.length&&o.ghi===GV.hoiGiu,`gopHoi "${q}": phải hỏi lại phần đang giữ`)}
 for(const[q,v,p=15]of[['1 tỷ 200 triệu cho 15%',1200],['1 tỷ 2 lấy 15%',1200],['1 ty 200 lấy 15%',1200],['1tr5 cho 15%',1.5],['1 triệu 5 cho 15%',1.5],['1 tỷ 15%',1000],['1 tỷ 2%',1000,2],['1 tỷ 15 phần trăm',1000]])h(q,[v,p,null,null,null]);
 for(const q of['vay 20 triệu trả 2% một tháng','bớt 10% còn 2 triệu','20 triệu lãi suất 2%'])h(q,null);
 h('tiệm váy cưới: góp 21 triệu lấy 15%',[21,15,null,null,null]);
 t({giu:55,dinhGia:200},'tuChoi',{gia:'35,3'},{gia:'9,5%'});
 t({giu:70,dinhGia:200},'traGia',{gia:'9,5%'});
 t({},'thieu',{phan:GV.cau.trongGiu.replace('{g}',100)});
 t({giu:100},'thieu',{},{phan:GV.cau.trongGiu.replace('{g}',100)});
 t({giu:70},'thieu',{cai:['17,6%','27,3%']});
 t({giu:10},'tuChoi',{cai:'17,6%'},{cai:'-'});
 for(const giu of[45,50]){t({giu},'tuChoi',{ketLuan:GV.cau.daIt,phan:GV.cau.hetCho.replace('{n}',50)});
  t({giu},'tuChoi',{},{phan:GV.cau.daMat});t({giu},'tuChoi',{},{ketLuan:GV.cau.mat})}
 t({tien:1500,giu:70},'thieu',{giaTri:['10.000','8.500']});
 t({lai:1000000,giu:70},'thieu',{cai:'150.000'});
 t({lai:1000,tien:.01},'thieu',{cai:'0,00007 tháng'});
 for(const[c,w]of[[{dinhGia:NaN},1],[{lai:-1},1],[{dinhGia:200},0]]){const r=gopTinh(GV,{tien:21,pt:15,giu:null,dinhGia:null,lai:null,...c});ok(w?r.loi===GV.saiThem:!r.loi,`gopTinh ${Object.entries(c)}: báo ô sai không đúng`)}}
// máy tính thuê kho (khoThue trong data/tab/thue-kho.json)
const KT=TAB['thue-kho']?.khoThue,kcode=html.match(/\/\/ <khoTinh>\n([\s\S]*?)\/\/ <\/khoTinh>/);
ok(KT,'tab/thue-kho: thiếu khoThue');ok(kcode,'index.html: thiếu hàm khoTinh');
ok(ids[0]==='mat-bang'&&M0.nhom[0].tab.join()==='mat-bang,thue-kho','menu: nhóm đầu phải là mat-bang rồi thue-kho');
if(KT){ok(KT.choMoiM2>0&&KT.tuanMoiThang>4&&KT.tuanMoiThang<4.5&&KT.nguongDay>0&&KT.nguongDay<KT.nguongHet&&KT.nguongHet<=100&&KT.ganBang>=0&&KT.tuanDuTru>0&&KT.giaMoc.length===2&&KT.giaMoc[0]>0&&KT.giaMoc[0]<KT.giaMoc[1]&&KT.toiDaLuu>=1,'khoThue: số không hợp lệ');
 ok(TAB['thue-kho'].meoChiHoi===true,'thue-kho: mẹo phải chỉ dùng để hỏi (meoChiHoi)');
 const{hoi,...hien}=KT,strs=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strs):[];
 // các chữ này tab mặt bằng cũng có sẵn trong index.html
 for(const s of new Set([...strs(hien),...strs(hoi).filter(x=>x.includes(' '))])){if(['Diện tích (m²)','Hợp đồng (tháng)','Nên thuê','Cân nhắc','Không nên thuê','Xóa','rẻ','vừa phải','đắt','chưa rõ tiền thuê'].includes(s))continue;ok(!new RegExp(`[>'"\`]\\s*${s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\s*[<'"\`$]`).test(html),`index.html ghi cứng chữ của khoThue: "${s}"`);ok(!s.includes('\u2014'),`khoThue: có gạch dài "${s}"`)}}
if(KT&&kcode&&gcode&&!bad.length){const{khoTinh,khoHoi}=new Function(gcode[1]+kcode[1]+'return{khoTinh,khoHoi}')(),C=KT.cau;
 const chay=(c={})=>khoTinh(KT,{co:null,dung:null,thue:null,cash:null,m2:null,rent:null,cho:null,hd:null,...c});
 const dien=(k,o={})=>C[k].replace(/\{(\w+)\}/g,(m,x)=>o[x]??m);
 // co, khong: các đoạn phải có, không được có trong lý do và số liệu
 const t=(c,muc,co=[],khong=[])=>{const r=chay(c),at=`khoTinh ${JSON.stringify(c)}`,x=[...r.lyDo,...r.so].join(' ');
  ok(r.muc===muc,`${at}: muc "${r.muc}", cần "${muc}" (${x} ${r.loi})`);ok(r.ghi===KT.ghi&&!r.loi,`${at}: thiếu ghi chú hoặc có lỗi "${r.loi}"`);ok(r.lyDo.length,`${at}: thiếu lý do`);
  ok(!/NaN|undefined|null|Infinity|[{}]/.test(x),`${at}: dòng hỏng "${x}"`);
  for(const w of co)ok(x.includes(w),`${at}: cần có "${w}", được "${x}"`);for(const w of khong)ok(!x.includes(w),`${at}: không được có "${w}"`);return r};
 // trường hợp thật: 99 m² 900 nghìn, kho đang có 764/652
 const that={co:764,dung:652,m2:99,rent:900,cho:396,hd:12};
 t(that,'khong',[dien('duDung',{n:95}),'396','227 nghìn','46,8 triệu',dien('khongChua',{dung:'652'}),'112','85%'],['ước']);
 // thiếu hoặc sai số thì không khuyên
 for(const c of[{},{co:764,dung:652,thue:900}]){const r=chay(c);ok(!r.muc&&!r.loi&&r.ghi===KT.goiY&&!r.lyDo.length&&!r.so.length,`khoTinh ${JSON.stringify(c)}: chỉ gợi ý`)}
 for(const c of[{rent:900},{m2:99},{cho:396,hd:12},{hd:12}]){const r=chay(c);ok(!r.muc&&r.loi===KT.loi.thieu,`khoTinh ${JSON.stringify(c)}: phải nhắc thiếu`)}
 for(const dung of[0,null])ok(chay({...that,co:0,dung}).muc==='can'&&JSON.stringify(chay({...that,co:0,dung}))===JSON.stringify(chay({...that,co:null,dung:null})),'khoTinh: sức chứa 0 phải như chưa có kho');
 for(const[c,k,khung]of[[{rent:NaN,cho:10},'rent','xem'],[{rent:900,m2:-1},'m2','xem'],[{rent:900,m2:9,hd:0},'hd','xem'],[{rent:900,m2:.1},null,'xem'],[{...that,co:-1},'co','co'],[{...that,thue:NaN},'thue','co']]){const r=chay(c);ok(!r.muc&&r.loi===KT.loi.so.replace('{khung}',KT.khung[khung])&&(!k||r.xau.includes(k)),`khoTinh ${JSON.stringify(c)} ${Object.values(c)}: phải báo số sai, được "${r.loi}"`)}
 {const r=chay({...that,dung:800});ok(!r.muc&&r.loi===KT.loi.dung&&r.xau.includes('dung'),'khoTinh: dùng quá sức chứa phải báo lỗi')}
 // tiền: đủ đúng 4 tuần thì được, thiếu thì thôi, đứng trên mọi luật khác
 const thieu=dien('thieuTien',{co:'3,6 triệu',tuan:4,can:'3,6 triệu'}).split(' ').slice(0,3).join(' ');
 t({...that,cash:3.6},'khong',[],[thieu]);t({rent:900,cho:396,cash:3.6},'can',[],[thieu]);t({rent:900,cho:396,cash:3.599},'khong',[thieu]);t({rent:900,cho:396,cash:0},'khong',[thieu]);t({co:1000,dung:900,thue:2000,rent:4000,cho:2000,cash:1},'khong',[thieu,'16 triệu']);
 // kho đang có dưới 85% thì chưa cần
 const rong={co:1000,thue:2000,rent:2400,cho:1200};
 t({...rong,dung:849},'khong',[dien('conTrong',{pt:84,n:85})]);t({...rong,dung:850},'nen',[dien('day',{n:85}),C.chuaHet,'70%']);
 // đổi xong còn đầy từ 85% thì thôi, trừ khi mỗi tuần rẻ hơn
 const chat={co:1000,dung:850,thue:2000,rent:2000,cho:1000};
 t(chat,'khong',[dien('vanDay',{n:85})],[C.reTuan]);t({...chat,thue:null},'khong');t({...chat,rent:1999},'can',[C.reTuan]);t({...chat,cho:1001},'nen');
 // giá mỗi chỗ đắt hơn kho đang có quá 5%
 const gia={co:1000,dung:900,thue:2000,cho:2000};
 t({...gia,rent:4200},'nen',[dien('giaOn',{n:5})]);t({...gia,rent:4201},'can',[dien('datHon',{n:5})]);
 // chưa rõ tiền kho đang có thì so với mức trên của giaMoc
 t({...gia,thue:null,rent:5670},'nen',['270','2 tin']);t({...gia,thue:null,rent:5671},'can',['270','2 tin']);
 // không chứa hết: chỉ làm kho thêm khi đầy từ 95%
 t({co:1000,dung:950,rent:900,cho:396},'can',[dien('themKho',{n:95})]);t({co:1000,dung:949,rent:900,cho:396},'khong',[dien('duDung',{n:95})]);
 // chưa rõ kho đang có
 const muc=m=>dien('moc',{muc:KT.mucGia[m],a:227,b:270});
 for(const c of[{},{co:764},{dung:652}])t({...c,rent:900,cho:396},'can',[C.thieuKho,C.chuaKho,muc('thuong')]);
 for(const[rent,m]of[[2835,'thuong'],[2836,'dat'],[2157,'thuong'],[2156,'re']])t({rent,cho:1000},'can',[muc(m)]);
 // ước số chỗ theo diện tích
 t({m2:37,rent:400},'can',[dien('uoc',{cho:148,n:4}).slice(1),'270 nghìn']);
 const h=(q,w)=>{const r=khoHoi(KT,q),got=r&&[r.m2,r.thue,r.cho,r.thang].join('|');ok(got===(w??null),`khoHoi "${q}": ${got}, cần ${w}`)};
 // "1 triệu 2" là 1,2 triệu; mặt bằng có kho không phải tin kho
 h('kho 99m2 1 triệu 2','99|1tr2||');h('kho 99m2 1 triệu 200 nghìn','99|1tr200||');h('kho 99m2 1 triệu rưỡi','99|1tr5||');h('kho 99m2 1tr ruoi','99|1tr5||');h('kho 99m2 1 triệu 12 tháng','99|1tr||12');h('kho 1 triệu 99m2','99|1tr||');h('kho có khoảng 396 chỗ giá 900k','|900k|396|');
 for(const q of['mặt bằng 60m2 thuê 900k có kho','thuê mặt bằng 60m2 1tr2 có kho lạnh'])h(q);
 h('thuê kho 99m2 900k','99|900k||');h('kho 99 m2 900k 396 chỗ','99|900k|396|');h('kho 99 m² giá 900 nghìn/tuần 12 tháng','99|900k||12');
 h('thue kho 150 m2 1tr2','150|1tr2||');h('kho 1.200 chỗ thuê 2,5 triệu','|2,5tr|1.200|');h('thuê kho 37 mét vuông giá 400','37|400||');
 for(const q of['thịt kho 900k','gần chợ 20 m2 thuê 900k','thuê kho','kho 99 m2','kho 900k','khó thuê 20 m2 900k','thủ kho 2 chỗ 900k'])h(q,null)}
done();
