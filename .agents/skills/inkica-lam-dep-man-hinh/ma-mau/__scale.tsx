// @ts-nocheck  Trang thử để chụp và đo. Mọi con số ở đây là dữ liệu thử. Xóa trước khi lưu mã.
// Đặt __scale.html ở gốc web/, tệp này ở web/src/, chạy `npx vite`, mở /__scale.html?w=ds
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { DanhSach } from './components/DanhSach'; // đổi thành thành phần thật cần thử

const what = new URLSearchParams(location.search).get('w') ?? 'ds';
const truoc = (phut) => new Date(Date.now() - phut * 60000).toISOString();
const ten = ['Báo thử', 'とても長い名前のテスト新聞', 'صحيفة تجريبية', 'Một cái tên rất dài để xem chữ có bị cắt hay đẩy vỡ hàng không'];
const muc = Array.from({ length: 4000 }, (_, i) => ({
  id: `m${i}`, name: `${ten[i % ten.length]} ${i + 1}`, homeUrl: `https://thu-${i + 1}.example`,
  count: (i * 37) % 90, lastOkAt: truoc(i % 500), error: i % 900 === 7 ? 'Dữ liệu thử: máy chủ trả lời 503' : null,
}));
const view = { ds: <DanhSach items={muc} />, trong: <DanhSach items={[]} /> }[what];
ReactDOM.createRoot(document.getElementById('root')).render(<div className="p-6 max-sm:p-3">{view}</div>);
