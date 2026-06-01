import { useState, useEffect } from "react";

// ── DATA ────────────────────────────────────────────────────────────────────
const CHECKLIST_TEMPLATE = {
  phases: [
    {
      id: "I",
      title: "I. Trước khi gây mê, vô cảm",
      color: "#3b82f6",
      bg: "#eff6ff",
      items: [
        { id: "I1", label: "Người bệnh được xác nhận: Họ tên, năm sinh, địa chỉ", role: "ĐD/BS GM" },
        { id: "I2", label: "Xác định đúng phương pháp phẫu thuật", role: "ĐD/BS GM" },
        { id: "I3", label: "Xác định đúng vị trí phẫu thuật", role: "ĐD/BS GM" },
        { id: "I4", label: "Kiểm tra thông tin trên lắc tay so với hồ sơ", role: "BS PT" },
        { id: "I5", label: "Khám, quan sát, hỏi bệnh – tiền căn dị ứng", role: "ĐD/BS GM" },
        { id: "I6", label: "Kiểm tra bảng kiểm an toàn trong gây mê", role: "BS/ĐD GM" },
        { id: "I7", label: "Kiểm tra thuốc, phương tiện theo dõi sinh hiệu, thiết bị gây mê", role: "BS/ĐD GM" },
      ],
    },
    {
      id: "II",
      title: "II. Trước khi rạch da",
      color: "#22c55e",
      bg: "#f0fdf4",
      items: [
        { id: "II1", label: "Xác nhận có mặt đầy đủ: BS PT, BS GM – ĐD GM, ĐD y cụ", role: "Tất cả" },
        { id: "II2", label: "Kiểm tra lần 2: Đúng người bệnh, phương pháp PT, vị trí phẫu thuật", role: "BS PT / BS GM / ĐDYC" },
        { id: "II3", label: "Tiên lượng các yếu tố nguy cơ có thể xảy ra", role: "BS PT" },
        { id: "II4", label: "Kháng sinh dự phòng đã được xác nhận", role: "BS PT" },
        { id: "II5", label: "Hình ảnh hiển thị (Xquang, CTscan, Siêu âm…)", role: "BS PT" },
        { id: "II6", label: "Xác nhận chuẩn bị: dụng cụ tiệt khuẩn, gạc/y dụng cụ đếm đủ", role: "ĐD DC" },
      ],
    },
    {
      id: "III",
      title: "III. Trước khi rời phòng mổ",
      color: "#f59e0b",
      bg: "#fffbeb",
      items: [
        { id: "III1", label: "Xác nhận gạc, kim, dao, dụng cụ", role: "ĐD DC" },
        { id: "III2", label: "Dán nhãn bệnh phẩm đủ họ tên, năm sinh, số nhập viện, ngày gửi (nếu có)", role: "ĐD DC" },
        { id: "III3", label: "Lưu ý trước khi chuyển hồi sức: nội khí quản, ống dẫn lưu, thông tiểu, thuốc vận mạch, máu và chế phẩm máu", role: "BS/ĐD GM" },
      ],
    },
  ],
};

const INITIAL_CASES = [
  { id: "PT-2024-089", name: "Nguyễn Văn An", dob: "1978", dept: "GMHS1", time: "07:30", surgery: "Cắt túi mật nội soi", doctor: "BS Trần Minh Hoàng", nurse: "ĐD Lê Thị Hoa", status: "canh_bao", score: 0, maxScore: 32, checklist: null },
  { id: "PT-2024-090", name: "Lê Thị Bích", dob: "1965", dept: "GMHS2", time: "08:45", surgery: "Cắt ruột thừa nội soi", doctor: "BS Phạm Thanh Tùng", nurse: "ĐD Nguyễn Minh", status: "dang_tien_hanh", score: 22, maxScore: 32, phase: 2, checklist: null },
  { id: "PT-2024-091", name: "Trần Quốc Cường", dob: "1990", dept: "NSN", time: "09:15", surgery: "Thoát vị bẹn", doctor: "BS Lê Minh Đức", nurse: "ĐD Phạm Lan", status: "dang_tien_hanh", score: 10, maxScore: 32, phase: 1, checklist: null },
  { id: "PT-2024-092", name: "Phạm Thị Dung", dob: "1982", dept: "GMHS1", time: "13:00", surgery: "Cắt u xơ tử cung", doctor: "BS Nguyễn Hải Long", nurse: "ĐD Mai Anh", status: "cho_thuc_hien", score: null, maxScore: 32, checklist: null },
  { id: "PT-2024-088", name: "Hoàng Văn Em", dob: "1955", dept: "GMHS2", time: "06:00", surgery: "Nối ruột", doctor: "BS Trần Minh Hoàng", nurse: "ĐD Nguyễn Minh", status: "hoan_thanh", score: 32, maxScore: 32, checklist: null },
  { id: "PT-2024-087", name: "Võ Thị Phương", dob: "1972", dept: "GMHS1", time: "06:30", surgery: "Sỏi mật", doctor: "BS Lê Minh Đức", nurse: "ĐD Lê Thị Hoa", status: "hoan_thanh", score: 30, maxScore: 32, checklist: null },
];

