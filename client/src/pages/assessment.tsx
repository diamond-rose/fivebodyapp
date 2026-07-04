import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import {
  ClipboardList,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Download,
  Share2,
  RotateCcw,
} from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";
import { pillars } from "@/data/content";
import {
  assessmentQuestions,
  bodyProfiles,
  scoreLabel,
  type BodyKey,
} from "@/data/assessment";
import type { InsertStressAssessment } from "@shared/schema";

type Step = "intro" | "quiz" | "contact" | "results";

const bodyOrder: BodyKey[] = ["physical", "energy", "emotional", "mental", "spiritual"];

export default function Assessment() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);

  const question = assessmentQuestions[current];
  const totalQuestions = assessmentQuestions.length;
  const answeredCount = Object.keys(answers).length;

  const scores = useMemo(() => {
    const result: Record<BodyKey, number> = {
      physical: 0,
      energy: 0,
      emotional: 0,
      mental: 0,
      spiritual: 0,
    };
    for (const body of bodyOrder) {
      const qs = assessmentQuestions.filter((q) => q.body === body);
      const sum = qs.reduce((acc, q) => acc + (answers[q.id] ?? 0), 0);
      const avg = qs.length > 0 ? sum / qs.length : 0;
      // convert 1-5 avg to a 0-100 stress score
      result[body] = Math.round(((avg - 1) / 4) * 100);
    }
    return result;
  }, [answers]);

  const overallScore = useMemo(() => {
    const vals = Object.values(scores);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [scores]);

  const submitAssessment = useMutation({
    mutationFn: async () => {
      const payload: InsertStressAssessment = {
        name,
        email,
        physicalScore: scores.physical,
        energyScore: scores.energy,
        emotionalScore: scores.emotional,
        mentalScore: scores.mental,
        spiritualScore: scores.spiritual,
        overallScore,
        answers: JSON.stringify(answers),
        createdAt: new Date().toISOString(),
      };
      return apiRequest("POST", "/api/stress-assessments", payload);
    },
    onSuccess: () => {
      setSaved(true);
      setStep("results");
    },
    onError: () => {
      // Still show results even if save fails — don't block the user's experience
      setStep("results");
    },
  });

  const handleAnswer = (value: number) => {
    setAnswers((prev) => ({ ...prev, [question.id]: value }));
    if (current < totalQuestions - 1) {
      setTimeout(() => setCurrent((c) => c + 1), 150);
    } else {
      setTimeout(() => setStep("contact"), 200);
    }
  };

  const goBack = () => {
    if (current > 0) setCurrent((c) => c - 1);
  };

  const handleContactSubmit = (skip: boolean) => {
    if (skip) {
      setName("");
      setEmail("");
    }
    submitAssessment.mutate();
  };

  const restart = () => {
    setStep("intro");
    setCurrent(0);
    setAnswers({});
    setName("");
    setEmail("");
    setSaved(false);
  };

  const radarData = bodyOrder.map((key) => {
    const profile = bodyProfiles.find((b) => b.key === key)!;
    return {
      body: language === "en" ? profile.name.replace(" Body", "") : profile.nameVi,
      score: scores[key],
    };
  });

  const strongestConcern = useMemo(() => {
    return bodyOrder.reduce((max, key) => (scores[key] > scores[max] ? key : max), bodyOrder[0]);
  }, [scores]);

  const recommendedProfile = bodyProfiles.find((b) => b.key === strongestConcern)!;
  const recommendedPillar = pillars.find((p) => p.id === recommendedProfile.recommendedPillar);

  const shareText =
    language === "en"
      ? `I just took the Five Body Stress Assessment from the Khí Tâm Method — my overall score was ${overallScore}/100. Take yours to see where your energy is leaking.`
      : `Tôi vừa hoàn thành Bài Đánh Giá Căng Thẳng Năm Thể từ Phương Pháp Khí Tâm — điểm tổng thể của tôi là ${overallScore}/100. Hãy làm bài đánh giá của bạn để biết năng lượng đang rò rỉ ở đâu.`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
        return;
      } catch {
        // fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      toast({ title: language === "en" ? "Copied to clipboard" : "Đã sao chép" });
    } catch {
      // no-op
    }
  };

  const handleDownload = () => {
    const lines = [
      language === "en" ? "FIVE BODY STRESS ASSESSMENT" : "BÀI ĐÁNH GIÁ CĂNG THẲNG NĂM THỂ",
      "Khí Tâm Method",
      "",
      `${language === "en" ? "Overall Score" : "Điểm Tổng Thể"}: ${overallScore}/100`,
      "",
      ...bodyOrder.map((key) => {
        const p = bodyProfiles.find((b) => b.key === key)!;
        const label = language === "en" ? p.name : p.nameVi;
        return `${label}: ${scores[key]}/100`;
      }),
      "",
      language === "en" ? "Recommended starting pillar:" : "Trụ cột khởi đầu được đề xuất:",
      recommendedPillar ? (language === "en" ? recommendedPillar.name : recommendedPillar.vietnameseName) : "",
      "",
      new Date().toLocaleDateString(),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "five-body-stress-assessment.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <ClipboardList className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {language === "en" ? "Five Body Stress Assessment" : "Bài Đánh Giá Căng Thẳng Năm Thể"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "en"
              ? "A 25-question diagnostic across your five bodies."
              : "Bài chẩn đoán 25 câu hỏi trên cả năm thể của bạn."}
          </p>
        </div>
      </div>

      {step === "intro" && (
        <Card className="border-card-border p-6">
          <p className="text-sm leading-relaxed text-muted-foreground" data-testid="text-assessment-intro">
            {language === "en"
              ? "This assessment measures stress and depletion across your Physical, Energy, Emotional, Mental, and Spiritual bodies. Answer honestly — there are no right or wrong answers. In about 5 minutes, you'll receive a personalized stress profile and a recommended starting pillar in the Khí Tâm method."
              : "Bài đánh giá này đo lường mức độ căng thẳng và suy kiệt trên các Thể Chất, Năng Lượng, Cảm Xúc, Tâm Trí và Tâm Linh của bạn. Hãy trả lời trung thực — không có câu trả lời đúng hay sai. Trong khoảng 5 phút, bạn sẽ nhận được một hồ sơ căng thẳng cá nhân hóa và một trụ cột khởi đầu được đề xuất trong phương pháp Khí Tâm."}
          </p>
          <div className="mt-5 grid grid-cols-5 gap-2">
            {bodyOrder.map((key) => {
              const p = bodyProfiles.find((b) => b.key === key)!;
              return (
                <div key={key} className="rounded-md border border-card-border bg-accent/30 px-2 py-2 text-center">
                  <p className="text-[10px] font-medium leading-tight">
                    {language === "en" ? p.name.replace(" Body", "") : p.nameVi}
                  </p>
                </div>
              );
            })}
          </div>
          <Button
            className="mt-6 w-full"
            size="sm"
            onClick={() => setStep("quiz")}
            data-testid="button-start-assessment"
          >
            {language === "en" ? "Begin Assessment" : "Bắt Đầu Đánh Giá"}
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </Card>
      )}

      {step === "quiz" && question && (
        <div>
          <div className="mb-4 flex items-center gap-3">
            <Progress value={(answeredCount / totalQuestions) * 100} className="h-1.5 flex-1" />
            <span className="text-xs text-muted-foreground font-mono shrink-0" data-testid="text-question-progress">
              {current + 1}/{totalQuestions}
            </span>
          </div>
          <Card className="border-card-border p-6">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {language === "en"
                ? bodyProfiles.find((b) => b.key === question.body)!.name
                : bodyProfiles.find((b) => b.key === question.body)!.nameVi}
            </p>
            <p className="text-sm font-medium leading-relaxed" data-testid="text-question">
              {language === "en" ? question.text : question.textVi}
            </p>
            <div className="mt-6 grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((val) => (
                <button
                  key={val}
                  onClick={() => handleAnswer(val)}
                  data-testid={`button-answer-${val}`}
                  className={`flex h-11 items-center justify-center rounded-md border text-sm font-medium transition-colors hover-elevate active-elevate-2 ${
                    answers[question.id] === val
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-card-border bg-card"
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
              <span>{language === "en" ? "Strongly disagree" : "Hoàn toàn không đồng ý"}</span>
              <span>{language === "en" ? "Strongly agree" : "Hoàn toàn đồng ý"}</span>
            </div>
          </Card>
          {current > 0 && (
            <Button variant="ghost" size="sm" className="mt-3" onClick={goBack} data-testid="button-previous-question">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              {language === "en" ? "Previous" : "Câu trước"}
            </Button>
          )}
        </div>
      )}

      {step === "contact" && (
        <Card className="border-card-border p-6">
          <Sparkles className="h-5 w-5 text-primary" />
          <h2 className="mt-3 text-sm font-semibold" data-testid="text-contact-heading">
            {language === "en" ? "Your results are ready" : "Kết quả của bạn đã sẵn sàng"}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            {language === "en"
              ? "Optionally leave your name and email if you'd like Khí Tâm Therapy to follow up with personalized guidance. Or skip straight to your results."
              : "Nếu muốn, hãy để lại tên và email nếu bạn muốn Khí Tâm Therapy liên hệ với hướng dẫn cá nhân hóa. Hoặc bỏ qua để xem kết quả ngay."}
          </p>
          <div className="mt-4 space-y-3">
            <Input
              placeholder={language === "en" ? "Name (optional)" : "Họ tên (không bắt buộc)"}
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-testid="input-contact-name"
            />
            <Input
              type="email"
              placeholder={language === "en" ? "Email (optional)" : "Email (không bắt buộc)"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              data-testid="input-contact-email"
            />
          </div>
          <div className="mt-5 flex gap-2">
            <Button
              size="sm"
              className="flex-1"
              onClick={() => handleContactSubmit(false)}
              disabled={submitAssessment.isPending}
              data-testid="button-see-results"
            >
              {language === "en" ? "See My Results" : "Xem Kết Quả"}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleContactSubmit(true)}
              disabled={submitAssessment.isPending}
              data-testid="button-skip-contact"
            >
              {language === "en" ? "Skip" : "Bỏ Qua"}
            </Button>
          </div>
        </Card>
      )}

      {step === "results" && (
        <div className="space-y-6" data-testid="section-results">
          <Card className="border-card-border p-6 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {language === "en" ? "Overall Stress Score" : "Điểm Căng Thẳng Tổng Thể"}
            </p>
            <p className="mt-1 font-serif text-3xl font-semibold text-primary" data-testid="text-overall-score">
              {overallScore}
              <span className="text-base text-muted-foreground">/100</span>
            </p>
            {saved && (
              <p className="mt-1 text-[10px] text-muted-foreground">
                {language === "en" ? "Your results have been saved." : "Kết quả của bạn đã được lưu lại."}
              </p>
            )}
          </Card>

          <Card className="border-card-border p-4">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="70%">
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="body" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Stress"
                    dataKey="score"
                    stroke="hsl(var(--chart-3))"
                    fill="hsl(var(--chart-3))"
                    fillOpacity={0.35}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="space-y-3">
            {bodyOrder.map((key) => {
              const profile = bodyProfiles.find((b) => b.key === key)!;
              const score = scores[key];
              const label = scoreLabel(score / 20 + 1);
              const interpretation =
                label === "low"
                  ? language === "en"
                    ? profile.interpretationLow
                    : profile.interpretationLowVi
                  : label === "mid"
                  ? language === "en"
                    ? profile.interpretationMid
                    : profile.interpretationMidVi
                  : language === "en"
                  ? profile.interpretationHigh
                  : profile.interpretationHighVi;
              return (
                <Card key={key} className="border-card-border p-4" data-testid={`card-body-result-${key}`}>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold">
                      {language === "en" ? profile.name : profile.nameVi}
                    </h3>
                    <span className="text-xs font-mono text-muted-foreground">{score}/100</span>
                  </div>
                  <Progress value={score} className="mt-2 h-1.5" />
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{interpretation}</p>
                </Card>
              );
            })}
          </div>

          {recommendedPillar && (
            <Card className="border-card-border bg-accent/40 p-5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {language === "en" ? "Recommended Starting Pillar" : "Trụ Cột Khởi Đầu Được Đề Xuất"}
              </p>
              <h3 className="mt-1 font-serif text-base font-semibold" data-testid="text-recommended-pillar">
                {language === "en" ? recommendedPillar.name : recommendedPillar.vietnameseName}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {language === "en" ? recommendedPillar.description : recommendedPillar.descriptionVi}
              </p>
              <Button asChild size="sm" className="mt-4" data-testid="button-explore-recommended-pillar">
                <Link href={`/pillar/${recommendedPillar.id}`}>
                  {language === "en" ? "Explore This Pillar" : "Khám Phá Trụ Cột Này"}
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </Card>
          )}

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={handleDownload} data-testid="button-download-results">
              <Download className="mr-1.5 h-3.5 w-3.5" />
              {language === "en" ? "Download" : "Tải Xuống"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleShare} data-testid="button-share-results">
              <Share2 className="mr-1.5 h-3.5 w-3.5" />
              {language === "en" ? "Share" : "Chia Sẻ"}
            </Button>
            <Button variant="ghost" size="sm" onClick={restart} data-testid="button-retake-assessment">
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              {language === "en" ? "Retake" : "Làm Lại"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
