// ============================================================
// CMC Smart Learning Hub — Mock Data & API (V2)
// ============================================================

const MOCK_COURSES = [
  { id: 'cs101', name: 'Nhập môn Lập trình', code: 'CS101', credits: 3, instructor: 'TS. Nguyễn Văn A' },
  { id: 'cs201', name: 'Cấu trúc Dữ liệu & Giải thuật', code: 'CS201', credits: 4, instructor: 'PGS. Trần Thị B' },
  { id: 'cs301', name: 'Trí tuệ Nhân tạo', code: 'CS301', credits: 3, instructor: 'TS. Lê Minh C' },
  { id: 'cs401', name: 'Phát triển Ứng dụng Web', code: 'CS401', credits: 3, instructor: 'ThS. Phạm Hoàng D' },
  { id: 'ma101', name: 'Toán rời rạc', code: 'MA101', credits: 3, instructor: 'TS. Hoàng Thị E' },
  { id: 'en201', name: 'Tiếng Anh chuyên ngành CNTT', code: 'EN201', credits: 2, instructor: 'ThS. Vũ Thanh F' },
];

const MOCK_RECORDS = [
  { id: 1, title: 'Hoàn thành bài tập Lập trình C++', description: 'Nộp bài Lab 5 – Linked List trên LMS', status: 'completed', created_at: '2026-03-01T08:00:00' },
  { id: 2, title: 'Ôn thi giữa kỳ Toán rời rạc', description: 'Ôn chương 3-5, lý thuyết đồ thị', status: 'in_progress', created_at: '2026-03-02T09:30:00' },
  { id: 3, title: 'Đọc tài liệu AI – Chapter 4', description: 'Neural Networks cơ bản, backpropagation', status: 'pending', created_at: '2026-03-03T10:15:00' },
  { id: 4, title: 'Nộp báo cáo nhóm Web Dev', description: 'Báo cáo Sprint 2 – Frontend React', status: 'completed', created_at: '2026-03-04T14:00:00' },
  { id: 5, title: 'Làm quiz Tiếng Anh chuyên ngành', description: 'Quiz Unit 6 – Technical Writing', status: 'pending', created_at: '2026-03-05T07:45:00' },
  { id: 6, title: 'Review code – Đồ án CTDL', description: 'Peer review code của bạn cùng nhóm', status: 'in_progress', created_at: '2026-03-06T11:20:00' },
  { id: 7, title: 'Tham gia workshop AI CMC', description: 'Workshop ứng dụng ChatGPT trong học tập', status: 'pending', created_at: '2026-03-07T15:00:00' },
  { id: 8, title: 'Hoàn thành project cá nhân Web', description: 'Deploy portfolio lên Vercel', status: 'in_progress', created_at: '2026-03-08T16:30:00' },
  { id: 9, title: 'Chuẩn bị thuyết trình cuối kỳ', description: 'Slides + demo cho môn AI', status: 'pending', created_at: '2026-03-09T09:00:00' },
  { id: 10, title: 'Đăng ký tín chỉ học kỳ tới', description: 'Chọn môn và đăng ký trên Portal', status: 'pending', created_at: '2026-03-10T08:00:00' },
];

const MOCK_SCHEDULE = [
  { time: '07:30 – 09:30', course: 'Nhập môn Lập trình', room: 'A301', type: 'Lý thuyết', lmsUrl: '#lms-cs101-lecture', meetUrl: '#meet-cs101' },
  { time: '09:45 – 11:45', course: 'Toán rời rạc', room: 'B102', type: 'Bài tập', lmsUrl: '#lms-ma101-homework', meetUrl: '#meet-ma101' },
  { time: '13:30 – 15:30', course: 'Trí tuệ Nhân tạo', room: 'C405', type: 'Thực hành', lmsUrl: '#lms-cs301-lab', meetUrl: '#meet-cs301' },
];

const MOCK_DEADLINES = [
  { title: 'Lab 5 – CS101', due: '2026-03-14', course: 'Nhập môn Lập trình', submitUrl: '#submit-lab5', lmsUrl: '#lms-cs101-lab5' },
  { title: 'Báo cáo Sprint 3', due: '2026-03-16', course: 'Phát triển Web', submitUrl: '#submit-sprint3', lmsUrl: '#lms-cs401-sprint3' },
  { title: 'Quiz Unit 7 – EN201', due: '2026-03-18', course: 'Tiếng Anh CN', submitUrl: '#submit-quiz7', lmsUrl: '#lms-en201-quiz7' },
  { title: 'Bài tập chương 6', due: '2026-03-20', course: 'Toán rời rạc', submitUrl: '#submit-bt6', lmsUrl: '#lms-ma101-bt6' },
];

