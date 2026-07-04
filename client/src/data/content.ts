// Core content model for the Five Body Healing App
// Sourced from Khí Tâm Therapy® curriculum materials:
// - Giáo Trình Khí Tâm Chuyển Động Để Chữa Lành (Movement Curriculum)
// - Khí Tâm Self-Care Foundation Course (10-Hour Core Content)
// - Danh Mục Thuật Ngữ KhiTamTherapy® Toàn Cầu (Terminology & Brand Registry)
// Founded by Master Sridevi Tố Hải

export type PillarId =
  | "awareness"
  | "connection"
  | "insight"
  | "purpose"
  | "neuroelasticity";

export interface Pillar {
  id: PillarId;
  order: number;
  name: string;
  vietnameseName: string;
  tagline: string;
  taglineVi: string;
  description: string;
  descriptionVi: string;
  colorVar: string; // maps to a chart color token
  icon: string; // lucide icon name
}

export const pillars: Pillar[] = [
  {
    id: "awareness",
    order: 1,
    name: "Five Body Awareness",
    vietnameseName: "Nhận Thức Năm Thể",
    tagline: "Know your five layers of existence",
    taglineVi: "Thấu hiểu năm tầng hiện hữu của bạn",
    description:
      "Health is not merely the absence of physical pain — it is the harmonious alignment of five distinct layers of existence: Physical, Energy, Emotional, Mental, and Spiritual. This pillar teaches you to see your whole self clearly.",
    descriptionVi:
      "Sức khỏe không đơn thuần là không có đau đớn thể chất — đó là sự hài hòa giữa năm tầng hiện hữu riêng biệt: Thể Chất, Năng Lượng, Cảm Xúc, Tâm Trí và Tâm Linh. Trụ cột này giúp bạn nhìn thấy rõ ràng toàn bộ con người mình.",
    colorVar: "chart-1",
    icon: "Eye",
  },
  {
    id: "connection",
    order: 2,
    name: "Five Body Connection",
    vietnameseName: "Kết Nối Năm Thể",
    tagline: "Align structure, breath, and energy as one",
    taglineVi: "Hợp nhất cấu trúc, hơi thở và năng lượng",
    description:
      "The body is anchored by three structural blocks — Skull, Ribcage, and Pelvis — connected by a dynamic spinal wave, myofascial lines, and the meridian and chakra systems. Connection means restoring the communication between structure and energy.",
    descriptionVi:
      "Cơ thể được neo giữ bởi ba khối cấu trúc — Hộp Sọ, Lồng Ngực và Khung Chậu — được kết nối bằng một làn sóng cột sống linh động, các đường cân cơ, cùng hệ kinh mạch và luân xa. Kết nối nghĩa là khôi phục lại sự giao tiếp giữa cấu trúc và năng lượng.",
    colorVar: "chart-2",
    icon: "Link2",
  },
  {
    id: "insight",
    order: 3,
    name: "The Insight",
    vietnameseName: "Tuệ Giác",
    tagline: "See where your energy truly goes",
    taglineVi: "Nhìn rõ năng lượng của bạn thực sự đi đâu",
    description:
      "Aging, fatigue, and tissue degradation happen when energy leaks from the upper bodies — through overthinking, looping anxiety, and repressed emotion. Insight is the practice of auditing your own energy honestly, every day.",
    descriptionVi:
      "Lão hóa, mệt mỏi và thoái hóa mô xảy ra khi năng lượng bị rò rỉ từ các thể cao hơn — qua suy nghĩ quá mức, lo âu lặp đi lặp lại, và cảm xúc bị dồn nén. Tuệ Giác là thực hành tự đánh giá năng lượng của chính mình một cách trung thực, mỗi ngày.",
    colorVar: "chart-3",
    icon: "Sparkles",
  },
  {
    id: "purpose",
    order: 4,
    name: "Living Purpose",
    vietnameseName: "Sống Trọn Sứ Mệnh",
    tagline: "Move from self-care to self-direction",
    taglineVi: "Chuyển từ chăm sóc bản thân sang tự dẫn dắt chính mình",
    description:
      "True healing begins when you stop looking for external fixes and start plugging the energy leaks within your own boundary. This pillar is about becoming an active, self-directed steward of your own life force — aligned with the Spiritual Body (Anandamaya) and its bliss, intuition, and universal purpose.",
    descriptionVi:
      "Sự chữa lành thật sự bắt đầu khi bạn ngừng tìm kiếm giải pháp bên ngoài và bắt đầu bịt kín những chỗ rò rỉ năng lượng trong chính ranh giới của mình. Trụ cột này là hành trình trở thành người chủ động, tự dẫn dắt nguồn sinh lực của chính mình — hòa hợp với Thể Tâm Linh (Anandamaya) cùng niềm hạnh phúc, trực giác và sứ mệnh vũ trụ của nó.",
    colorVar: "chart-4",
    icon: "Compass",
  },
  {
    id: "neuroelasticity",
    order: 5,
    name: "Neuroelasticity",
    vietnameseName: "Tính Mềm Dẻo Thần Kinh",
    tagline: "Retrain unconscious movement into conscious living",
    taglineVi: "Tái huấn luyện chuyển động vô thức thành lối sống tỉnh thức",
    description:
      "The brain's neuroplasticity allows us to rewire unconscious movement habits into Mindful Living — from how a child learns to crawl, to how we sit, breathe, and walk each day. Through the 9 Khí Tâm Movement Postures and daily ritual, you reshape the nervous system itself.",
    descriptionVi:
      "Tính mềm dẻo thần kinh của não bộ cho phép chúng ta tái lập trình các thói quen vận động vô thức thành Lối Sống Tỉnh Thức — từ cách một đứa trẻ học bò, đến cách chúng ta ngồi, thở và đi lại mỗi ngày. Thông qua 9 Tư Thế Vận Động Khí Tâm và nghi thức hằng ngày, bạn định hình lại chính hệ thần kinh của mình.",
    colorVar: "chart-5",
    icon: "Waves",
  },
];

