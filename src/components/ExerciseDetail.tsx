import { ArrowLeft, Dumbbell, Play, Target, Clock, AlertTriangle, CheckCircle2, Info, Lightbulb } from "lucide-react";
import { AppShell } from "./AppShell";
import { Button } from "@/components/ui/button";
import { getExerciseInfo } from "@/lib/exercises";
import { useT, useI18n } from "@/lib/i18n";
import { getLocalizedExerciseFields } from "@/lib/exerciseI18n";
import benchPressImg from "@/assets/exercises/bench-press-premium.webp.asset.json";
import inclineDumbbellPressImg from "@/assets/exercises/incline-dumbbell-press-premium.webp.asset.json";
import chestDipImg from "@/assets/exercises/chest-dip-premium.webp.asset.json";
import cableFlyImg from "@/assets/exercises/cable-fly-premium.webp.asset.json";
import machineChestPressImg from "@/assets/exercises/machine-chest-press-premium.webp.asset.json";
import closeGripBenchPressImg from "@/assets/exercises/close-grip-bench-press-premium.webp.asset.json";
import overheadCableTricepsExtensionImg from "@/assets/exercises/overhead-cable-triceps-extension-premium.webp.asset.json";
import cableTricepsPushdownImg from "@/assets/exercises/cable-triceps-pushdown-premium.webp.asset.json";
import skullCrusherImg from "@/assets/exercises/skull-crusher-premium.webp.asset.json";
import benchDipImg from "@/assets/exercises/bench-dip-premium.webp.asset.json";
import barbellCurlImg from "@/assets/exercises/barbell-curl-premium.webp.asset.json";
import inclineDumbbellCurlImg from "@/assets/exercises/incline-dumbbell-curl-premium.webp.asset.json";
import hammerCurlImg from "@/assets/exercises/hammer-curl-premium.webp.asset.json";
import preacherCurlImg from "@/assets/exercises/preacher-curl-premium.webp.asset.json";
import cableCurlImg from "@/assets/exercises/cable-curl-premium.webp.asset.json";
import deadliftImg from "@/assets/exercises/deadlift-premium.webp.asset.json";
import pullUpImg from "@/assets/exercises/pull-up-premium.webp.asset.json";
import barbellRowImg from "@/assets/exercises/barbell-row-premium.webp.asset.json";
import latPulldownImg from "@/assets/exercises/lat-pulldown-premium.webp.asset.json";
import seatedCableRowImg from "@/assets/exercises/seated-cable-row-premium.webp.asset.json";
import overheadPressImg from "@/assets/exercises/overhead-press-premium.webp.asset.json";
import dumbbellLateralRaiseImg from "@/assets/exercises/dumbbell-lateral-raise-premium.webp.asset.json";
import rearDeltFlyImg from "@/assets/exercises/rear-delt-fly-premium.webp.asset.json";
import facePullImg from "@/assets/exercises/face-pull-premium.webp.asset.json";
import arnoldPressImg from "@/assets/exercises/arnold-press-premium.webp.asset.json";
import backSquatImg from "@/assets/exercises/back-squat-premium.webp.asset.json";
import romanianDeadliftImg from "@/assets/exercises/romanian-deadlift-premium.webp.asset.json";
import legPressImg from "@/assets/exercises/leg-press-premium.webp.asset.json";
import bulgarianSplitSquatImg from "@/assets/exercises/bulgarian-split-squat-premium.webp.asset.json";
import standingCalfRaiseImg from "@/assets/exercises/standing-calf-raise-premium.webp.asset.json";

interface Props {
  exerciseName: string;
  onBack: () => void;
  onStart?: () => void;
}