// Mock user
const MOCK_USER = {
  name: 'Ngô Tiến Công',
  email: 'bba230081@@st.cmc.edu.vn',
  studentId: 'BBA230081',
  avatar: null,
};

// ============================================================
// V2 — Extended Mock Data
// ============================================================

const MOCK_NOTIFICATIONS_V2 = [
  // Deadline group
  { id: 1, group: 'deadline', icon: '⏰', text: 'Deadline nộp bài Lab 5 – CS101 còn 2 ngày', time: '2 giờ trước', unread: true },
  { id: 2, group: 'deadline', icon: '⏰', text: 'Báo cáo Sprint 3 – CS401 cần nộp trước 16/03', time: '5 giờ trước', unread: true },
  { id: 3, group: 'deadline', icon: '⏰', text: 'Quiz Unit 7 Tiếng Anh mở đến hết 18/03', time: 'Hôm qua', unread: false },
  // System group
  { id: 4, group: 'system', icon: '🔔', text: 'Điểm giữa kỳ Toán rời rạc đã được cập nhật', time: '5 giờ trước', unread: true },
  { id: 5, group: 'system', icon: '📍', text: 'Lịch học ngày mai có thay đổi – phòng B205', time: 'Hôm qua', unread: false },
  { id: 6, group: 'system', icon: '📢', text: 'Thông báo nghỉ lễ 30/4 – 1/5', time: '2 ngày trước', unread: false },
  // AI Suggestions group
  { id: 7, group: 'ai', icon: '🤖', text: 'AI gợi ý: Bạn nên ôn lại chương 4 trước kỳ thi', time: '3 giờ trước', unread: true },
  { id: 8, group: 'ai', icon: '💡', text: 'AI nhận thấy bạn hay học tốt nhất lúc 8-10h sáng', time: '1 ngày trước', unread: false },
];

const MOCK_STUDENT_PROFILE = {
  name: 'Ngô Tiến Công',
  studentId: 'BBA230081',
  email: 'bba230081@st.cmc.edu.vn',
  department: 'Công nghệ Thông tin',
  year: 'Năm 3',
  gpa: '3.45',
  totalCredits: 78,
  badges: [
    { icon: '🏆', label: 'Top 10 GPA' },
    { icon: '🔥', label: 'Streak 30 ngày' },
    { icon: '📚', label: 'Bookworm' },
    { icon: '💡', label: 'AI Explorer' },
    { icon: '🎯', label: 'Goal Setter' },
  ],
};

const MOCK_CHAT_REPLIES = [
  'Chào Công! Mình là CMC AI Assistant 🤖. Bạn cần hỗ trợ gì về việc học tập?',
  'Theo lịch sử học tập của bạn, mình gợi ý bạn nên ôn lại **chương 4 – Neural Networks** trước kỳ thi giữa kỳ môn AI nhé. Bạn có thể tìm tài liệu trong mục "Tài liệu" của khóa học.',
  'Deadline gần nhất của bạn là **Lab 5 – CS101** vào ngày 14/03. Bạn đã hoàn thành khoảng 60% rồi, cố lên! 💪',
  'Dựa trên dữ liệu học tập, bạn học hiệu quả nhất vào khoảng **8h – 10h sáng**. Mình khuyên bạn nên lên lịch ôn thi vào khung giờ này.',
  'Bạn đã hoàn thành **78 tín chỉ**, còn 42 tín chỉ nữa để tốt nghiệp. GPA hiện tại: **3.45** – rất tốt! Giữ vững nhé! 🎉',
  'Mình có thể giúp bạn:\n• 📋 Xem lịch học & deadline\n• 📊 Phân tích kết quả học tập\n• 📖 Gợi ý tài liệu học\n• 🎯 Lập kế hoạch học tập',
];