// ---------- Five Bodies Framework (used in Awareness pillar) ----------
export interface Body {
  key: string;
  sanskritName: string;
  name: string;
  vietnameseName: string;
  description: string;
  descriptionVi: string;
}

export const fiveBodies: Body[] = [
  {
    key: "physical",
    sanskritName: "Annamaya",
    name: "Physical Body",
    vietnameseName: "Thể Chất",
    description:
      "The dense structural outpost of flesh, bones, and organs. It expresses the physical symptoms of deep-seated imbalances — a stiff lower back is often the final crystallization of a blockage that began elsewhere.",
    descriptionVi:
      "Lớp cấu trúc đậm đặc gồm da thịt, xương và các cơ quan nội tạng. Thể này biểu hiện các triệu chứng thể chất của những mất cân bằng sâu xa — một lưng dưới cứng đờ thường là kết tinh cuối cùng của một sự tắc nghẽn bắt đầu từ nơi khác.",
  },
  {
    key: "energy",
    sanskritName: "Pranamaya",
    name: "Energy Body",
    vietnameseName: "Thể Năng Lượng",
    description:
      "The network of vital life force (Khí / Prana), breath, and energetic pathways (Nadis) that animate the physical form.",
    descriptionVi:
      "Mạng lưới sinh lực (Khí / Prana), hơi thở và các kinh mạch năng lượng (Nadis) làm cho hình hài thể chất trở nên sống động.",
  },
  {
    key: "emotional",
    sanskritName: "Manomaya",
    name: "Emotional Body",
    vietnameseName: "Thể Cảm Xúc",
    description:
      "The repository of reactions, unprocessed feelings, and cellular memory — where stress and trauma are stored in fascia and tissue.",
    descriptionVi:
      "Kho lưu trữ các phản ứng, cảm xúc chưa được xử lý và ký ức tế bào — nơi căng thẳng và tổn thương được lưu giữ trong cân cơ và mô.",
  },
  {
    key: "mental",
    sanskritName: "Vijnanamaya",
    name: "Mental Body",
    vietnameseName: "Thể Tâm Trí",
    description:
      "The architect of perception, deep conditioning, ego, and belief structures — the source of overthinking and looping anxiety.",
    descriptionVi:
      "Kiến trúc sư của nhận thức, những khuôn mẫu ăn sâu, bản ngã và hệ thống niềm tin — nguồn gốc của suy nghĩ quá mức và lo âu lặp đi lặp lại.",
  },
  {
    key: "spiritual",
    sanskritName: "Anandamaya",
    name: "Spiritual Body",
    vietnameseName: "Thể Tâm Linh",
    description:
      "The spark of pure bliss, intuition, connection, and alignment with universal purpose.",
    descriptionVi:
      "Tia sáng của niềm hạnh phúc thuần khiết, trực giác, sự kết nối và hòa hợp với sứ mệnh vũ trụ.",
  },
];

