/**
 * Domain entry for the interactive hydraulic/PLC training modules (Wave
 * SIM-PLC-ARMY): bilingual lesson data + glossary + pure interactive math.
 */
export {
  COMPONENT_GLOSSARY,
  TRAINING_LESSONS,
  findLesson,
  type GlossaryEntry,
  type InteractiveParam,
  type LessonInteractive,
  type LessonInteractiveKind,
  type TrainingLesson,
} from "./training-data";
export { evaluateLessonInteractive, type InteractiveValue } from "./lesson-math";