const MOCK_COURSE_DETAIL = {
  code: 'CS301',
  name: 'Trí tuệ Nhân tạo',
  instructor: 'TS. Lê Minh C',
  credits: 3,
  schedule: 'Thứ 4, 13:30 – 15:30',
  room: 'C405',
  documents: [
    { icon: '📄', name: 'Slide bài giảng Ch.1-3', size: '12.5 MB' },
    { icon: '📄', name: 'Slide bài giảng Ch.4 – Neural Networks', size: '8.2 MB' },
    { icon: '📘', name: 'Textbook – AI: A Modern Approach (PDF)', size: '45.1 MB' },
    { icon: '📝', name: 'Hướng dẫn thực hành Lab 1-3', size: '3.4 MB' },
    { icon: '📊', name: 'Dataset mẫu cho project', size: '22.8 MB' },
  ],
  assignments: [
    { title: 'Lab 1 – Search Algorithms', status: 'completed', due: '2026-02-20', grade: '9.0', submitUrl: '#submit-lab1', lmsUrl: '#lms-cs301-lab1' },
    { title: 'Lab 2 – Decision Trees', status: 'completed', due: '2026-02-27', grade: '8.5', submitUrl: '#submit-lab2', lmsUrl: '#lms-cs301-lab2' },
    { title: 'Lab 3 – Neural Networks', status: 'in_progress', due: '2026-03-14', grade: null, submitUrl: '#submit-lab3', lmsUrl: '#lms-cs301-lab3' },
    { title: 'Project giữa kỳ', status: 'pending', due: '2026-03-24', grade: null, submitUrl: '#submit-midterm', lmsUrl: '#lms-cs301-midterm' },
  ],
  grades: [
    { label: 'Chuyên cần', value: '9.0' },
    { label: 'Bài tập', value: '8.7' },
    { label: 'Giữa kỳ', value: '—' },
    { label: 'Cuối kỳ', value: '—' },
    { label: 'Trung bình (dự kiến)', value: '8.8' },
  ],
};
// ============================================================
// V3 — Study Analytics Mock Data
// ============================================================

const MOCK_ANALYTICS = {
  gpaTrend: [
    { semester: 'HK1-2', gpa: 3.1 },
    { semester: 'HK2-2', gpa: 3.25 },
    { semester: 'HK1-3', gpa: 3.4 },
    { semester: 'HK2-3', gpa: 3.45 },
  ],
  weeklyHours: [
    { day: 'T2', hours: 4.5 },
    { day: 'T3', hours: 3.0 },
    { day: 'T4', hours: 5.5 },
    { day: 'T5', hours: 2.0 },
    { day: 'T6', hours: 4.0 },
    { day: 'T7', hours: 6.0 },
    { day: 'CN', hours: 1.5 },
  ],
  subjectPerformance: [
    { subject: 'Lập trình', pct: 88, color: '#6366F1' },
    { subject: 'Toán RR', pct: 72, color: '#F59E0B' },
    { subject: 'AI', pct: 85, color: '#10B981' },
    { subject: 'Web Dev', pct: 92, color: '#06B6D4' },
    { subject: 'Tiếng Anh', pct: 78, color: '#8B5CF6' },
  ],
  // 28-day heatmap (4 weeks × 7 days)
  activityHeatmap: [
    0, 1, 2, 3, 2, 4, 1,
    1, 0, 3, 2, 1, 3, 0,
    2, 3, 4, 1, 2, 4, 2,
    3, 2, 4, 3, 4, 2, 1,
  ],
  completionRate: 65,    // overall task completion %
  attendanceRate: 92,    // class attendance %
  streakDays: 12,        // current study streak
  totalStudyHours: 126,  // this semester
};

// Simple mock API helper
const MockAPI = {
  delay(ms = 800) {
    return new Promise(r => setTimeout(r, ms));
  },
  async login(email, password) {
    await this.delay(1200);
    if (email === 'demo@cmc.edu.vn' && password === '123456') {
      return { success: true, user: MOCK_USER };
    }
    if (email && password) {
      return { success: true, user: { ...MOCK_USER, email } };
    }
    return { success: false, message: 'Email hoặc mật khẩu không đúng.' };
  },
  async resetPassword(email) {
    await this.delay(1000);
    if (email && email.includes('@')) {
      return { success: true, message: 'Link đặt lại mật khẩu đã được gửi đến email của bạn.' };
    }
    return { success: false, message: 'Email không hợp lệ.' };
  },
  async submitGoal(goalData) {
    await this.delay(1500);
    const newRecord = {
      id: MOCK_RECORDS.length + 1,
      title: goalData.title,
      description: goalData.description,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    MOCK_RECORDS.unshift(newRecord);
    return { success: true, record: newRecord };
  },
};