// ---------- Three Structural Blocks (used in Connection pillar) ----------
export interface StructuralBlock {
  key: string;
  name: string;
  vietnameseName: string;
  description: string;
  descriptionVi: string;
}

export const structuralBlocks: StructuralBlock[] = [
  {
    key: "skull",
    name: "The Skull Block",
    vietnameseName: "Khối Hộp Sọ",
    description: "Houses the brain and central nervous system control centers.",
    descriptionVi: "Chứa đựng não bộ và các trung tâm điều khiển của hệ thần kinh trung ương.",
  },
  {
    key: "ribcage",
    name: "The Ribcage Block",
    vietnameseName: "Khối Lồng Ngực",
    description: "Safeguards the heart, lungs, and the emotional/cardiac plexuses.",
    descriptionVi: "Bảo vệ tim, phổi và các đám rối thần kinh cảm xúc/tim mạch.",
  },
  {
    key: "pelvis",
    name: "The Pelvic Block",
    vietnameseName: "Khối Khung Chậu",
    description:
      "The ultimate root foundation of physical power, balance, and reproductive/elimination energy.",
    descriptionVi:
      "Nền tảng gốc rễ của sức mạnh thể chất, sự cân bằng và năng lượng sinh sản/bài tiết.",
  },
];

// ---------- The 9 Khí Tâm Movement Postures (Thức 1–9) ----------
export interface Posture {
  order: number;
  key: string;
  name: string;
  vietnameseName: string;
  focusArea: string;
  focusAreaVi: string;
  chakra: string;
  chakraVi: string;
  meridian: string;
  meridianVi: string;
  description: string;
  descriptionVi: string;
  durationMinutes: number;
}

