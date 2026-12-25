"use client";

import * as React from "react";
import { Droplets, Target, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SIMULATOR_CHALLENGES, type SimulatorChallenge } from "@/domains/engineering/simulators/challenges";
import { ChallengeRunner } from "./challenge-runner";

/**
 * Guided Active Learning challenges hub (Wave C3): six hands-on tuning
 * challenges (3 electrical + 3 hydraulic) with instant deterministic
 * verification through the canonical solvers. Selection state only — all
 * grading physics lives in the challenges domain.
 */
const DISCIPLINE_SECTIONS = [
  {
    discipline: "electrical" as const,
    titleAr: "تحديات الدوائر الكهربائية",
    icon: Zap,
  },
  {
    discipline: "hydraulic" as const,
    titleAr: "تحديات الدوائر الهيدروليكية",
    icon: Droplets,
  },
];

function ChallengeCard({
  challenge,
  index,
  onOpen,
}: {
  challenge: SimulatorChallenge;
  index: number;
  onOpen: () => void;
}) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="outline">التحدي {index + 1}</Badge>
          <Badge variant="secondary" className="gap-1">
            <Target className="h-3 w-3" aria-hidden="true" />
            {challenge.targets.length} مواصفات
          </Badge>
        </div>
        <CardTitle className="text-lg leading-snug">{challenge.titleAr}</CardTitle>
        <CardDescription className="leading-relaxed">{challenge.briefAr}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <Button onClick={onOpen} className="w-full">
          ابدأ التحدي
        </Button>
      </CardContent>
    </Card>
  );
}

export function ChallengesView() {
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const selected = SIMULATOR_CHALLENGES.find((challenge) => challenge.id === selectedId);

  if (selected) {
    return <ChallengeRunner challenge={selected} onBack={() => setSelectedId(null)} />;
  }

  return (
    <div className="space-y-10">
      <p className="text-sm leading-relaxed text-muted-foreground">
        ستة تحديات توجيهية عملية: اضبط معاملات الدائرة الرقمية حتى تحقق المواصفات المطلوبة —
        والتحقق فوري وحتمي عبر المحاكيات القياسية (لا عشوائية ولا نتائج مزورة). جرّب، اقرأ القياس، ثم
        أعد الضبط حتى تضيء كل المواصفات.
      </p>
      {DISCIPLINE_SECTIONS.map((section) => {
        const challenges = SIMULATOR_CHALLENGES.filter(
          (challenge) => challenge.discipline === section.discipline,
        );
        const Icon = section.icon;
        return (
          <section key={section.discipline} className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <Icon className="h-5 w-5" aria-hidden="true" />
              {section.titleAr}
            </h3>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {challenges.map((challenge, index) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  index={index}
                  onOpen={() => setSelectedId(challenge.id)}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