const STATUS_CONFIG = {
  canh_bao: { label: "Cảnh báo", color: "#ef4444", bg: "#fef2f2", dot: "#ef4444" },
  dang_tien_hanh: { label: "Đang tiến hành", color: "#22c55e", bg: "#f0fdf4", dot: "#22c55e" },
  cho_thuc_hien: { label: "Chờ thực hiện", color: "#f59e0b", bg: "#fffbeb", dot: "#f59e0b" },
  hoan_thanh: { label: "Hoàn thành", color: "#6b7280", bg: "#f9fafb", dot: "#9ca3af" },
};

function initChecklist() {
  const result = {};
  CHECKLIST_TEMPLATE.phases.forEach(phase => {
    phase.items.forEach(item => { result[item.id] = 0; });
  });
  return result;
}

function calcScore(checklist) {
  if (!checklist) return 0;
  return Object.values(checklist).reduce((a, b) => a + b, 0);
}

// ── ICONS ───────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    dashboard: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    calendar: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    checklist: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>,
    monitor: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
    chart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    settings: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
    alert: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    save: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
    refresh: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>,
    send: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
    download: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    chevron_right: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>,
    chevron_down: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>,
    shield: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  };
  return icons[name] || null;
};

// ── COMPONENTS ───────────────────────────────────────────────────────────────