export const postures: Posture[] = [
  {
    order: 1,
    key: "thuc-1",
    name: "Rooting the Ground",
    vietnameseName: "Định Gốc Tiếp Địa",
    focusArea: "Ankle & Foot Joints",
    focusAreaVi: "Khớp Cổ Chân & Bàn Chân",
    chakra: "Chakra 1 · Muladhara — Stability, survival",
    chakraVi: "Luân Xa 1 · Muladhara — Ổn định, sinh tồn",
    meridian: "Kidney & Bladder Meridians",
    meridianVi: "Kinh Thận & Bàng Quang",
    description:
      "Flex, extend, and invert the ankle within a safe range of motion, following the posterior superficial fascia line. Grounding builds the foundation for everything above.",
    descriptionVi:
      "Gập, duỗi và xoay cổ chân trong phạm vi chuyển động an toàn, theo đường cân cơ nông phía sau. Việc tiếp đất xây nền tảng cho mọi thứ phía trên.",
    durationMinutes: 3,
  },
  {
    order: 2,
    key: "thuc-2",
    name: "Flexible Power Axis",
    vietnameseName: "Trục Lực Linh Hoạt",
    focusArea: "Knee Joint",
    focusAreaVi: "Khớp Gối",
    chakra: "Chakra 1–2 transition",
    chakraVi: "Chuyển tiếp Luân Xa 1–2",
    meridian: "Gait cycle coordination",
    meridianVi: "Phối hợp chu kỳ dáng đi",
    description:
      "Hinge-joint flexion and extension. Transforms fear and stiffness held at the knee into an adaptive flow of energy through the gait cycle.",
    descriptionVi:
      "Gập và duỗi khớp bản lề. Chuyển hóa nỗi sợ hãi và sự cứng đờ tích tụ ở đầu gối thành dòng năng lượng thích ứng xuyên suốt chu kỳ dáng đi.",
    durationMinutes: 3,
  },
  {
    order: 3,
    key: "thuc-3",
    name: "Root of Strength",
    vietnameseName: "Bản Nguyên Sức Mạnh",
    focusArea: "Hip & Pelvic Region",
    focusAreaVi: "Vùng Hông & Khung Chậu",
    chakra: "Chakra 2 · Svadhisthana — Emotion, creativity",
    chakraVi: "Luân Xa 2 · Svadhisthana — Cảm xúc, sáng tạo",
    meridian: "Liver & Gallbladder Meridians",
    meridianVi: "Kinh Gan & Túi Mật",
    description:
      "Multi-directional ball-and-socket range of motion. Releases the psoas — the muscle where the body stores stress — restoring creative and emotional flow.",
    descriptionVi:
      "Chuyển động đa hướng của khớp chỏm cầu. Giải phóng cơ thắt lưng chậu (psoas) — nơi cơ thể lưu trữ căng thẳng — khôi phục dòng chảy sáng tạo và cảm xúc.",
    durationMinutes: 4,
  },
  {
    order: 4,
    key: "thuc-4",
    name: "Life-Bearing Axis",
    vietnameseName: "Trục Đỡ Sinh Mệnh",
    focusArea: "Lumbar Spine",
    focusAreaVi: "Cột Sống Thắt Lưng",
    chakra: "Chakra 3 · Manipura — Personal power, will",
    chakraVi: "Luân Xa 3 · Manipura — Sức mạnh cá nhân, ý chí",
    meridian: "Spleen & Stomach Meridians",
    meridianVi: "Kinh Tỳ & Vị",
    description:
      "Protective flexion, extension, and lateral movement of the lumbar spine, safeguarding the discs while building ergonomic strength and personal will.",
    descriptionVi:
      "Gập, duỗi và di chuyển sang bên một cách bảo vệ cột sống thắt lưng, giữ an toàn cho đĩa đệm trong khi xây dựng sức mạnh công thái học và ý chí cá nhân.",
    durationMinutes: 4,
  },
  {
    order: 5,
    key: "thuc-5",
    name: "Central Sea of Energy",
    vietnameseName: "Khí Hải Trung Tâm",
    focusArea: "Abdomen & Diaphragm",
    focusAreaVi: "Bụng & Cơ Hoành",
    chakra: "Upper–lower energy exchange",
    chakraVi: "Trao đổi năng lượng thượng–hạ",
    meridian: "Vagus nerve activation",
    meridianVi: "Kích hoạt dây thần kinh phế vị",
    description:
      "Diaphragmatic breath mechanics that activate the vagus nerve, stimulating the parasympathetic nervous system and bridging upper and lower body energy.",
    descriptionVi:
      "Cơ chế thở bằng cơ hoành kích hoạt dây thần kinh phế vị, kích thích hệ thần kinh phó giao cảm và kết nối năng lượng giữa phần trên và phần dưới cơ thể.",
    durationMinutes: 3,
  },
  {
    order: 6,
    key: "thuc-6",
    name: "Opening the Heart",
    vietnameseName: "Mở Cửa Trái Tim",
    focusArea: "Thoracic Spine & Ribcage",
    focusAreaVi: "Cột Sống Ngực & Lồng Ngực",
    chakra: "Chakra 4 · Anahata — Love, compassion",
    chakraVi: "Luân Xa 4 · Anahata — Tình yêu, lòng từ bi",
    meridian: "Heart & Lung Meridians",
    meridianVi: "Kinh Tâm & Phế",
    description:
      "Rotation and extension of the thoracic spine, releasing the intercostal muscles and expanding lung capacity to open the heart center.",
    descriptionVi:
      "Xoay và duỗi cột sống ngực, giải phóng các cơ liên sườn và mở rộng dung tích phổi để khai mở trung tâm trái tim.",
    durationMinutes: 4,
  },
  {
    order: 7,
    key: "thuc-7",
    name: "Releasing Action",
    vietnameseName: "Giải Phóng Hành Động",
    focusArea: "Shoulder Complex & Arms",
    focusAreaVi: "Phức Hợp Vai & Cánh Tay",
    chakra: "Energy of giving and receiving",
    chakraVi: "Năng lượng của cho và nhận",
    meridian: "Large Intestine, Small Intestine, Triple Burner Meridians",
    meridianVi: "Kinh Đại Trường, Tiểu Trường, Tam Tiêu",
    description:
      "Full multi-directional range of motion through the shoulder complex and Arm Lines — the energy of receiving and giving in every gesture and interaction.",
    descriptionVi:
      "Biên độ chuyển động đa hướng đầy đủ qua phức hợp vai và các đường cân cánh tay — năng lượng của việc nhận và cho trong mỗi cử chỉ và tương tác.",
    durationMinutes: 4,
  },
  {
    order: 8,
    key: "thuc-8",
    name: "Nerve Crossroads",
    vietnameseName: "Trục Giao Thoa Thần Kinh",
    focusArea: "Cervical Spine",
    focusAreaVi: "Cột Sống Cổ",
    chakra: "Chakra 5 · Vishuddha — Throat, communication, thyroid",
    chakraVi: "Luân Xa 5 · Vishuddha — Cổ họng, giao tiếp, tuyến giáp",
    meridian: "Neck meridian pathways",
    meridianVi: "Các đường kinh mạch vùng cổ",
    description:
      "Flexion, extension, rotation, and lateral movement of the neck, applying ergonomic correction for tech-neck and opening the throat center of communication.",
    descriptionVi:
      "Gập, duỗi, xoay và di chuyển sang bên vùng cổ, áp dụng hiệu chỉnh công thái học cho hội chứng cổ công nghệ và khai mở trung tâm giao tiếp nơi cổ họng.",
    durationMinutes: 3,
  },
  {
    order: 9,
    key: "thuc-9",
    name: "Centering & Convergence",
    vietnameseName: "Định Tâm Hội Tụ",
    focusArea: "Crown & Whole-Body Axis",
    focusAreaVi: "Đỉnh Đầu & Trục Toàn Thân",
    chakra: "Chakra 6 & 7 · Ajna & Sahasrara — Awareness, wisdom, spirit",
    chakraVi: "Luân Xa 6 & 7 · Ajna & Sahasrara — Nhận thức, trí tuệ, tinh thần",
    meridian: "Full gait cycle integration",
    meridianVi: "Tích hợp toàn bộ chu kỳ dáng đi",
    description:
      "Integration of the complete gait cycle into one absolute central axis — the full release of movement energy, and the culmination of the nine postures.",
    descriptionVi:
      "Tích hợp toàn bộ chu kỳ dáng đi thành một trục trung tâm tuyệt đối — sự giải phóng trọn vẹn năng lượng chuyển động, và là đỉnh điểm của chín tư thế.",
    durationMinutes: 5,
  },
];

