import {
  Archive,
  ArrowLeftRight,
  Bell,
  Briefcase,
  Calendar,
  CalendarClock,
  ChartColumn,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudUpload,
  Coffee,
  Download,
  Eye,
  EyeOff,
  FileCheck,
  History,
  House,
  ImagePlus,
  Info,
  Lock,
  type LucideIcon,
  Mail,
  Menu,
  Moon,
  Palette,
  Pause,
  Pencil,
  Play,
  Plus,
  PoundSterling,
  Settings,
  Shield,
  Square,
  Target,
  Timer,
  Trash2,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  User,
  X,
  Zap,
} from 'lucide-react-native';
import { type ColorValue, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

/** One semantic icon name → a 2px-stroke line icon. */
export const ICONS = {
  home: House,
  analytics: ChartColumn,
  history: History,
  compare: ArrowLeftRight,
  settings: Settings,
  play: Play,
  stop: Square,
  pause: Pause,
  coffee: Coffee,
  add: Plus,
  briefcase: Briefcase,
  clock: Clock,
  calendar: Calendar,
  calendarClock: CalendarClock,
  money: PoundSterling,
  up: TrendingUp,
  down: TrendingDown,
  chevronRight: ChevronRight,
  back: ChevronLeft,
  edit: Pencil,
  trash: Trash2,
  archive: Archive,
  check: Check,
  close: X,
  timer: Timer,
  bolt: Zap,
  person: User,
  cloud: CloudUpload,
  bell: Bell,
  palette: Palette,
  download: Download,
  lock: Lock,
  info: Info,
  warning: TriangleAlert,
  email: Mail,
  eye: Eye,
  'eye-off': EyeOff,
  fileCheck: FileCheck,
  menu: Menu,
  shield: Shield,
  moon: Moon,
  target: Target,
  image: ImagePlus,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 24, color, strokeWidth = 2 }: { name: IconName; size?: number; color?: ColorValue; strokeWidth?: number }) {
  const t = useTheme();
  const Glyph = ICONS[name];
  // Decorative: the button or row around it carries the accessible label.
  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Glyph size={size} color={(color ?? t.colors.text) as string} strokeWidth={strokeWidth} absoluteStrokeWidth={size < 20} />
    </View>
  );
}
