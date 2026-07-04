import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";

export function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage();
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      data-testid="button-language-toggle"
      aria-label={`Switch to ${language === "en" ? "Vietnamese" : "English"}`}
      className="font-medium tracking-wide"
    >
      {language === "en" ? "VI" : "EN"}
    </Button>
  );
}