// ---------- Breath Protocols (used in Neuroelasticity + Insight) ----------
export interface BreathProtocol {
  key: string;
  name: string;
  vietnameseName: string;
  purpose: string;
  purposeVi: string;
  steps: string[];
  stepsVi: string[];
  durationMinutes: number;
}

export const breathProtocols: BreathProtocol[] = [
  {
    key: "purifying-breath",
    name: "The Purifying Breath",
    vietnameseName: "Phép Thở Thanh Lọc",
    purpose:
      "Expels stagnant residual air and metabolic waste from the base of the lungs while purging toxic emotional residue.",
    purposeVi:
      "Đẩy khí trệ và chất thải chuyển hóa ra khỏi đáy phổi, đồng thời thanh lọc những dư chấn cảm xúc độc hại.",
    steps: [
      "Sit or stand tall with the three structural blocks (skull, ribcage, pelvis) stacked in alignment.",
      "Inhale slowly and fully through the nose, expanding the belly and lower ribs.",
      "Exhale forcefully and completely through the mouth, drawing the navel toward the spine to empty the base of the lungs.",
      "Pause briefly in the emptiness before the next inhale. Repeat for 8–10 rounds.",
    ],
    stepsVi: [
      "Ngồi hoặc đứng thẳng với ba khối cấu trúc (hộp sọ, lồng ngực, khung chậu) xếp thẳng hàng.",
      "Hít vào chậm và đầy đủ qua mũi, mở rộng bụng và phần sườn dưới.",
      "Thở ra mạnh và hoàn toàn qua miệng, kéo rốn về phía cột sống để làm rỗng đáy phổi.",
      "Dừng lại một chút trong khoảng trống trước khi hít vào lần tiếp theo. Lặp lại 8–10 vòng.",
    ],
    durationMinutes: 4,
  },
  {
    key: "balancing-breath",
    name: "The Balancing Breath",
    vietnameseName: "Phép Thở Cân Bằng",
    purpose:
      "Synchronizes the left and right nostrils to balance the autonomic nervous system, moving you from fight-or-flight into rest-and-repair.",
    purposeVi:
      "Đồng bộ hóa lỗ mũi trái và phải để cân bằng hệ thần kinh tự chủ, đưa bạn từ trạng thái chiến-hay-chạy sang trạng thái nghỉ ngơi-phục hồi.",
    steps: [
      "Sit comfortably with a tall spine. Rest the left hand on the knee.",
      "Use the right thumb to close the right nostril; inhale slowly through the left.",
      "Close the left nostril with the ring finger, release the right, and exhale through the right.",
      "Inhale through the right, then switch and exhale through the left. This is one full round.",
      "Continue for 5–8 rounds, keeping the breath smooth and unforced.",
    ],
    stepsVi: [
      "Ngồi thoải mái với cột sống thẳng. Đặt tay trái lên đầu gối.",
      "Dùng ngón cái phải bịt lỗ mũi phải; hít vào chậm qua lỗ mũi trái.",
      "Bịt lỗ mũi trái bằng ngón áp út, thả lỗ mũi phải ra và thở ra qua lỗ mũi phải.",
      "Hít vào qua lỗ mũi phải, sau đó đổi bên và thở ra qua lỗ mũi trái. Đây là một vòng hoàn chỉnh.",
      "Tiếp tục trong 5–8 vòng, giữ hơi thở mượt mà và không gắng sức.",
    ],
    durationMinutes: 5,
  },
  {
    key: "spinal-decompression",
    name: "Khí Tâm Spinal Decompression Sequence",
    vietnameseName: "Chuỗi Giải Nén Cột Sống Khí Tâm",
    purpose:
      "Axial extension combined with targeted breath awareness to space the vertebrae, open the neural foramina, soothe the sympathetic nervous system, and rehydrate the discs.",
    purposeVi:
      "Kéo giãn theo trục kết hợp với nhận thức hơi thở có định hướng để tạo khoảng cách giữa các đốt sống, mở rộng lỗ liên hợp thần kinh, làm dịu hệ thần kinh giao cảm và tái cấp nước cho đĩa đệm.",
    steps: [
      "Establish the Triangle Principle: a stable, balanced tripod base through the feet or sitting bones.",
      "On an inhale, lengthen the crown of the head toward the ceiling, creating gentle traction through the spine.",
      "Hold the extension for 3–4 breath cycles, feeling space open between each vertebra.",
      "Release slowly on an exhale, letting the spine settle into its natural four curves.",
    ],
    stepsVi: [
      "Thiết lập Nguyên Lý Tam Giác: một nền tảng ba chân ổn định và cân bằng qua bàn chân hoặc xương ngồi.",
      "Khi hít vào, kéo dài đỉnh đầu hướng lên trần nhà, tạo lực kéo nhẹ nhàng dọc theo cột sống.",
      "Giữ tư thế kéo giãn trong 3–4 chu kỳ thở, cảm nhận khoảng trống mở ra giữa từng đốt sống.",
      "Thả lỏng từ từ khi thở ra, để cột sống ổn định trở lại bốn đường cong tự nhiên của nó.",
    ],
    durationMinutes: 5,
  },
];

