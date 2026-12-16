/* ===== BRIEF: chỉ cần sửa file này + thay ảnh trong assets/ (giữ nguyên tên file) ===== */
var MUSIC="zhunishengrikuaile.mp3";   /* nhạc nền (đặt file mp3 cùng thư mục) */
var EXEC='https://script.google.com/macros/s/AKfycbxU7tHLP-UPWqECGW4lLKjAT1Wli-MIWVG6rPStt7sHzGwztWCUUBvQUMYiEscJv5fo/exec'; /* backend Apps Script, để '' nếu chưa có */
var C={
  baby:'Nguyễn Yến Nhi', nick:'Bé Gạo', zodiac:'',          /* tên bé, bí danh, con giáp */
  birth:'2025-03-05', party:'2027-01-10T18:00:00',           /* ngày sinh, giờ tiệc */
  eventTitle:'', welcomeTime:'',                              /* để trống = tự động Thôi Nôi/Sinh Nhật */
  venue:'Thiệp Cưới Đỗ Loan', addr:'B01 Võ Văn Tần - Phú Tài - P. Bình Thuận - T. Lâm Đồng',
  mapQuery:'Thiệp Cưới Đỗ Loan, B01 Võ Văn Tần, Phú Tài, Bình Thuận, Lâm Đồng', mapsUrl:'',
  photos:[],                                                  /* 12 link ảnh tháng 1→12 */
  notes:['Chào thế giới','Nụ cười đầu tiên','Biết lẫy','Cười khanh khách','Tập ngồi','Ăn dặm','Biết bò','Bập bẹ','Tập đứng','Vịn đi','Vỗ tay','Tròn 1 tuổi'],
  bank:{name:'',no:'',holder:'',qr:''},
  closingLine:'',
  theme:{bg:'#fff3f7',bg2:'#ffe3ec',card:'#ffffff',ink:'#5e3344',blue:'#d14d7b',lb:'#f6c6d5',tan:'#a8742a',gold:'#e9b949'}  /* TONE MÀU: hồng pastel - trắng - vàng gold */
};