const IMAGES: Record<string, string> = {
  "bench-press": benchPressImg.url,
  "barbell-bench-press": benchPressImg.url,
  "incline-dumbbell-press": inclineDumbbellPressImg.url,
  "chest-dip": chestDipImg.url,
  "cable-fly": cableFlyImg.url,
  "machine-chest-press": machineChestPressImg.url,
  "close-grip-bench-press": closeGripBenchPressImg.url,
  "overhead-cable-triceps-extension": overheadCableTricepsExtensionImg.url,
  "cable-triceps-pushdown": cableTricepsPushdownImg.url,
  "skull-crusher": skullCrusherImg.url,
  "bench-dip": benchDipImg.url,
  "barbell-curl": barbellCurlImg.url,
  "incline-dumbbell-curl": inclineDumbbellCurlImg.url,
  "hammer-curl": hammerCurlImg.url,
  "preacher-curl": preacherCurlImg.url,
  "cable-curl": cableCurlImg.url,
  "deadlift": deadliftImg.url,
  "pull-up": pullUpImg.url,
  "barbell-row": barbellRowImg.url,
  "lat-pulldown": latPulldownImg.url,
  "seated-cable-row": seatedCableRowImg.url,
  "overhead-press": overheadPressImg.url,
  "dumbbell-lateral-raise": dumbbellLateralRaiseImg.url,
  "rear-delt-fly": rearDeltFlyImg.url,
  "face-pull": facePullImg.url,
  "arnold-press": arnoldPressImg.url,
  "back-squat": backSquatImg.url,
  "romanian-deadlift": romanianDeadliftImg.url,
  "leg-press": legPressImg.url,
  "bulgarian-split-squat": bulgarianSplitSquatImg.url,
  "standing-calf-raise": standingCalfRaiseImg.url,
};

const NAME_KEYS: Record<string, string> = {
  "Barbell Bench Press": "ex.barbellBenchPress",
  "Incline Dumbbell Press": "ex.inclineDumbbellPress",
  "Chest Dip": "ex.chestDip",
  "Cable Fly": "ex.cableFly",
  "Machine Chest Press": "ex.machineChestPress",
  "Close-Grip Bench Press": "ex.closeGripBenchPress",
  "Overhead Cable Triceps Extension": "ex.overheadCableTricepsExtension",
  "Cable Triceps Pushdown": "ex.cableTricepsPushdown",
  "Skull Crusher": "ex.skullCrusher",
  "Bench Dip": "ex.benchDip",
  "Barbell Curl": "ex.barbellCurl",
  "Incline Dumbbell Curl": "ex.inclineDumbbellCurl",
  "Hammer Curl": "ex.hammerCurl",
  "Preacher Curl": "ex.preacherCurl",
  "Cable Curl": "ex.cableCurl",
  "Deadlift": "ex.deadlift",
  "Pull-Up": "ex.pullUp",
  "Barbell Row": "ex.barbellRow",
  "Lat Pulldown": "ex.latPulldown",
  "Seated Cable Row": "ex.seatedCableRow",
  "Overhead Press": "ex.overheadPress",
  "Dumbbell Lateral Raise": "ex.dumbbellLateralRaise",
  "Rear Delt Fly": "ex.rearDeltFly",
  "Face Pull": "ex.facePull",
  "Arnold Press": "ex.arnoldPress",
  "Back Squat": "ex.backSquat",
  "Romanian Deadlift": "ex.romanianDeadlift",
  "Leg Press": "ex.legPress",
  "Bulgarian Split Squat": "ex.bulgarianSplitSquat",
  "Standing Calf Raise": "ex.standingCalfRaise",
};

