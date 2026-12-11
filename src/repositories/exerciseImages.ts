// Fit Flow — Peta URL aset WebP gerakan bawaan (PBI-2.2).
// Rspeedy/Rspack meng-inline import statis .webp menjadi data URI (base64)
// yang valid sebagai src <image> Lynx. Verifikasi: pnpm run build.
// Dilarang mengganti src dinamis saat set berjalan (AGENTS Stacked WebP Rule);
// modul ini hanya menyediakan URL awal saat mapping dataset.

import push_upStart from "../assets/exercises/push-up-start.webp";
import incline_push_upStart from "../assets/exercises/incline-push-up-start.webp";
import knee_push_upStart from "../assets/exercises/knee-push-up-start.webp";
import dumbbell_floor_pressStart from "../assets/exercises/dumbbell-floor-press-start.webp";
import dumbbell_flyStart from "../assets/exercises/dumbbell-fly-start.webp";
import dumbbell_pulloverStart from "../assets/exercises/dumbbell-pullover-start.webp";
import chair_dipsStart from "../assets/exercises/chair-dips-start.webp";
import bodyweight_squatStart from "../assets/exercises/bodyweight-squat-start.webp";
import goblet_squatStart from "../assets/exercises/goblet-squat-start.webp";
import reverse_lungeStart from "../assets/exercises/reverse-lunge-start.webp";
import bulgarian_split_squatStart from "../assets/exercises/bulgarian-split-squat-start.webp";
import glute_bridgeStart from "../assets/exercises/glute-bridge-start.webp";
import romanian_deadliftStart from "../assets/exercises/romanian-deadlift-start.webp";
import calf_raiseStart from "../assets/exercises/calf-raise-start.webp";
import one_arm_dumbbell_rowStart from "../assets/exercises/one-arm-dumbbell-row-start.webp";
import bent_over_rowStart from "../assets/exercises/bent-over-row-start.webp";
import prone_y_raiseStart from "../assets/exercises/prone-y-raise-start.webp";
import supermanStart from "../assets/exercises/superman-start.webp";
import dumbbell_reverse_flyStart from "../assets/exercises/dumbbell-reverse-fly-start.webp";
import bird_dogStart from "../assets/exercises/bird-dog-start.webp";
import push_upEnd from "../assets/exercises/push-up-end.webp";
import incline_push_upEnd from "../assets/exercises/incline-push-up-end.webp";
import knee_push_upEnd from "../assets/exercises/knee-push-up-end.webp";
import dumbbell_floor_pressEnd from "../assets/exercises/dumbbell-floor-press-end.webp";
import dumbbell_flyEnd from "../assets/exercises/dumbbell-fly-end.webp";
import dumbbell_pulloverEnd from "../assets/exercises/dumbbell-pullover-end.webp";
import chair_dipsEnd from "../assets/exercises/chair-dips-end.webp";
import bodyweight_squatEnd from "../assets/exercises/bodyweight-squat-end.webp";
import goblet_squatEnd from "../assets/exercises/goblet-squat-end.webp";
import reverse_lungeEnd from "../assets/exercises/reverse-lunge-end.webp";
import bulgarian_split_squatEnd from "../assets/exercises/bulgarian-split-squat-end.webp";
import glute_bridgeEnd from "../assets/exercises/glute-bridge-end.webp";
import romanian_deadliftEnd from "../assets/exercises/romanian-deadlift-end.webp";
import calf_raiseEnd from "../assets/exercises/calf-raise-end.webp";
import one_arm_dumbbell_rowEnd from "../assets/exercises/one-arm-dumbbell-row-end.webp";
import bent_over_rowEnd from "../assets/exercises/bent-over-row-end.webp";
import prone_y_raiseEnd from "../assets/exercises/prone-y-raise-end.webp";
import supermanEnd from "../assets/exercises/superman-end.webp";
import dumbbell_reverse_flyEnd from "../assets/exercises/dumbbell-reverse-fly-end.webp";
import bird_dogEnd from "../assets/exercises/bird-dog-end.webp";

export interface ExerciseImagePair {
  start: string;
  end: string;
}

/** Map id -> pasangan URL start/end untuk 20 gerakan bawaan. */
export const BUILTIN_IMAGES: Record<string, ExerciseImagePair> = {
  "push-up": { start: push_upStart, end: push_upEnd },
  "incline-push-up": { start: incline_push_upStart, end: incline_push_upEnd },
  "knee-push-up": { start: knee_push_upStart, end: knee_push_upEnd },
  "dumbbell-floor-press": { start: dumbbell_floor_pressStart, end: dumbbell_floor_pressEnd },
  "dumbbell-fly": { start: dumbbell_flyStart, end: dumbbell_flyEnd },
  "dumbbell-pullover": { start: dumbbell_pulloverStart, end: dumbbell_pulloverEnd },
  "chair-dips": { start: chair_dipsStart, end: chair_dipsEnd },
  "bodyweight-squat": { start: bodyweight_squatStart, end: bodyweight_squatEnd },
  "goblet-squat": { start: goblet_squatStart, end: goblet_squatEnd },
  "reverse-lunge": { start: reverse_lungeStart, end: reverse_lungeEnd },
  "bulgarian-split-squat": { start: bulgarian_split_squatStart, end: bulgarian_split_squatEnd },
  "glute-bridge": { start: glute_bridgeStart, end: glute_bridgeEnd },
  "romanian-deadlift": { start: romanian_deadliftStart, end: romanian_deadliftEnd },
  "calf-raise": { start: calf_raiseStart, end: calf_raiseEnd },
  "one-arm-dumbbell-row": { start: one_arm_dumbbell_rowStart, end: one_arm_dumbbell_rowEnd },
  "bent-over-row": { start: bent_over_rowStart, end: bent_over_rowEnd },
  "prone-y-raise": { start: prone_y_raiseStart, end: prone_y_raiseEnd },
  "superman": { start: supermanStart, end: supermanEnd },
  "dumbbell-reverse-fly": { start: dumbbell_reverse_flyStart, end: dumbbell_reverse_flyEnd },
  "bird-dog": { start: bird_dogStart, end: bird_dogEnd },
};