// ---------- The 5-Body Micro-Audit (Insight pillar diagnostic) ----------
export interface AuditDimension {
  key: "physicalScore" | "energyScore" | "emotionalScore" | "mentalScore" | "spiritualScore";
  label: string;
  labelVi: string;
  prompt: string;
  promptVi: string;
}

export const auditDimensions: AuditDimension[] = [
  {
    key: "physicalScore",
    label: "Physical Body",
    labelVi: "Thể Chất",
    prompt: "Scan your body for tension right now. How much physical ease do you feel?",
    promptVi: "Quét cơ thể để tìm căng thẳng ngay lúc này. Bạn cảm thấy thoải mái thể chất đến mức nào?",
  },
  {
    key: "energyScore",
    label: "Energy Body",
    labelVi: "Thể Năng Lượng",
    prompt: "Assess your breath depth. How much vitality and Khí do you sense flowing?",
    promptVi: "Đánh giá độ sâu hơi thở của bạn. Bạn cảm nhận được bao nhiêu sinh lực và Khí đang lưu chuyển?",
  },
  {
    key: "emotionalScore",
    label: "Emotional Body",
    labelVi: "Thể Cảm Xúc",
    prompt: "Isolate your current emotional tone. How settled and clear does it feel?",
    promptVi: "Xác định trạng thái cảm xúc hiện tại của bạn. Nó cảm thấy ổn định và rõ ràng đến mức nào?",
  },
  {
    key: "mentalScore",
    label: "Mental Body",
    labelVi: "Thể Tâm Trí",
    prompt: "Observe your dominant mental loops. How quiet and focused is your mind?",
    promptVi: "Quan sát những vòng lặp suy nghĩ chiếm ưu thế. Tâm trí bạn yên tĩnh và tập trung đến mức nào?",
  },
  {
    key: "spiritualScore",
    label: "Spiritual Body",
    labelVi: "Thể Tâm Linh",
    prompt: "Rate your connection to personal joy and purpose in this moment.",
    promptVi: "Đánh giá sự kết nối của bạn với niềm vui cá nhân và sứ mệnh trong khoảnh khắc này.",
  },
];

