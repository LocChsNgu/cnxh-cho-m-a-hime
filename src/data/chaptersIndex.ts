import type { ChapterContent, ChapterMeta, ChapterNumber } from '../types/curriculum';

export interface AssessmentItem {
  label: string;
  method: string;
  weight: string;
  scope: string;
}

export const COURSE_INFO = {
  codeLabel: 'CNXHKH',
  fullTitle: 'Chủ nghĩa xã hội khoa học',
  textbook:
    'Bộ Giáo dục và Đào tạo (2021), Giáo trình Chủ nghĩa xã hội khoa học (dùng cho khối không chuyên ngành lý luận chính trị), Nxb. Chính trị quốc gia, Hà Nội.',
  assessments: [
    {
      label: 'Quá trình',
      method: 'Chuyên cần, thảo luận và bài tập nhóm',
      weight: '30%',
      scope: 'Trong suốt học kỳ',
    },
    {
      label: 'Giữa kỳ',
      method: 'Trắc nghiệm',
      weight: '20%',
      scope: 'Chương 1, 2, 3 và 4',
    },
    {
      label: 'Cuối kỳ',
      method: 'Tự luận (được sử dụng tài liệu giấy)',
      weight: '50%',
      scope: 'Toàn bộ 7 chương',
    },
  ] as AssessmentItem[],
};

export const CHAPTERS_META: ChapterMeta[] = [
  {
    number: 1,
    slug: 'chuong-1',
    title: 'Chương 1: Nhập môn Chủ nghĩa xã hội khoa học',
    shortTitle: 'Nhập môn CNXHKH',
    examTag: 'midterm_and_final',
    slideSourceFiles: ['CHUONG 1 - NHẬP MÔN CNXHKH.pdf'],
    summary:
      'Hoàn cảnh lịch sử ra đời, vai trò của C. Mác và Ph. Ăngghen, các giai đoạn phát triển cùng đối tượng, phương pháp và ý nghĩa nghiên cứu CNXHKH.',
    essayCount: 8,
    quizCount: 24,
  },
  {
    number: 2,
    slug: 'chuong-2',
    title: 'Chương 2: Sứ mệnh lịch sử của giai cấp công nhân',
    shortTitle: 'Sứ mệnh lịch sử của GCCN',
    examTag: 'midterm_and_final',
    slideSourceFiles: ['CHUONG 2 SỨ MỆNH LỊCH SỬ CỦA GGCN THÁNG 9 - 2025.pdf'],
    summary:
      'Khái niệm, đặc điểm, nội dung sứ mệnh lịch sử và điều kiện quy định sứ mệnh của giai cấp công nhân thế giới hiện nay cũng như ở Việt Nam.',
    essayCount: 8,
    quizCount: 24,
  },
  {
    number: 3,
    slug: 'chuong-3',
    title: 'Chương 3: Chủ nghĩa xã hội và thời kỳ quá độ lên chủ nghĩa xã hội',
    shortTitle: 'CNXH và thời kỳ quá độ',
    examTag: 'midterm_and_final',
    slideSourceFiles: ['CHUONG 3 CHỦ NGHĨA XÃ HỘI VÀ QUÁ ĐỘ LÊN CNXH THÁNG 9 - 2025.pdf'],
    summary:
      'Điều kiện ra đời và 6 đặc trưng của CNXH, tính tất yếu của thời kỳ quá độ, thực chất quá độ bỏ qua chế độ TBCN và 8 đặc trưng CNXH ở Việt Nam.',
    essayCount: 8,
    quizCount: 24,
  },
  {
    number: 4,
    slug: 'chuong-4',
    title: 'Chương 4: Dân chủ xã hội chủ nghĩa và nhà nước xã hội chủ nghĩa',
    shortTitle: 'Dân chủ XHCN và Nhà nước XHCN',
    examTag: 'midterm_and_final',
    slideSourceFiles: ['CHUONG 4 DÂN CHỦ XHCN VÀ NHÀ NƯỚC XHCN.pdf'],
    summary:
      'Quá trình phát triển của dân chủ, bản chất nền dân chủ XHCN, chức năng nhà nước XHCN, mối quan hệ giữa dân chủ và nhà nước pháp quyền XHCN ở Việt Nam.',
    essayCount: 8,
    quizCount: 24,
  },
  {
    number: 5,
    slug: 'chuong-5',
    title: 'Chương 5: Cơ cấu xã hội - giai cấp và liên minh giai cấp, tầng lớp trong thời kỳ quá độ lên CNXH',
    shortTitle: 'Cơ cấu XH - giai cấp và liên minh',
    examTag: 'final_only',
    slideSourceFiles: ['CHUONG 5 CƠ CẤU XÃ HỘI - GIAI CẤP, TẦNG LỚP TRONG THỜI KỲ QUÁ ĐỘ LÊN CNXH.pdf'],
    summary:
      'Vị trí và quy luật biến đổi cơ cấu xã hội - giai cấp, tính tất yếu chính trị và kinh tế của khối liên minh công - nông - trí thức trong thời kỳ quá độ ở Việt Nam.',
    essayCount: 8,
    quizCount: 24,
  },
  {
    number: 6,
    slug: 'chuong-6',
    title: 'Chương 6: Vấn đề dân tộc và tôn giáo trong thời kỳ quá độ lên CNXH',
    shortTitle: 'Vấn đề dân tộc và tôn giáo',
    examTag: 'final_only',
    slideSourceFiles: ['CHUONG 6 - DÂN TỘC.pdf', 'CHUONG 6 - TÔN GIÁO.pdf'],
    summary:
      'Hai xu hướng khách quan và Cương lĩnh dân tộc của V.I. Lênin; bản chất, nguồn gốc, tính chất tôn giáo cùng đặc điểm, chính sách dân tộc - tôn giáo ở Việt Nam.',
    essayCount: 8,
    quizCount: 24,
  },
  {
    number: 7,
    slug: 'chuong-7',
    title: 'Chương 7: Vấn đề gia đình trong thời kỳ quá độ lên CNXH',
    shortTitle: 'Vấn đề gia đình trong TKQĐ',
    examTag: 'final_only',
    slideSourceFiles: ['CHUONG 7 GIA ĐÌNH.pdf'],
    summary:
      'Khái niệm, vị trí và 4 chức năng cơ bản của gia đình; cơ sở xây dựng gia đình tiến bộ và sự biến đổi của gia đình Việt Nam hiện nay.',
    essayCount: 8,
    quizCount: 24,
  },
];

