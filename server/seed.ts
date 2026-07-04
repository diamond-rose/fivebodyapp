// One-off seed script for FAQs and Offerings (retreats & courses).
// Run with: npx tsx server/seed.ts
import { db } from "./storage";
import { faqs, offerings } from "@shared/schema";

const faqData = [
  {
    topic: "method",
    question: "What is the Khí Tâm Method?",
    questionVi: "Phương Pháp Khí Tâm là gì?",
    answer:
      "The Khí Tâm Method is a self-directed healing practice created by Master Sridevi Tố Hải, working across five interconnected layers of being — Physical, Energy, Emotional, Mental, and Spiritual. It teaches you to notice and resolve stress at its root rather than chasing external fixes.",
    answerVi:
      "Phương Pháp Khí Tâm là một thực hành chữa lành tự định hướng do Master Sridevi Tố Hải sáng lập, hoạt động xuyên suốt năm tầng hiện hữu liên kết với nhau — Thể Chất, Năng Lượng, Cảm Xúc, Tâm Trí và Tâm Linh. Phương pháp này dạy bạn nhận biết và giải quyết căng thẳng tận gốc thay vì tìm kiếm giải pháp bên ngoài.",
    sortOrder: 1,
  },
  {
    topic: "method",
    question: "What are the Five Bodies?",
    questionVi: "Năm Thể là gì?",
    answer:
      "The Five Bodies are the Physical Body (Annamaya), Energy Body (Pranamaya), Emotional Body, Mental Body, and Spiritual Body (Anandamaya) — five layers of experience that constantly influence one another. Stress in one body often shows up as symptoms in another.",
    answerVi:
      "Năm Thể bao gồm Thể Chất (Annamaya), Thể Năng Lượng (Pranamaya), Thể Cảm Xúc, Thể Tâm Trí và Thể Tâm Linh (Anandamaya) — năm tầng trải nghiệm liên tục ảnh hưởng lẫn nhau. Căng thẳng ở một thể thường biểu hiện thành triệu chứng ở một thể khác.",
    sortOrder: 2,
  },
  {
    topic: "practice",
    question: "How much time do I need each day?",
    questionVi: "Tôi cần bao nhiêu thời gian mỗi ngày?",
    answer:
      "The Daily Ritual takes about 15 minutes and is the recommended minimum. Many pillar practices (single postures or breath protocols) take just 3-5 minutes and can be done individually throughout your day.",
    answerVi:
      "Nghi Thức Hằng Ngày mất khoảng 15 phút và là mức tối thiểu được đề xuất. Nhiều thực hành trụ cột (từng tư thế hoặc phép thở riêng lẻ) chỉ mất 3-5 phút và có thể thực hiện riêng lẻ trong ngày.",
    sortOrder: 3,
  },
  {
    topic: "practice",
    question: "Which pillar should I start with?",
    questionVi: "Tôi nên bắt đầu với trụ cột nào?",
    answer:
      "Take the free Five Body Stress Assessment — it identifies which of your five bodies is carrying the most stress right now and recommends the best starting pillar based on your results.",
    answerVi:
      "Hãy làm Bài Đánh Giá Căng Thẳng Năm Thể miễn phí — bài đánh giá sẽ xác định thể nào trong năm thể của bạn đang chịu nhiều căng thẳng nhất và đề xuất trụ cột khởi đầu phù hợp nhất dựa trên kết quả của bạn.",
    sortOrder: 4,
  },
  {
    topic: "retreats",
    question: "Do I need experience to join a retreat?",
    questionVi: "Tôi có cần kinh nghiệm để tham gia khóa tu không?",
    answer:
      "No prior experience is required for any retreat or course listed in the app. Each offering notes its recommended level, and the Khí Tâm method is designed to meet you exactly where you are.",
    answerVi:
      "Không yêu cầu kinh nghiệm trước đó cho bất kỳ khóa tu hoặc khóa học nào trong ứng dụng. Mỗi chương trình đều ghi rõ mức độ được đề xuất, và phương pháp Khí Tâm được thiết kế để phù hợp với đúng nơi bạn đang ở.",
    sortOrder: 5,
  },
  {
    topic: "retreats",
    question: "What is your cancellation policy?",
    questionVi: "Chính sách hủy của bạn là gì?",
    answer:
      "Full refunds are available up to 14 days before a retreat or course start date. Within 14 days, please contact the Khí Tâm Therapy team directly via the Chat with Master area to discuss options.",
    answerVi:
      "Hoàn tiền toàn bộ được áp dụng nếu hủy trước 14 ngày so với ngày bắt đầu khóa tu hoặc khóa học. Trong vòng 14 ngày, vui lòng liên hệ trực tiếp với đội ngũ Khí Tâm Therapy qua mục Trò Chuyện Với Master để thảo luận phương án.",
    sortOrder: 6,
  },
  {
    topic: "account",
    question: "Do I need an account to use the app?",
    questionVi: "Tôi có cần tài khoản để sử dụng ứng dụng không?",
    answer:
      "Most of the app — the pillars, daily ritual, journal, and stress assessment — works without an account. A free profile (created via a one-time email link) unlocks Chat with Master history, retreat bookings, and community Q&A posting.",
    answerVi:
      "Phần lớn ứng dụng — các trụ cột, nghi thức hằng ngày, nhật ký và bài đánh giá căng thẳng — hoạt động mà không cần tài khoản. Hồ sơ miễn phí (tạo qua liên kết email một lần) sẽ mở khóa lịch sử Trò Chuyện Với Master, đặt chỗ khóa tu và đăng câu hỏi trong cộng đồng.",
    sortOrder: 7,
  },
  {
    topic: "account",
    question: "Is my data private?",
    questionVi: "Dữ liệu của tôi có được bảo mật không?",
    answer:
      "Yes. Your journal entries, assessment results, and chat history are stored securely and are only used to personalize your experience within the app. We never sell your data.",
    answerVi:
      "Có. Nhật ký, kết quả đánh giá và lịch sử trò chuyện của bạn được lưu trữ an toàn và chỉ được sử dụng để cá nhân hóa trải nghiệm của bạn trong ứng dụng. Chúng tôi không bao giờ bán dữ liệu của bạn.",
    sortOrder: 8,
  },
];

