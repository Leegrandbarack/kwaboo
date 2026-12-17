import { LearningPath } from "@/components/learn/LearningPath";
import { LearnSummary } from "@/components/learn/LearnSummary";
import { useTabScreenPadding } from "@/lib/screen";

export default function Learn() {
  return <LearningPath header={<LearnSummary />} contentContainerStyle={useTabScreenPadding()} />;
}
