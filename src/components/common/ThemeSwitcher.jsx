import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext.jsx";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import Button from "../ui/Button.jsx";

const icons = { light: Sun, dark: Moon, system: Monitor };

// ছোট একটি বাটন: ক্লিকে light → dark → system ঘোরে
export default function ThemeSwitcher() {
  const { mode, cycleMode } = useTheme();
  const { t } = useLanguage();
  const Icon = icons[mode];
  const label = `${t("common.theme")}: ${t(`theme.${mode}`)}`;
  return (
    <Button variant="ghost" size="icon" onClick={cycleMode} aria-label={label} title={label}>
      <Icon size={18} />
    </Button>
  );
}