const offeringData = [
  {
    slug: "grounding-weekend-retreat",
    type: "retreat",
    title: "Grounding Weekend Retreat",
    titleVi: "Khóa Tu Cuối Tuần Định Gốc",
    summary: "A 2-day in-person retreat rebuilding your connection to the Physical and Energy bodies.",
    summaryVi: "Khóa tu trực tiếp 2 ngày giúp tái kết nối Thể Chất và Thể Năng Lượng của bạn.",
    description:
      "Spend a full weekend immersed in the Khí Tâm Method's foundational practices. Through guided posture work, breath protocols, and small-group reflection, you'll leave with a personalized daily practice and a felt sense of what groundedness actually feels like in your body. Includes all meals and materials.",
    descriptionVi:
      "Dành trọn một cuối tuần đắm mình trong các thực hành nền tảng của Phương Pháp Khí Tâm. Thông qua các bài tập tư thế có hướng dẫn, phép thở và chiêm nghiệm nhóm nhỏ, bạn sẽ ra về với một thực hành hằng ngày cá nhân hóa và cảm nhận rõ ràng về sự vững chãi trong cơ thể mình. Bao gồm toàn bộ bữa ăn và tài liệu.",
    location: "Grimsby, England",
    locationVi: "Grimsby, Anh Quốc",
    startDate: "2026-09-12",
    endDate: "2026-09-13",
    durationLabel: "2-Day Retreat",
    durationLabelVi: "Khóa Tu 2 Ngày",
    priceCents: 24000,
    currency: "GBP",
    capacity: 20,
    seatsTaken: 6,
    pillarId: "neuroelasticity",
    highlights: JSON.stringify([
      "9 Khí Tâm movement postures, taught in person",
      "Small group of 20 for individual attention",
      "All meals and a printed practice guide included",
    ]),
    highlightsVi: JSON.stringify([
      "9 tư thế vận động Khí Tâm, hướng dẫn trực tiếp",
      "Nhóm nhỏ 20 người để được quan tâm cá nhân",
      "Bao gồm toàn bộ bữa ăn và sổ tay thực hành in sẵn",
    ]),
  },
  {
    slug: "living-purpose-immersion",
    type: "retreat",
    title: "Living Purpose Immersion",
    titleVi: "Khóa Tu Sống Trọn Sứ Mệnh",
    summary: "A 3-day retreat exploring the Spiritual Body and aligning daily life with purpose.",
    summaryVi: "Khóa tu 3 ngày khám phá Thể Tâm Linh và gắn kết cuộc sống hằng ngày với sứ mệnh.",
    description:
      "This immersion is for those ready to move beyond self-care into self-directed living. Across three days you'll work with Master Sridevi Tố Hải's teachings on purpose, intuition, and mission — using journaling, guided meditation, and one-on-one mentoring sessions to clarify your next chapter.",
    descriptionVi:
      "Khóa tu chuyên sâu này dành cho những ai sẵn sàng vượt ra ngoài việc tự chăm sóc để bước vào cuộc sống tự định hướng. Trong ba ngày, bạn sẽ làm việc với các bài giảng của Master Sridevi Tố Hải về sứ mệnh, trực giác và mục đích sống — thông qua viết nhật ký, thiền có hướng dẫn và các buổi cố vấn riêng để làm rõ chương tiếp theo của cuộc đời bạn.",
    location: "Grimsby, England",
    locationVi: "Grimsby, Anh Quốc",
    startDate: "2026-10-23",
    endDate: "2026-10-25",
    durationLabel: "3-Day Retreat",
    durationLabelVi: "Khóa Tu 3 Ngày",
    priceCents: 42000,
    currency: "GBP",
    capacity: 15,
    seatsTaken: 4,
    pillarId: "purpose",
    highlights: JSON.stringify([
      "One-on-one mentoring session with the facilitation team",
      "Guided meditation and purpose-mapping journaling",
      "Intimate group of 15",
    ]),
    highlightsVi: JSON.stringify([
      "Buổi cố vấn riêng với đội ngũ hướng dẫn",
      "Thiền có hướng dẫn và viết nhật ký định hướng sứ mệnh",
      "Nhóm nhỏ thân mật 15 người",
    ]),
  },
  {
    slug: "self-care-foundation-course",
    type: "course",
    title: "Self-Care Foundation Course",
    titleVi: "Khóa Học Nền Tảng Chăm Sóc Sức Khỏe",
    summary: "A 10-hour structured online course covering the core content of the Khí Tâm Method.",
    summaryVi: "Khóa học trực tuyến có cấu trúc 10 giờ bao gồm nội dung cốt lõi của Phương Pháp Khí Tâm.",
    description:
      "Work through 10 hours of core content at your own pace, covering the Five Body Framework, the 9 Khí Tâm postures, breath protocols, and the daily micro-audit practice. Includes downloadable materials and lifetime access to updates.",
    descriptionVi:
      "Học 10 giờ nội dung cốt lõi theo tốc độ của riêng bạn, bao gồm Khung Năm Thể, 9 tư thế Khí Tâm, các phép thở và thực hành đánh giá nhanh hằng ngày. Bao gồm tài liệu có thể tải xuống và quyền truy cập trọn đời vào các bản cập nhật.",
    location: "Online",
    locationVi: "Trực Tuyến",
    startDate: "",
    endDate: "",
    durationLabel: "6-Week Self-Paced Course",
    durationLabelVi: "Khóa Học Tự Học 6 Tuần",
    priceCents: 9500,
    currency: "GBP",
    capacity: 0,
    seatsTaken: 0,
    pillarId: "awareness",
    highlights: JSON.stringify([
      "10 hours of core video and written content",
      "Self-paced — start anytime",
      "Lifetime access including future updates",
    ]),
    highlightsVi: JSON.stringify([
      "10 giờ nội dung video và văn bản cốt lõi",
      "Tự học theo tốc độ riêng — bắt đầu bất cứ lúc nào",
      "Truy cập trọn đời bao gồm các bản cập nhật trong tương lai",
    ]),
  },
  {
    slug: "neuroelasticity-movement-course",
    type: "course",
    title: "Neuroelasticity Movement Course",
    titleVi: "Khóa Học Vận Động Tính Mềm Dẻo Thần Kinh",
    summary: "A 4-week live online course mastering the 9 Khí Tâm movement postures.",
    summaryVi: "Khóa học trực tuyến trực tiếp 4 tuần để làm chủ 9 tư thế vận động Khí Tâm.",
    description:
      "Join live weekly sessions with a certified Khí Tâm instructor to deepen your practice of the 9 movement postures, with personalized feedback and a supportive small cohort. Recordings provided for every session.",
    descriptionVi:
      "Tham gia các buổi học trực tiếp hằng tuần cùng giảng viên Khí Tâm được chứng nhận để đào sâu thực hành 9 tư thế vận động, với phản hồi cá nhân hóa và một nhóm nhỏ hỗ trợ. Cung cấp bản ghi hình cho mọi buổi học.",
    location: "Online (Live)",
    locationVi: "Trực Tuyến (Trực Tiếp)",
    startDate: "2026-08-04",
    endDate: "2026-08-25",
    durationLabel: "4-Week Live Course",
    durationLabelVi: "Khóa Học Trực Tiếp 4 Tuần",
    priceCents: 18000,
    currency: "GBP",
    capacity: 30,
    seatsTaken: 11,
    pillarId: "neuroelasticity",
    highlights: JSON.stringify([
      "Weekly live sessions with a certified instructor",
      "Personalized posture feedback",
      "Session recordings included",
    ]),
    highlightsVi: JSON.stringify([
      "Buổi học trực tiếp hằng tuần cùng giảng viên được chứng nhận",
      "Phản hồi tư thế cá nhân hóa",
      "Bao gồm bản ghi hình các buổi học",
    ]),
  },
];

async function seed() {
  const existingFaqs = db.select().from(faqs).all();
  if (existingFaqs.length === 0) {
    for (const f of faqData) {
      db.insert(faqs).values(f).run();
    }
    console.log(`Seeded ${faqData.length} FAQs`);
  } else {
    console.log("FAQs already seeded, skipping");
  }

  const existingOfferings = db.select().from(offerings).all();
  if (existingOfferings.length === 0) {
    for (const o of offeringData) {
      db.insert(offerings).values(o).run();
    }
    console.log(`Seeded ${offeringData.length} offerings`);
  } else {
    console.log("Offerings already seeded, skipping");
  }
}

seed().then(() => {
  console.log("Seed complete");
  process.exit(0);
});