function Badge({ status }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}33`, whiteSpace: "nowrap" }}>
      {cfg.label}
    </span>
  );
}

function Dot({ status }) {
  return <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: STATUS_CONFIG[status].dot, flexShrink: 0, marginTop: 2 }} />;
}

// ── SCREEN: DASHBOARD ────────────────────────────────────────────────────────
function Dashboard({ cases, onNav }) {
  const today = cases.filter(c => ["canh_bao","dang_tien_hanh","cho_thuc_hien","hoan_thanh"].includes(c.status));
  const alerts = cases.filter(c => c.status === "canh_bao");
  const done = cases.filter(c => c.status === "hoan_thanh");

  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#111827" }}>Bảng điều khiển</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#6b7280" }}>Thứ Hai, 02/06/2025 · Phòng mổ tổng hợp</p>
        </div>
        <button onClick={() => onNav("ca_phau_thuat")} style={{ display: "flex", alignItems: "center", gap: 6, background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, padding: "9px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          <Icon name="plus" size={14} color="#fff" /> Ca mổ mới
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
        {[
          { label: "CA HÔM NAY", value: today.length, sub: `${cases.filter(c=>c.status==="dang_tien_hanh").length} đang thực hiện`, color: "#111827" },
          { label: "TUẦN THỨ TB", value: "94%", sub: "↑ 2% so tháng trước", color: "#22c55e" },
          { label: "CẢNH BÁO", value: alerts.length, sub: "Cần xử lý ngay", color: "#ef4444" },
          { label: "ĐÃ HOÀN THÀNH", value: done.length, sub: "Hôm nay", color: "#111827" },
        ].map((s, i) => (
          <div key={i} style={{ background: "#fff", borderRadius: 10, padding: "18px 20px", border: "1px solid #e5e7eb" }}>
            <p style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", margin: "0 0 8px", letterSpacing: 1 }}>{s.label}</p>
            <p style={{ fontSize: 28, fontWeight: 800, margin: "0 0 4px", color: s.color }}>{s.value}</p>
            <p style={{ fontSize: 12, color: "#6b7280", margin: 0 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Alert banner */}
      {alerts.map(c => (
        <div key={c.id} style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 10, padding: "14px 18px", marginBottom: 20, display: "flex", gap: 10 }}>
          <Icon name="alert" size={18} color="#ef4444" />
          <div>
            <p style={{ margin: 0, fontWeight: 700, color: "#dc2626", fontSize: 14 }}>Cảnh báo: Bước bị bỏ qua — Ca {c.id}</p>
            <p style={{ margin: "4px 0 0", color: "#ef4444", fontSize: 13 }}>Chưa xác nhận kháng sinh dự phòng trước khi rạch da. Vui lòng kiểm tra và bổ sung ngay.</p>
          </div>
        </div>
      ))}

      {/* Case list */}
      <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", overflow: "hidden" }}>
        <div style={{ padding: "14px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 8 }}>
          <Icon name="calendar" size={15} color="#6b7280" />
          <span style={{ fontWeight: 600, fontSize: 14, color: "#374151" }}>Ca phẫu thuật hôm nay</span>
        </div>
        {today.map((c, i) => (
          <div key={c.id} onClick={() => onNav("bang_kiem", c)} style={{ padding: "14px 20px", borderBottom: i < today.length-1 ? "1px solid #f3f4f6" : "none", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", transition: "background .15s" }}
            onMouseEnter={e => e.currentTarget.style.background="#f9fafb"} onMouseLeave={e => e.currentTarget.style.background="transparent"}>
            <Dot status={c.status} />
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: "#111827" }}>{c.name} · {c.id}</p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "#6b7280" }}>{c.surgery} · {c.doctor} · {c.dept} · {c.time}</p>
            </div>
            <Badge status={c.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SCREEN: CA PHAU THUAT ────────────────────────────────────────────────────
function CaPhauThuat({ cases, onNav, onAddCase }) {
  const tabs = ["canh_bao", "dang_tien_hanh", "cho_thuc_hien", "hoan_thanh"];
  const tabLabels = { canh_bao: "Cảnh báo", dang_tien_hanh: "Đang PT", cho_thuc_hien: "Chờ", hoan_thanh: "Hoàn thành" };
  const [activeTab, setActiveTab] = useState(null);
  const filtered = activeTab ? cases.filter(c => c.status === activeTab) : cases;

  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#111827" }}>Quản lý ca phẫu thuật</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#6b7280" }}>Hôm nay — 02/06/2025</p>
        </div>
        <button onClick={onAddCase} style={{ display: "flex", alignItems: "center", gap: 6, background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, padding: "9px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          <Icon name="plus" size={14} color="#fff" /> Tạo ca mới
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
        {tabs.map(t => {
          const cnt = cases.filter(c => c.status === t).length;
          const cfg = STATUS_CONFIG[t];
          const active = activeTab === t;
          return (
            <button key={t} onClick={() => setActiveTab(active ? null : t)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 20, border: `1px solid ${active ? cfg.color : "#e5e7eb"}`, background: active ? cfg.bg : "#fff", color: active ? cfg.color : "#6b7280", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              {tabLabels[t]} ({cnt})
            </button>
          );
        })}
      </div>

      <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", overflow: "hidden" }}>
        {filtered.map((c, i) => (
          <div key={c.id} onClick={() => onNav("bang_kiem", c)} style={{ padding: "16px 20px", borderBottom: i < filtered.length-1 ? "1px solid #f3f4f6" : "none", display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}
            onMouseEnter={e => e.currentTarget.style.background="#f9fafb"} onMouseLeave={e => e.currentTarget.style.background="transparent"}>
            <Dot status={c.status} />
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: "#111827" }}>{c.name} · {c.id}</p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "#6b7280" }}>{c.surgery} · {c.dept} · {c.time} · {c.doctor} / {c.nurse}</p>
            </div>
            {c.status === "hoan_thanh" ? (
              <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 500 }}>Hoàn thành — {c.score}/{c.maxScore}đ</span>
            ) : (
              <Badge status={c.status} />
            )}
          </div>
        ))}
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "#9ca3af", padding: 40, margin: 0 }}>Không có ca nào</p>}
      </div>
    </div>
  );
}

// ── SCREEN: BANG KIEM ────────────────────────────────────────────────────────
function BangKiem({ selectedCase, onSave, onClose }) {
  const [cl, setCl] = useState(selectedCase.checklist || initChecklist());
  const [expanded, setExpanded] = useState({ I: true, II: true, III: true });
  const score = calcScore(cl);
  const maxScore = 32;
  const pct = Math.round((score / maxScore) * 100);

  const phaseScore = (phase) => phase.items.reduce((s, it) => s + (cl[it.id] || 0), 0);
  const phaseMax = (phase) => phase.items.length * 2;

  const handleSubmit = () => {
    onSave({ ...selectedCase, checklist: cl, score, status: score >= 28 ? "hoan_thanh" : selectedCase.status });
  };

  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#111827" }}>Bảng kiểm an toàn phẫu thuật</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#6b7280" }}>Theo mẫu BV Bình Dân · Phòng QLCL</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setCl(initChecklist())} style={{ display: "flex", alignItems: "center", gap: 6, background: "#fff", color: "#374151", border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
            <Icon name="refresh" size={14} color="#374151" /> Làm mới
          </button>
          <button onClick={() => onSave({ ...selectedCase, checklist: cl, score })} style={{ display: "flex", alignItems: "center", gap: 6, background: "#fff", color: "#374151", border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
            <Icon name="save" size={14} color="#374151" /> Lưu
          </button>
        </div>
      </div>

      {/* Patient info */}
      <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", padding: "20px", marginBottom: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {[
          { label: "Họ và tên bệnh nhân", val: selectedCase.name },
          { label: "Năm sinh", val: selectedCase.dob },
          { label: "Số hồ sơ", val: selectedCase.id },
          { label: "Khoa", val: selectedCase.dept },
          { label: "Bác sĩ phẫu thuật", val: selectedCase.doctor },
          { label: "Loại phẫu thuật", val: selectedCase.surgery },
        ].map((f, i) => (
          <div key={i}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: .5 }}>{f.label}</label>
            <div style={{ background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: 7, padding: "9px 12px", fontSize: 14, color: "#111827" }}>{f.val}</div>
          </div>
        ))}
      </div>

      {/* Phases */}
      {CHECKLIST_TEMPLATE.phases.map(phase => (
        <div key={phase.id} style={{ background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", marginBottom: 12, overflow: "hidden" }}>
          <button onClick={() => setExpanded(e => ({ ...e, [phase.id]: !e[phase.id] }))} style={{ width: "100%", background: phase.bg, border: "none", padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}>
            <span style={{ fontWeight: 600, fontSize: 14, color: phase.color }}>{phase.title}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 13, color: phase.color, fontWeight: 600 }}>{phaseScore(phase)}/{phaseMax(phase)}</span>
              <Icon name={expanded[phase.id] ? "chevron_down" : "chevron_right"} size={16} color={phase.color} />
            </div>
          </button>
          {expanded[phase.id] && (
            <div>
              {phase.items.map((item, idx) => (
                <div key={item.id} style={{ padding: "12px 18px", borderTop: "1px solid #f3f4f6", display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 13, color: "#374151", fontWeight: 500 }}>{item.label}</p>
                    <p style={{ margin: "3px 0 0", fontSize: 11, color: "#9ca3af" }}>{item.role}</p>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {[0, 1, 2].map(v => (
                      <button key={v} onClick={() => setCl(prev => ({ ...prev, [item.id]: v }))} style={{
                        width: 36, height: 36, borderRadius: 7, border: cl[item.id] === v ? "2px solid " + phase.color : "1px solid #e5e7eb",
                        background: cl[item.id] === v ? phase.bg : "#fff", color: cl[item.id] === v ? phase.color : "#9ca3af",
                        fontWeight: 700, fontSize: 13, cursor: "pointer"
                      }}>{v}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Footer */}
      <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ fontSize: 28, fontWeight: 800, color: pct >= 80 ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444" }}>{score}</span>
          <span style={{ fontSize: 16, color: "#6b7280" }}>/ {maxScore} điểm</span>
          <span style={{ marginLeft: 12, fontSize: 14, color: "#6b7280" }}>{pct}%</span>
        </div>
        <button onClick={handleSubmit} style={{ display: "flex", alignItems: "center", gap: 6, background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
          <Icon name="send" size={15} color="#fff" /> Nộp bảng kiểm
        </button>
      </div>
    </div>
  );
}

// ── SCREEN: GIAM SAT ─────────────────────────────────────────────────────────
function GiamSat({ cases }) {
  const active = cases.filter(c => ["canh_bao","dang_tien_hanh"].includes(c.status));

  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#111827" }}>Giám sát thời gian thực</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#6b7280" }}>Cập nhật liên tục · Phòng mổ đang hoạt động</p>
        </div>
        <span style={{ background: "#f0fdf4", border: "1px solid #86efac", color: "#16a34a", fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 20 }}>
          {active.length} ca đang thực hiện
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <Icon name="monitor" size={15} color="#6b7280" />
        <span style={{ fontWeight: 600, fontSize: 14, color: "#374151" }}>Phòng mổ đang hoạt động</span>
      </div>

      {active.map(c => {
        const pct = c.score ? Math.round((c.score / c.maxScore) * 100) : 0;
        const phaseLabel = c.phase === 1 ? "Phase I đang thực hiện" : c.phase === 2 ? "Phase II đang thực hiện" : "";
        return (
          <div key={c.id} style={{ background: "#fff", borderRadius: 10, border: `1px solid ${c.status === "canh_bao" ? "#fca5a5" : "#e5e7eb"}`, marginBottom: 14, overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: "#111827" }}>{c.dept} — {c.name} ({c.id})</p>
                <p style={{ margin: "3px 0 0", fontSize: 12, color: "#6b7280" }}>{c.surgery} · {c.doctor} · {c.time}</p>
              </div>
              <Badge status={c.status} />
            </div>
            {c.status === "canh_bao" ? (
              <div style={{ background: "#fef2f2", borderTop: "1px solid #fca5a5", padding: "10px 18px", display: "flex", gap: 8 }}>
                <Icon name="alert" size={16} color="#ef4444" />
                <div>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: 13, color: "#dc2626" }}>Bước bị bỏ qua: Kháng sinh dự phòng</p>
                  <p style={{ margin: "2px 0 0", fontSize: 12, color: "#ef4444" }}>Chưa xác nhận kháng sinh dự phòng (mục II.4). Cần thực hiện ngay trước khi tiếp tục.</p>
                </div>
              </div>
            ) : (
              <div style={{ padding: "10px 18px", borderTop: "1px solid #f3f4f6" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: "#6b7280" }}>Hoàn thành {pct}% · {phaseLabel}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>{c.score}/{c.maxScore}đ</span>
                </div>
                <div style={{ background: "#e5e7eb", borderRadius: 20, height: 7, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: "#22c55e", borderRadius: 20, transition: "width .4s" }} />
                </div>
              </div>
            )}
          </div>
        );
      })}
      {active.length === 0 && <p style={{ textAlign: "center", color: "#9ca3af", marginTop: 60 }}>Không có ca nào đang hoạt động</p>}
    </div>
  );
}

// ── SCREEN: BAO CAO ──────────────────────────────────────────────────────────
function BaoCao() {
  const bars = [
    { label: "GMHS1", pct: 94, color: "#3b82f6" },
    { label: "GMHS2", pct: 90, color: "#22c55e" },
    { label: "NSN", pct: 88, color: "#f59e0b" },
  ];

  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#111827" }}>Báo cáo & thống kê</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#6b7280" }}>Tháng 5/2025 · 148 ca phẫu thuật</p>
        </div>
        <button style={{ display: "flex", alignItems: "center", gap: 6, background: "#fff", color: "#374151", border: "1px solid #e5e7eb", borderRadius: 8, padding: "9px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          <Icon name="download" size={14} color="#374151" /> Xuất Excel
        </button>
      </div>

      {/* KPI */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
        {[
          { label: "TỶ LỆ TUÂN THỦ", value: "91.3%", sub: "Tháng 5/2025", color: "#22c55e" },
          { label: "TỔNG CA", value: "148", sub: "148 bảng kiểm đã lưu", color: "#111827" },
          { label: "LỖI PHÁT HIỆN", value: "23", sub: "12 đã xử lý", color: "#ef4444" },
          { label: "ĐIỂM TB / CA", value: "29.2", sub: "/ 32 điểm tối đa", color: "#3b82f6" },
        ].map((s, i) => (
          <div key={i} style={{ background: "#fff", borderRadius: 10, padding: "18px 20px", border: "1px solid #e5e7eb" }}>
            <p style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", margin: "0 0 8px", letterSpacing: 1 }}>{s.label}</p>
            <p style={{ fontSize: 28, fontWeight: 800, margin: "0 0 4px", color: s.color }}>{s.value}</p>
            <p style={{ fontSize: 12, color: "#6b7280", margin: 0 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        {/* Tuân thủ theo phase */}
        <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", padding: "18px 20px" }}>
          <p style={{ fontWeight: 700, fontSize: 14, margin: "0 0 16px", color: "#111827" }}>Tuân thủ theo phase</p>
          {[{ label: "Phase I", pct: 95, color: "#3b82f6" }, { label: "Phase II", pct: 89, color: "#22c55e" }, { label: "Phase III", pct: 92, color: "#f59e0b" }].map(b => (
            <div key={b.label} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 13, color: "#374151" }}>{b.label}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: b.color }}>{b.pct}%</span>
              </div>
              <div style={{ background: "#e5e7eb", borderRadius: 20, height: 8 }}><div style={{ width: `${b.pct}%`, height: "100%", background: b.color, borderRadius: 20 }} /></div>
            </div>
          ))}
        </div>

        {/* Lỗi thường gặp */}
        <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", padding: "18px 20px" }}>
          <p style={{ fontWeight: 700, fontSize: 14, margin: "0 0 16px", color: "#111827" }}>Lỗi thường gặp nhất</p>
          {[{ label: "KS dự phòng", count: 12, color: "#ef4444" }, { label: "Đếm gạc/kim", count: 7, color: "#f59e0b" }, { label: "Hình ảnh XQ", count: 4, color: "#d1d5db" }].map(e => (
            <div key={e.label} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 12, height: 12, borderRadius: 3, background: e.color, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 13, color: "#374151" }}>{e.label}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>{e.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        {/* Tuân thủ theo khoa */}
        <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", padding: "18px 20px" }}>
          <p style={{ fontWeight: 700, fontSize: 14, margin: "0 0 16px", color: "#111827" }}>Tuân thủ theo khoa</p>
          {bars.map(b => (
            <div key={b.label} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 13, color: "#374151" }}>{b.label}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: b.color }}>{b.pct}%</span>
              </div>
              <div style={{ background: "#e5e7eb", borderRadius: 20, height: 8 }}><div style={{ width: `${b.pct}%`, height: "100%", background: b.color, borderRadius: 20 }} /></div>
            </div>
          ))}
        </div>

        {/* Phân loại kết quả */}
        <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", padding: "18px 20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <p style={{ fontWeight: 700, fontSize: 14, margin: "0 0 12px", color: "#111827" }}>Phân loại kết quả</p>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {/* Donut */}
            <div style={{ position: "relative", width: 90, height: 90, flexShrink: 0 }}>
              <svg viewBox="0 0 36 36" style={{ transform: "rotate(-90deg)", width: 90, height: 90 }}>
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3.2" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#22c55e" strokeWidth="3.2" strokeDasharray="91 9" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f59e0b" strokeWidth="3.2" strokeDasharray="8.8 91.2" strokeDashoffset="-91" />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                <span style={{ fontSize: 18, fontWeight: 800, color: "#111827" }}>91%</span>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              {[{ label: "Đạt (≥28đ)", count: "135 ca", color: "#22c55e" }, { label: "Cần cải thiện", count: "13 ca", color: "#f59e0b" }, { label: "Không đạt", count: "0 ca", color: "#ef4444" }].map(r => (
                <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: r.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: "#374151" }}>{r.label}: <strong>{r.count}</strong></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: "14px 18px" }}>
        <p style={{ margin: 0, fontSize: 13, color: "#92400e" }}><strong>Khuyến nghị:</strong> Tăng cường giám sát mục kháng sinh dự phòng (Phase II). Tổ chức đào tạo lại đếm gạc/dụng cụ cho ĐDYC khoa NSN trong tháng tới.</p>
      </div>
    </div>
  );
}

// ── SCREEN: CAI DAT ──────────────────────────────────────────────────────────
function CaiDat() {
  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#111827" }}>Cài đặt hệ thống</h1>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#6b7280" }}>Phòng QLCL · Bệnh viện Bình Dân</p>
      </div>

      {[
        { label: "Phiên bản bảng kiểm", val: "BM/BK Phối hợp GS thực hiện BK ATPT 2022 — Lần ban hành 1" },
        { label: "Ngưỡng cảnh báo", val: "Tự động cảnh báo khi bất kỳ mục nào bị bỏ qua (điểm 0) hoặc bảng kiểm chưa được nộp sau 30 phút bắt đầu ca" },
        { label: "Đơn vị quản lý", val: "GMHS1 · GMHS2 · NSN" },
      ].map((item, i) => (
        <div key={i} style={{ background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", padding: "18px 20px", marginBottom: 12 }}>
          <p style={{ margin: "0 0 6px", fontWeight: 700, fontSize: 14, color: "#111827" }}>{item.label}</p>
          <p style={{ margin: 0, fontSize: 13, color: "#6b7280" }}>{item.val}</p>
        </div>
      ))}

      <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", padding: "18px 20px" }}>
        <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: 14, color: "#111827" }}>Xuất dữ liệu báo cáo</p>
        <div style={{ display: "flex", gap: 10 }}>
          {["Excel", "PDF"].map(fmt => (
            <button key={fmt} style={{ display: "flex", alignItems: "center", gap: 6, background: "#fff", color: "#374151", border: "1px solid #d1d5db", borderRadius: 7, padding: "8px 16px", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
              <Icon name="download" size={13} color="#374151" /> {fmt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── MODAL: CREATE CASE ────────────────────────────────────────────────────────
function CreateCaseModal({ onSave, onClose }) {
  const [form, setForm] = useState({ name: "", dob: "", id: "", dept: "GMHS1", surgery: "", doctor: "", nurse: "", time: "" });
  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSave = () => {
    if (!form.name || !form.id || !form.surgery) return alert("Vui lòng điền đủ họ tên, số hồ sơ và loại phẫu thuật.");
    onSave({ ...form, status: "cho_thuc_hien", score: null, maxScore: 32, checklist: null });
    onClose();
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#fff", borderRadius: 14, width: 520, maxHeight: "90vh", overflowY: "auto", padding: 28, boxShadow: "0 20px 60px rgba(0,0,0,.2)" }}>
        <h2 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 700 }}>Tạo ca phẫu thuật mới</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {[
            { key: "name", label: "Họ và tên bệnh nhân" },
            { key: "dob", label: "Năm sinh" },
            { key: "id", label: "Số hồ sơ (PT-XXXX-XXX)" },
            { key: "time", label: "Giờ mổ (HH:MM)" },
            { key: "surgery", label: "Loại phẫu thuật" },
            { key: "doctor", label: "Bác sĩ phẫu thuật" },
            { key: "nurse", label: "Điều dưỡng" },
          ].map(f2 => (
            <div key={f2.key} style={{ gridColumn: f2.key === "surgery" ? "span 2" : "span 1" }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#6b7280", marginBottom: 5, textTransform: "uppercase", letterSpacing: .5 }}>{f2.label}</label>
              <input value={form[f2.key]} onChange={e => f(f2.key, e.target.value)} style={{ width: "100%", boxSizing: "border-box", border: "1px solid #e5e7eb", borderRadius: 7, padding: "9px 12px", fontSize: 14, outline: "none" }} />
            </div>
          ))}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#6b7280", marginBottom: 5, textTransform: "uppercase", letterSpacing: .5 }}>Khoa</label>
            <select value={form.dept} onChange={e => f("dept", e.target.value)} style={{ width: "100%", border: "1px solid #e5e7eb", borderRadius: 7, padding: "9px 12px", fontSize: 14, outline: "none" }}>
              <option>GMHS1</option><option>GMHS2</option><option>NSN</option>
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "9px 18px", border: "1px solid #e5e7eb", borderRadius: 8, background: "#fff", color: "#374151", fontSize: 14, fontWeight: 500, cursor: "pointer" }}>Hủy</button>
          <button onClick={handleSave} style={{ padding: "9px 18px", border: "none", borderRadius: 8, background: "#2563eb", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Tạo ca</button>
        </div>
      </div>
    </div>
  );
}

// ── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("dashboard");
  const [selectedCase, setSelectedCase] = useState(null);
  const [cases, setCases] = useState(INITIAL_CASES);
  const [showCreate, setShowCreate] = useState(false);
  const [time, setTime] = useState("14:00");

  useEffect(() => {
    const t = setInterval(() => {
      const now = new Date();
      setTime(now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0"));
    }, 10000);
    return () => clearInterval(t);
  }, []);

  const alertCount = cases.filter(c => c.status === "canh_bao").length;

  const navTo = (s, c = null) => {
    setScreen(s);
    if (c) setSelectedCase(c);
  };

  const handleSaveChecklist = (updatedCase) => {
    setCases(prev => prev.map(c => c.id === updatedCase.id ? updatedCase : c));
    setSelectedCase(updatedCase);
  };

  const handleAddCase = (newCase) => {
    setCases(prev => [newCase, ...prev]);
  };

  const navItems = [
    { id: "dashboard", label: "Bảng điều khiển", icon: "dashboard", group: "TỔNG QUAN" },
    { id: "ca_phau_thuat", label: "Ca phẫu thuật", icon: "calendar", badge: alertCount, group: "TỔNG QUAN" },
    { id: "bang_kiem", label: "Bảng kiểm ATPT", icon: "checklist", group: "THỰC HIỆN" },
    { id: "giam_sat", label: "Giám sát thời gian thực", icon: "monitor", group: "THỰC HIỆN" },
    { id: "bao_cao", label: "Báo cáo & thống kê", icon: "chart", group: "PHÂN TÍCH" },
    { id: "cai_dat", label: "Cài đặt", icon: "settings", group: "HỆ THỐNG" },
  ];

  const groups = [...new Set(navItems.map(n => n.group))];

  return (
    <div style={{ display: "flex", height: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI', system-ui, sans-serif", overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: "#fff", borderRight: "1px solid #e5e7eb", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ padding: "16px 18px", borderBottom: "1px solid #f3f4f6" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: "#1d4ed8", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="shield" size={18} color="#fff" />
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: "#111827" }}>An Toàn Phẫu Thuật</p>
              <p style={{ margin: 0, fontSize: 10, color: "#6b7280" }}>Bệnh viện Bình Dân — QLCL</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
          {groups.map(group => (
            <div key={group} style={{ marginBottom: 6 }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", letterSpacing: 1, padding: "8px 8px 4px", margin: 0 }}>{group}</p>
              {navItems.filter(n => n.group === group).map(item => (
                <button key={item.id} onClick={() => {
                  if (item.id === "bang_kiem" && !selectedCase) { setSelectedCase(cases[0]); }
                  setScreen(item.id);
                }} style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 7, border: "none",
                  background: screen === item.id ? "#eff6ff" : "transparent",
                  color: screen === item.id ? "#1d4ed8" : "#374151",
                  fontWeight: screen === item.id ? 600 : 400, fontSize: 13, cursor: "pointer", textAlign: "left"
                }}>
                  <Icon name={item.icon} size={15} color={screen === item.id ? "#1d4ed8" : "#6b7280"} />
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {item.badge > 0 && <span style={{ background: "#ef4444", color: "#fff", borderRadius: 20, fontSize: 10, fontWeight: 700, padding: "1px 6px", minWidth: 18, textAlign: "center" }}>{item.badge}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Topbar */}
        <div style={{ background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "0 24px", height: 52, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 14, flexShrink: 0 }}>
          <span style={{ background: "#f0fdf4", border: "1px solid #86efac", color: "#16a34a", fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 20 }}>● Hệ thống hoạt động</span>
          <span style={{ fontSize: 13, color: "#6b7280", display: "flex", alignItems: "center", gap: 4 }}>🕐 {time}</span>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#1d4ed8", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 13 }}>BS</div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {screen === "dashboard" && <Dashboard cases={cases} onNav={navTo} />}
          {screen === "ca_phau_thuat" && <CaPhauThuat cases={cases} onNav={navTo} onAddCase={() => setShowCreate(true)} />}
          {screen === "bang_kiem" && selectedCase && <BangKiem selectedCase={selectedCase} onSave={handleSaveChecklist} onClose={() => setScreen("ca_phau_thuat")} />}
          {screen === "bang_kiem" && !selectedCase && <div style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>Vui lòng chọn một ca phẫu thuật để bắt đầu bảng kiểm.</div>}
          {screen === "giam_sat" && <GiamSat cases={cases} />}
          {screen === "bao_cao" && <BaoCao />}
          {screen === "cai_dat" && <CaiDat />}
        </div>
      </div>

      {showCreate && <CreateCaseModal onSave={handleAddCase} onClose={() => setShowCreate(false)} />}
    </div>
  );
}