// ---------- The 15-Minute Daily Ritual (integrates all pillars) ----------
export interface RitualStep {
  minuteRange: string;
  minuteRangeVi: string;
  title: string;
  titleVi: string;
  description: string;
  descriptionVi: string;
  pillarId: PillarId;
}

export const dailyRitual: RitualStep[] = [
  {
    minuteRange: "1–3 min",
    minuteRangeVi: "1–3 phút",
    title: "5-Body Micro-Audit & Grounding",
    titleVi: "Đánh Giá Nhanh Năm Thể & Tiếp Đất",
    description: "A quick diagnostic scan across all five bodies, followed by grounding through Thức 1.",
    descriptionVi: "Một lượt quét chẩn đoán nhanh qua cả năm thể, tiếp theo là tiếp đất qua Thức 1.",
    pillarId: "awareness",
  },
  {
    minuteRange: "4–8 min",
    minuteRangeVi: "4–8 phút",
    title: "Spinal Decompression & Alignment",
    titleVi: "Giải Nén Cột Sống & Chỉnh Thẳng",
    description: "Structural alignment corrections using the Triangle Principle and axial extension.",
    descriptionVi: "Hiệu chỉnh cấu trúc sử dụng Nguyên Lý Tam Giác và kéo giãn theo trục.",
    pillarId: "connection",
  },
  {
    minuteRange: "9–12 min",
    minuteRangeVi: "9–12 phút",
    title: "Targeted Khí Tâm Breath Protocol",
    titleVi: "Phép Thở Khí Tâm Có Định Hướng",
    description: "Purifying or Balancing Breath to regulate energy and calm the nervous system.",
    descriptionVi: "Phép Thở Thanh Lọc hoặc Cân Bằng để điều hòa năng lượng và làm dịu hệ thần kinh.",
    pillarId: "neuroelasticity",
  },
  {
    minuteRange: "13–15 min",
    minuteRangeVi: "13–15 phút",
    title: "Stillness & Integration",
    titleVi: "Tĩnh Lặng & Hợp Nhất",
    description: "Sit in silence to lock the restored energy into the cellular blueprint — connecting to purpose.",
    descriptionVi: "Ngồi im lặng để khóa năng lượng đã phục hồi vào bản đồ tế bào — kết nối với sứ mệnh.",
    pillarId: "purpose",
  },
];

// ---------- Founder ----------
export const founder = {
  name: "Master Sridevi Tố Hải",
  credentials: "Visionary in Complementary & Alternative Medicine (CAM), 13+ years of clinical expertise",
  credentialsVi: "Nhà tiên phong trong Y Học Bổ Sung & Thay Thế (CAM), hơn 13 năm kinh nghiệm lâm sàng",
  quote:
    "True healing begins when you stop looking for external fixes and start plugging the energy leaks within your own boundary.",
  quoteVi:
    "Sự chữa lành thật sự bắt đầu khi bạn ngừng tìm kiếm giải pháp bên ngoài và bắt đầu bịt kín những chỗ rò rỉ năng lượng trong chính ranh giới của mình.",
  bio:
    "Master Sridevi Tố Hải bridges ancient Eastern energetic wisdom — Khí (life force), meridians, and chakras — with modern biomechanics and anatomy. The Khí Tâm method equips individuals and practitioners with self-directed tools to decode the body, master structural alignment, conserve vital life force, and secure sustainable longevity.",
  bioVi:
    "Master Sridevi Tố Hải kết nối trí tuệ năng lượng cổ xưa phương Đông — Khí (sinh lực), kinh mạch và luân xa — với cơ sinh học và giải phẫu học hiện đại. Phương pháp Khí Tâm trang bị cho cá nhân và người thực hành những công cụ tự dẫn dắt để giải mã cơ thể, làm chủ sự chỉnh thẳng cấu trúc, bảo tồn sinh lực và đảm bảo tuổi thọ bền vững.",
};

export const methodName = {
  full: "The Five-Body Healing Method",
  vietnamese: "Phương pháp chữa lành Năm thể con người",
  slogan: "Khí Tâm — The Art of Blissful Living",
  vietnameseSlogan: "Khí Tâm - Nghệ thuật sống hạnh phúc trọn vẹn",
};