export const ExerciseDetail = ({ exerciseName, onBack, onStart }: Props) => {
  const t = useT();
  const { lang } = useI18n();
  const info = getExerciseInfo(exerciseName);
  const image = IMAGES[info.imageKey] ?? benchPressImg.url;
  const nameKey = NAME_KEYS[info.name];
  const localizedName = nameKey ? t(nameKey) : info.name;
  const l = getLocalizedExerciseFields(info.imageKey, lang);
  const muscles = l?.muscles ?? info.muscles;
  const equipment = l?.equipment ?? info.equipment;
  const difficulty = l?.difficulty ?? info.difficulty;
  const type = l?.type ?? info.type;
  const description = l?.description ?? info.description;
  const setup = l?.setup ?? info.setup;
  const execution = l?.execution ?? info.execution;
  const tips = l?.tips ?? info.tips;
  const mistakes = l?.mistakes ?? info.mistakes;

  return (
    <AppShell
      title={t("exercise.title")}
      subtitle={localizedName}
      left={
        <button
          onClick={onBack}
          aria-label={t("common.back")}
          className="p-2 -ml-2 text-muted-foreground hover:text-foreground transition-base"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      }
    >
      <div className="pt-5 pb-8 space-y-8 animate-fade-in">
        {/* Hero card: artwork on top, wording underneath */}
        <div className="premium-surface rounded-3xl bg-gradient-dark border border-border overflow-hidden shadow-card">
          <div className="artwork-stage aspect-[4/3] flex items-center justify-center px-6 pt-6 pb-2">
            <img
              src={image}
              alt={info.name}
              className="w-full h-full object-contain drop-shadow-lg"
              width={900}
              height={900}
              decoding="async"
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <div className="px-5 pt-4 pb-5 border-t border-border/70">
            <div className="flex items-center gap-2 text-[11px] font-bold text-primary uppercase tracking-[0.2em]">
              <Dumbbell className="w-3.5 h-3.5" /> {type}
            </div>
            <h1 className="mt-2 text-[34px] font-display tracking-tight leading-tight">{localizedName}</h1>
            <div className="mt-3 flex flex-wrap gap-2">
              {muscles.map((m) => (
                <span
                  key={m}
                  className="inline-flex items-center px-3 py-1.5 rounded-full bg-primary/15 text-primary text-xs font-semibold"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard icon={<Dumbbell className="w-4 h-4" />} label={t("exercise.equipment")} value={equipment} />
          <StatCard icon={<Target className="w-4 h-4" />} label={t("exercise.level")} value={difficulty} />
          <StatCard icon={<Clock className="w-4 h-4" />} label={t("exercise.focus")} value={type} />
        </div>

        {/* Info sections */}
        <div className="space-y-4">
          <InfoSection icon={<Info className="w-4 h-4" />} title={t("exercise.overview")} text={description} />
          <InfoSection icon={<CheckCircle2 className="w-4 h-4" />} title={t("exercise.setup")} text={setup} />
          <InfoSection icon={<Target className="w-4 h-4" />} title={t("exercise.execution")} text={execution} />
          <InfoSection icon={<Lightbulb className="w-4 h-4" />} title={t("exercise.tips")} text={tips} />
          <InfoSection icon={<AlertTriangle className="w-4 h-4" />} title={t("exercise.mistakes")} text={mistakes} variant="warning" />
        </div>

        {/* CTA */}
        {onStart && (
          <Button
            onClick={onStart}
            className="w-full h-14 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 font-extrabold text-base shadow-glow"
          >
            <Play className="w-4 h-4 mr-2 fill-current" /> {t("exercise.start")}
          </Button>
        )}
      </div>
    </AppShell>
  );
};

const StatCard = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="premium-surface rounded-2xl bg-card border border-border p-4 text-center shadow-card">
    <div className="w-9 h-9 mx-auto rounded-xl bg-primary/10 flex items-center justify-center text-primary">
      {icon}
    </div>
    <p className="mt-2 text-sm font-bold leading-tight">{value}</p>
    <p className="mt-1 text-[11px] text-muted-foreground uppercase tracking-wider">{label}</p>
  </div>
);

const InfoSection = ({
  icon,
  title,
  text,
  variant = "default",
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  variant?: "default" | "warning";
}) => (
  <div className="premium-surface rounded-2xl bg-card border border-border p-5 shadow-card">
    <div className="flex items-center gap-2.5">
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${variant === "warning" ? "bg-warning/15 text-warning" : "bg-primary/10 text-primary"}`}>
        {icon}
      </div>
      <h3 className="font-bold text-base tracking-tight">{title}</h3>
    </div>
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
  </div>
);
