// The Five Body Stress Assessment
// A 25-question diagnostic (5 per body) that produces a stress profile across
// Physical, Energy, Emotional, Mental, and Spiritual bodies, plus a recommended
// starting pillar in the Khí Tâm method.

export type BodyKey = "physical" | "energy" | "emotional" | "mental" | "spiritual";

export interface AssessmentQuestion {
  id: string;
  body: BodyKey;
  text: string;
  textVi: string;
}

// Each question is answered on a 1–5 scale where 5 = highest stress/depletion, 1 = lowest.
export const assessmentQuestions: AssessmentQuestion[] = [
  // Physical Body
  {
    id: "p1",
    body: "physical",
    text: "I feel stiffness, tension, or pain somewhere in my body most days.",
    textVi: "Tôi cảm thấy cứng, căng hoặc đau ở đâu đó trên cơ thể vào hầu hết các ngày.",
  },
  {
    id: "p2",
    body: "physical",
    text: "My sleep leaves me feeling unrested more often than not.",
    textVi: "Giấc ngủ của tôi thường không giúp tôi cảm thấy được nghỉ ngơi đầy đủ.",
  },
  {
    id: "p3",
    body: "physical",
    text: "I notice poor posture or a heavy, imbalanced feeling in my frame.",
    textVi: "Tôi nhận thấy tư thế không tốt hoặc cảm giác nặng nề, mất cân bằng trong cơ thể.",
  },
  {
    id: "p4",
    body: "physical",
    text: "I rely on caffeine, sugar, or stimulants to get through the day.",
    textVi: "Tôi phụ thuộc vào caffeine, đường hoặc chất kích thích để vượt qua một ngày.",
  },
  {
    id: "p5",
    body: "physical",
    text: "My energy crashes noticeably in the afternoon or evening.",
    textVi: "Năng lượng của tôi sụt giảm rõ rệt vào buổi chiều hoặc buổi tối.",
  },
  // Energy Body
  {
    id: "e1",
    body: "energy",
    text: "My breathing feels shallow or restricted rather than deep and easy.",
    textVi: "Hơi thở của tôi cảm thấy nông và bị hạn chế thay vì sâu và dễ dàng.",
  },
  {
    id: "e2",
    body: "energy",
    text: "I feel drained even after simple daily tasks.",
    textVi: "Tôi cảm thấy kiệt sức ngay cả sau những việc đơn giản hằng ngày.",
  },
  {
    id: "e3",
    body: "energy",
    text: "I experience cold hands/feet, low circulation, or a sense of stagnant Khí.",
    textVi: "Tôi bị lạnh tay/chân, tuần hoàn kém, hoặc cảm giác Khí bị trì trệ.",
  },
  {
    id: "e4",
    body: "energy",
    text: "I rarely take intentional pauses to breathe or recharge during the day.",
    textVi: "Tôi hiếm khi chủ động dừng lại để thở hoặc nạp lại năng lượng trong ngày.",
  },
  {
    id: "e5",
    body: "energy",
    text: "My vitality feels inconsistent — high one moment, depleted the next.",
    textVi: "Sinh lực của tôi không ổn định — lúc cao lúc thấp thất thường.",
  },
  // Emotional Body
  {
    id: "em1",
    body: "emotional",
    text: "I hold onto stress or emotion in my body rather than releasing it.",
    textVi: "Tôi giữ căng thẳng hoặc cảm xúc trong cơ thể thay vì giải phóng chúng.",
  },
  {
    id: "em2",
    body: "emotional",
    text: "I feel emotionally reactive, irritable, or on edge more than I'd like.",
    textVi: "Tôi cảm thấy dễ phản ứng cảm xúc, cáu gắt hoặc căng thẳng hơn mức tôi mong muốn.",
  },
  {
    id: "em3",
    body: "emotional",
    text: "I suppress feelings instead of processing or expressing them.",
    textVi: "Tôi kìm nén cảm xúc thay vì xử lý hoặc thể hiện chúng.",
  },
  {
    id: "em4",
    body: "emotional",
    text: "Past emotional experiences still resurface and affect my present mood.",
    textVi: "Những trải nghiệm cảm xúc trong quá khứ vẫn xuất hiện lại và ảnh hưởng đến tâm trạng hiện tại của tôi.",
  },
  {
    id: "em5",
    body: "emotional",
    text: "I find it hard to feel settled, safe, or at ease emotionally.",
    textVi: "Tôi thấy khó để cảm thấy ổn định, an toàn hoặc thoải mái về mặt cảm xúc.",
  },
  // Mental Body
  {
    id: "m1",
    body: "mental",
    text: "My mind loops on the same worries or thoughts repeatedly.",
    textVi: "Tâm trí tôi lặp đi lặp lại những lo lắng hoặc suy nghĩ giống nhau.",
  },
  {
    id: "m2",
    body: "mental",
    text: "I overthink decisions, conversations, or situations after they happen.",
    textVi: "Tôi suy nghĩ quá mức về các quyết định, cuộc trò chuyện hoặc tình huống sau khi chúng đã xảy ra.",
  },
  {
    id: "m3",
    body: "mental",
    text: "My focus and concentration feel scattered rather than clear.",
    textVi: "Sự tập trung và chú ý của tôi cảm thấy rời rạc thay vì rõ ràng.",
  },
  {
    id: "m4",
    body: "mental",
    text: "I carry mental fatigue or 'brain fog' through much of the day.",
    textVi: "Tôi mang theo sự mệt mỏi tinh thần hoặc \"sương mù não\" trong phần lớn thời gian trong ngày.",
  },
  {
    id: "m5",
    body: "mental",
    text: "I judge myself harshly or hold rigid beliefs that create pressure.",
    textVi: "Tôi tự phán xét bản thân gay gắt hoặc giữ những niềm tin cứng nhắc tạo áp lực.",
  },
  // Spiritual Body
  {
    id: "s1",
    body: "spiritual",
    text: "I feel disconnected from a sense of purpose or meaning.",
    textVi: "Tôi cảm thấy mất kết nối với sứ mệnh hoặc ý nghĩa cuộc sống.",
  },
  {
    id: "s2",
    body: "spiritual",
    text: "Moments of joy, bliss, or gratitude feel rare rather than natural.",
    textVi: "Những khoảnh khắc vui vẻ, hạnh phúc hoặc biết ơn cảm thấy hiếm hoi thay vì tự nhiên.",
  },
  {
    id: "s3",
    body: "spiritual",
    text: "I trust my intuition less than I would like to.",
    textVi: "Tôi tin vào trực giác của mình ít hơn mức tôi mong muốn.",
  },
  {
    id: "s4",
    body: "spiritual",
    text: "I feel like I am living someone else's expectations rather than my own path.",
    textVi: "Tôi cảm thấy như đang sống theo kỳ vọng của người khác thay vì con đường của chính mình.",
  },
  {
    id: "s5",
    body: "spiritual",
    text: "I rarely feel a sense of stillness or connection to something greater.",
    textVi: "Tôi hiếm khi cảm thấy sự tĩnh lặng hoặc kết nối với điều gì đó lớn lao hơn.",
  },
];