export const CHAPTER_6_TOPICS = [
  { id: 'all', label: 'Tất cả Chương 6' },
  { id: 'dan_toc', label: 'Phần I: Dân tộc' },
  { id: 'ton_giao', label: 'Phần II: Tôn giáo' },
  { id: 'quan_he_dt_tg', label: 'Phần III: Quan hệ DT & TG' },
] as const;

export function getChapterMeta(chapterNumber: ChapterNumber): ChapterMeta {
  const found = CHAPTERS_META.find((ch) => ch.number === chapterNumber);
  if (!found) {
    throw new Error(`Không tìm thấy thông tin Chương ${chapterNumber}`);
  }
  return found;
}

export async function loadChapterContent(chapterNumber: ChapterNumber): Promise<ChapterContent> {
  switch (chapterNumber) {
    case 1:
      return (await import('./chapters/chapter1')).chapter1Content;
    case 2:
      return (await import('./chapters/chapter2')).chapter2Content;
    case 3:
      return (await import('./chapters/chapter3')).chapter3Content;
    case 4:
      return (await import('./chapters/chapter4')).chapter4Content;
    case 5:
      return (await import('./chapters/chapter5')).chapter5Content;
    case 6:
      return (await import('./chapters/chapter6')).chapter6Content;
    case 7:
      return (await import('./chapters/chapter7')).chapter7Content;
  }
}