export interface BodyProfile {
  key: BodyKey;
  name: string;
  nameVi: string;
  lowLabel: string;
  lowLabelVi: string;
  highLabel: string;
  highLabelVi: string;
  interpretationLow: string;
  interpretationLowVi: string;
  interpretationMid: string;
  interpretationMidVi: string;
  interpretationHigh: string;
  interpretationHighVi: string;
  recommendedPillar: string; // PillarId
}

export const bodyProfiles: BodyProfile[] = [
  {
    key: "physical",
    name: "Physical Body",
    nameVi: "Thể Chất",
    lowLabel: "Grounded",
    lowLabelVi: "Vững Chãi",
    highLabel: "Depleted",
    highLabelVi: "Suy Kiệt",
    interpretationLow:
      "Your physical foundation is steady. Tension and fatigue are not running the show — keep tending to structural alignment to stay this way.",
    interpretationLowVi:
      "Nền tảng thể chất của bạn khá vững vàng. Căng thẳng và mệt mỏi không chi phối bạn — hãy tiếp tục chăm sóc sự chỉnh thẳng cấu trúc để duy trì điều này.",
    interpretationMid:
      "Your body is holding some stress. Stiffness and low-grade fatigue are showing up as early signals worth listening to.",
    interpretationMidVi:
      "Cơ thể bạn đang giữ một số căng thẳng. Sự cứng đờ và mệt mỏi nhẹ đang xuất hiện như những tín hiệu sớm đáng lắng nghe.",
    interpretationHigh:
      "Your Physical Body is signaling real depletion. Chronic tension, poor sleep, and low energy are the final crystallization of imbalances that likely began elsewhere.",
    interpretationHighVi:
      "Thể Chất của bạn đang phát tín hiệu suy kiệt thật sự. Căng thẳng mãn tính, giấc ngủ kém và năng lượng thấp là sự kết tinh cuối cùng của những mất cân bằng có thể đã bắt đầu từ nơi khác.",
    recommendedPillar: "connection",
  },
  {
    key: "energy",
    name: "Energy Body",
    nameVi: "Thể Năng Lượng",
    lowLabel: "Flowing",
    lowLabelVi: "Lưu Thông",
    highLabel: "Stagnant",
    highLabelVi: "Trì Trệ",
    interpretationLow:
      "Your Khí is flowing well. Breath and vitality feel accessible — a great base to deepen your practice from.",
    interpretationLowVi:
      "Khí của bạn đang lưu thông tốt. Hơi thở và sinh lực dễ tiếp cận — một nền tảng tuyệt vời để đào sâu thực hành.",
    interpretationMid:
      "Your energy runs inconsistently — strong in bursts, then suddenly drained. Breath work can help even this out.",
    interpretationMidVi:
      "Năng lượng của bạn không ổn định — mạnh mẽ từng đợt rồi đột nhiên cạn kiệt. Thực hành thở có thể giúp cân bằng lại điều này.",
    interpretationHigh:
      "Your Energy Body shows real stagnation. Shallow breath and constant drain suggest your Khí pathways need active, daily attention.",
    interpretationHighVi:
      "Thể Năng Lượng của bạn cho thấy sự trì trệ thật sự. Hơi thở nông và cạn kiệt liên tục cho thấy các kinh mạch Khí cần được chăm sóc chủ động mỗi ngày.",
    recommendedPillar: "neuroelasticity",
  },
  {
    key: "emotional",
    name: "Emotional Body",
    nameVi: "Thể Cảm Xúc",
    lowLabel: "Settled",
    lowLabelVi: "Ổn Định",
    highLabel: "Held Tension",
    highLabelVi: "Tích Tụ Căng Thẳng",
    interpretationLow:
      "You process emotion with relative ease. Feelings move through you rather than lodging in your tissue.",
    interpretationLowVi:
      "Bạn xử lý cảm xúc một cách khá dễ dàng. Cảm xúc đi qua bạn thay vì mắc kẹt trong các mô cơ thể.",
    interpretationMid:
      "Some emotional residue is accumulating. Reactivity and suppressed feeling are asking for a safe outlet.",
    interpretationMidVi:
      "Một số dư chấn cảm xúc đang tích tụ. Sự phản ứng thái quá và cảm xúc bị kìm nén đang cần một lối thoát an toàn.",
    interpretationHigh:
      "Your Emotional Body is carrying significant unprocessed weight. Stress and old feeling are likely stored in your fascia and tissue, waiting to be released.",
    interpretationHighVi:
      "Thể Cảm Xúc của bạn đang mang một gánh nặng chưa được xử lý đáng kể. Căng thẳng và cảm xúc cũ có thể đang được lưu trữ trong cân cơ và mô, chờ được giải phóng.",
    recommendedPillar: "insight",
  },
  {
    key: "mental",
    name: "Mental Body",
    nameVi: "Thể Tâm Trí",
    lowLabel: "Clear",
    lowLabelVi: "Sáng Rõ",
    highLabel: "Looping",
    highLabelVi: "Vòng Lặp",
    interpretationLow:
      "Your mind is relatively quiet and focused. Overthinking isn't running your day-to-day.",
    interpretationLowVi:
      "Tâm trí bạn khá yên tĩnh và tập trung. Suy nghĩ quá mức không chi phối cuộc sống hằng ngày của bạn.",
    interpretationMid:
      "Your thoughts loop more than you'd like, with some mental fog creeping in. A daily audit practice can help you catch it early.",
    interpretationMidVi:
      "Suy nghĩ của bạn lặp lại nhiều hơn mức bạn mong muốn, kèm theo một chút sương mù tinh thần. Thực hành đánh giá hằng ngày có thể giúp bạn nhận ra sớm.",
    interpretationHigh:
      "Your Mental Body shows heavy looping and fatigue. Overthinking and anxious spirals are likely a major source of your energy leak.",
    interpretationHighVi:
      "Thể Tâm Trí của bạn cho thấy vòng lặp nặng nề và mệt mỏi. Suy nghĩ quá mức và những vòng xoáy lo âu có thể là nguồn rò rỉ năng lượng chính của bạn.",
    recommendedPillar: "insight",
  },
  {
    key: "spiritual",
    name: "Spiritual Body",
    nameVi: "Thể Tâm Linh",
    lowLabel: "Aligned",
    lowLabelVi: "Hòa Hợp",
    highLabel: "Disconnected",
    highLabelVi: "Mất Kết Nối",
    interpretationLow:
      "You feel connected to purpose and intuition. This is fertile ground for deepening your sense of direction.",
    interpretationLowVi:
      "Bạn cảm thấy kết nối với sứ mệnh và trực giác của mình. Đây là mảnh đất màu mỡ để đào sâu hơn định hướng cuộc sống.",
    interpretationMid:
      "Your connection to purpose and joy feels intermittent. Small moments of stillness could restore this bridge.",
    interpretationMidVi:
      "Sự kết nối của bạn với sứ mệnh và niềm vui còn chưa liên tục. Những khoảnh khắc tĩnh lặng nhỏ có thể khôi phục lại cầu nối này.",
    interpretationHigh:
      "Your Spiritual Body shows real disconnection. Purpose, intuition, and bliss feel out of reach right now — this pillar can help you reclaim them.",
    interpretationHighVi:
      "Thể Tâm Linh của bạn cho thấy sự mất kết nối thật sự. Sứ mệnh, trực giác và niềm hạnh phúc dường như ngoài tầm với lúc này — trụ cột này có thể giúp bạn tìm lại chúng.",
    recommendedPillar: "purpose",
  },
];

export function scoreLabel(avg: number): "low" | "mid" | "high" {
  if (avg <= 2.2) return "low";
  if (avg <= 3.6) return "mid";
  return "high";
}
