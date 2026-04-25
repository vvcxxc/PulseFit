-- ============================================================
-- seed-upsert.sql  (runs on every startup)
-- Phase 1A: exercises  |  Phase 1B: substitution rules  |  Phase 1C: workout templates
-- ============================================================

-- -------------------------------------------------------
-- 1A. Exercises (existing 8 + new 25 = 33 total in upsert)
-- -------------------------------------------------------
insert into exercises (
  name, slug, movement_pattern,
  primary_muscles_json, secondary_muscles_json,
  required_equipment_json, optional_equipment_json, supported_weight_systems_json,
  difficulty_level, training_goals_json, contraindications_json,
  default_rep_range, default_set_range, default_rest_seconds, default_interval_strategy,
  supports_progression, instruction_summary, status
) values

-- === existing 8 exercises ===

('Incline Push Up', 'incline-push-up', 'horizontal_push',
 json_array('chest'), json_array('triceps','front_delts'),
 json_array('bodyweight'), json_array('bench'), json_array('bodyweight'),
 'beginner', json_array('muscle_gain','maintenance','fat_loss'), json_array(),
 '10-15','3-4',60,'rest_only',1,
 'Hands on a bench or stable surface, keep body tight, and press smoothly.','active'),

('Reverse Lunge', 'reverse-lunge', 'knee_dominant',
 json_array('quads','glutes'), json_array('core'),
 json_array('bodyweight'), json_array('dumbbell'), json_array('bodyweight','fixed_weight'),
 'beginner', json_array('maintenance','fat_loss','muscle_gain'), json_array(),
 '8-12','3-4',60,'rest_only',1,
 'Step back under control, keep front foot stable, and drive up through the front leg.','active'),

('Dead Bug', 'dead-bug', 'core',
 json_array('core'), json_array(),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'beginner', json_array('maintenance','fat_loss','endurance'), json_array(),
 '10-16','2-4',45,'rest_only',0,
 'Keep lower back down and move opposite arm and leg slowly.','active'),

('Dumbbell Floor Press', 'dumbbell-floor-press', 'horizontal_push',
 json_array('chest'), json_array('triceps','front_delts'),
 json_array('dumbbell'), json_array(), json_array('fixed_weight'),
 'beginner', json_array('muscle_gain','maintenance'), json_array('shoulder_issue'),
 '8-12','3-4',75,'rest_only',1,
 'Press from the floor with elbows stopping lightly on the ground each rep.','active'),

('Bent Over Dumbbell Row', 'bent-over-dumbbell-row', 'horizontal_pull',
 json_array('back'), json_array('biceps','rear_delts'),
 json_array('dumbbell'), json_array(), json_array('fixed_weight'),
 'beginner', json_array('muscle_gain','maintenance'), json_array('low_back_issue'),
 '8-12','3-4',60,'rest_only',1,
 'Hinge at the hips, brace hard, and row elbows back without shrugging.','active'),

('Goblet Squat', 'goblet-squat', 'knee_dominant',
 json_array('quads','glutes'), json_array('core'),
 json_array('dumbbell'), json_array(), json_array('fixed_weight'),
 'beginner', json_array('muscle_gain','maintenance','fat_loss'), json_array(),
 '8-12','3-4',60,'rest_only',1,
 'Hold the dumbbell close to the chest and squat with the torso tall.','active'),

('Pike Push Up', 'pike-push-up', 'vertical_push',
 json_array('shoulders'), json_array('triceps'),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'novice', json_array('muscle_gain','maintenance'), json_array('shoulder_issue'),
 '6-12','3-4',60,'rest_only',1,
 'Keep hips high and lower the head between the hands with control.','active'),

('Dumbbell Front Raise', 'dumbbell-front-raise', 'shoulder_isolation',
 json_array('shoulders'), json_array(),
 json_array('dumbbell'), json_array(), json_array('fixed_weight'),
 'beginner', json_array('muscle_gain','maintenance'), json_array('shoulder_issue'),
 '10-15','2-4',45,'rest_only',1,
 'Raise the dumbbells under control to about shoulder height without swinging.','active'),

-- === NEW: hip_hinge x3 ===

('Dumbbell Romanian Deadlift', 'dumbbell-romanian-deadlift', 'hip_hinge',
 json_array('hamstrings','glutes'), json_array('back','core'),
 json_array('dumbbell'), json_array(), json_array('fixed_weight'),
 'novice', json_array('muscle_gain','maintenance','fat_loss'), json_array('low_back_issue'),
 '8-12','3-4',75,'rest_only',1,
 'Push hips back with soft knees, keep dumbbells close to legs, squeeze glutes to stand.','active'),

('Good Morning', 'good-morning', 'hip_hinge',
 json_array('hamstrings','back'), json_array('glutes','core'),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'beginner', json_array('maintenance','fat_loss','endurance'), json_array('low_back_issue'),
 '10-15','3-4',60,'rest_only',1,
 'Hinge at the hips with hands behind head, keep spine neutral, and return upright.','active'),

('Dumbbell Stiff Leg Deadlift', 'dumbbell-stiff-leg-deadlift', 'hip_hinge',
 json_array('hamstrings','glutes'), json_array('back'),
 json_array('dumbbell'), json_array(), json_array('fixed_weight'),
 'novice', json_array('muscle_gain','maintenance'), json_array('low_back_issue'),
 '8-12','3-4',75,'rest_only',1,
 'Keep legs nearly straight, hinge forward, and feel the stretch in the hamstrings.','active'),

-- === NEW: single_leg x4 ===

('Bulgarian Split Squat', 'bulgarian-split-squat', 'single_leg',
 json_array('quads','glutes'), json_array('core'),
 json_array('bodyweight'), json_array('dumbbell','bench'), json_array('bodyweight','fixed_weight'),
 'novice', json_array('muscle_gain','maintenance','fat_loss'), json_array('knee_issue'),
 '8-12','3-4',75,'rest_only',1,
 'Rear foot elevated on bench, lower straight down, keep front shin vertical.','active'),

('Dumbbell Step Up', 'dumbbell-step-up', 'single_leg',
 json_array('quads','glutes'), json_array('core'),
 json_array('dumbbell'), json_array('bench'), json_array('fixed_weight'),
 'novice', json_array('muscle_gain','maintenance','fat_loss'), json_array('knee_issue'),
 '8-12','3-4',60,'rest_only',1,
 'Step onto the bench driving through the heel, control the descent.','active'),

('Single Leg Romanian Deadlift', 'single-leg-rdl', 'single_leg',
 json_array('hamstrings','glutes'), json_array('core'),
 json_array('bodyweight'), json_array('dumbbell'), json_array('bodyweight','fixed_weight'),
 'novice', json_array('muscle_gain','maintenance'), json_array('low_back_issue'),
 '8-10','3-4',60,'rest_only',1,
 'Hinge on one leg while extending the other behind, keep hips level.','active'),

('Goblet Reverse Lunge', 'goblet-reverse-lunge', 'single_leg',
 json_array('quads','glutes'), json_array('core'),
 json_array('dumbbell'), json_array(), json_array('fixed_weight'),
 'beginner', json_array('muscle_gain','maintenance','fat_loss'), json_array(),
 '8-12','3-4',60,'rest_only',1,
 'Hold dumbbell at chest, step back into a lunge, and drive up with front leg.','active'),

-- === NEW: vertical_pull x2 ===

('Inverted Row', 'inverted-row', 'vertical_pull',
 json_array('back'), json_array('biceps','rear_delts'),
 json_array('bodyweight'), json_array('pullup_bar'), json_array('bodyweight'),
 'beginner', json_array('muscle_gain','maintenance','fat_loss'), json_array(),
 '8-15','3-4',60,'rest_only',1,
 'Hang under a bar at waist height, pull chest to bar with tight core.','active'),

('Chin Up', 'chin-up', 'vertical_pull',
 json_array('back','biceps'), json_array(),
 json_array('pullup_bar'), json_array(), json_array('bodyweight'),
 'intermediate', json_array('muscle_gain','maintenance'), json_array(),
 '5-10','3-4',90,'rest_only',1,
 'Grip the bar underhand shoulder-width, pull chin over the bar from a dead hang.','active'),

-- === NEW: cardio x4 ===

('Jump Rope', 'jump-rope', 'cardio',
 json_array('cardio_system'), json_array('calves','shoulders'),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'beginner', json_array('fat_loss','endurance','maintenance'), json_array('knee_issue'),
 'time_based','1',0,'manual_continue',0,
 'Jump with soft knees and wrist-driven rope rotation at a steady rhythm.','active'),

('Jumping Jacks', 'jumping-jacks', 'cardio',
 json_array('cardio_system'), json_array('legs','shoulders'),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'beginner', json_array('fat_loss','endurance','maintenance'), json_array(),
 'time_based','1',0,'manual_continue',0,
 'Jump feet apart while raising arms, return and repeat at a brisk pace.','active'),

('Mountain Climbers', 'mountain-climbers', 'cardio',
 json_array('cardio_system','core'), json_array('shoulders'),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'beginner', json_array('fat_loss','endurance','maintenance'), json_array(),
 'time_based','1',0,'manual_continue',0,
 'In plank position, drive knees toward chest alternately at a fast pace.','active'),

('High Knees', 'high-knees', 'cardio',
 json_array('cardio_system'), json_array('core','quads'),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'beginner', json_array('fat_loss','endurance','maintenance'), json_array('knee_issue'),
 'time_based','1',0,'manual_continue',0,
 'Run in place lifting knees above hip level, pump arms, stay light on feet.','active'),

-- === NEW: glute_isolation x3 ===

('Glute Bridge', 'glute-bridge', 'glute_isolation',
 json_array('glutes'), json_array('hamstrings','core'),
 json_array('bodyweight'), json_array('dumbbell'), json_array('bodyweight','fixed_weight'),
 'beginner', json_array('muscle_gain','maintenance','fat_loss'), json_array(),
 '12-20','3-4',45,'rest_only',1,
 'Lie face up, drive hips toward ceiling squeezing glutes at the top.','active'),

('Dumbbell Hip Thrust', 'dumbbell-hip-thrust', 'glute_isolation',
 json_array('glutes'), json_array('hamstrings'),
 json_array('dumbbell'), json_array('bench'), json_array('fixed_weight'),
 'novice', json_array('muscle_gain','maintenance'), json_array(),
 '10-15','3-4',60,'rest_only',1,
 'Back on bench, dumbbell on hips, thrust up and squeeze glutes at lockout.','active'),

('Single Leg Glute Bridge', 'single-leg-glute-bridge', 'glute_isolation',
 json_array('glutes'), json_array('hamstrings','core'),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'beginner', json_array('muscle_gain','maintenance','fat_loss'), json_array(),
 '10-15','3-4',45,'rest_only',1,
 'Same as glute bridge but one leg extended; squeeze hard at the top.','active'),

-- === NEW: arm_isolation x3 ===

('Dumbbell Bicep Curl', 'dumbbell-bicep-curl', 'arm_isolation',
 json_array('biceps'), json_array(),
 json_array('dumbbell'), json_array(), json_array('fixed_weight'),
 'beginner', json_array('muscle_gain','maintenance'), json_array(),
 '10-15','3-4',45,'rest_only',1,
 'Curl with elbows pinned to sides, squeeze at the top, lower under control.','active'),

('Dumbbell Tricep Extension', 'dumbbell-tricep-extension', 'arm_isolation',
 json_array('triceps'), json_array(),
 json_array('dumbbell'), json_array(), json_array('fixed_weight'),
 'beginner', json_array('muscle_gain','maintenance'), json_array('elbow_issue'),
 '10-15','3-4',45,'rest_only',1,
 'Hold one dumbbell overhead with both hands, lower behind head, press back up.','active'),

('Dumbbell Hammer Curl', 'dumbbell-hammer-curl', 'arm_isolation',
 json_array('biceps'), json_array('forearms'),
 json_array('dumbbell'), json_array(), json_array('fixed_weight'),
 'beginner', json_array('muscle_gain','maintenance'), json_array(),
 '10-15','3-4',45,'rest_only',1,
 'Curl with neutral grip (palms facing each other), squeeze at top.','active'),

-- === NEW: supplementary for existing patterns x6 ===

('Diamond Push Up', 'diamond-push-up', 'horizontal_push',
 json_array('triceps','chest'), json_array('front_delts'),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'novice', json_array('muscle_gain','maintenance'), json_array('wrist_issue'),
 '6-12','3-4',60,'rest_only',1,
 'Hands close together forming a diamond, lower chest to hands, press up.','active'),

('Bodyweight Row', 'bodyweight-row', 'horizontal_pull',
 json_array('back'), json_array('biceps','rear_delts'),
 json_array('bodyweight'), json_array('pullup_bar'), json_array('bodyweight'),
 'beginner', json_array('muscle_gain','maintenance','fat_loss'), json_array(),
 '8-15','3-4',60,'rest_only',1,
 'Hang from a low bar or table edge, pull chest to bar keeping body straight.','active'),

('Arnold Press', 'arnold-press', 'vertical_push',
 json_array('shoulders'), json_array('triceps','upper_chest'),
 json_array('dumbbell'), json_array(), json_array('fixed_weight'),
 'novice', json_array('muscle_gain','maintenance'), json_array('shoulder_issue'),
 '8-12','3-4',60,'rest_only',1,
 'Start palms facing you, rotate outward as you press overhead, reverse on the way down.','active'),

('Bird Dog', 'bird-dog', 'core',
 json_array('core'), json_array('glutes','back'),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'beginner', json_array('maintenance','fat_loss','endurance'), json_array(),
 '10-16','2-4',45,'rest_only',0,
 'On all fours, extend opposite arm and leg, hold briefly, return and alternate.','active'),

('Bicycle Crunch', 'bicycle-crunch', 'core',
 json_array('core'), json_array(),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'beginner', json_array('maintenance','fat_loss','endurance'), json_array('low_back_issue'),
 '12-20','2-4',45,'rest_only',0,
 'Alternate elbow to opposite knee with legs cycling, keep lower back down.','active'),

('Wall Sit', 'wall-sit', 'knee_dominant',
 json_array('quads'), json_array('glutes'),
 json_array('bodyweight'), json_array(), json_array('bodyweight'),
 'beginner', json_array('endurance','maintenance','fat_loss'), json_array('knee_issue'),
 'time_based','2-4',45,'rest_only',0,
 'Back flat against wall, thighs parallel to floor, hold for time.','active')

on duplicate key update
  name = values(name),
  movement_pattern = values(movement_pattern),
  primary_muscles_json = values(primary_muscles_json),
  secondary_muscles_json = values(secondary_muscles_json),
  required_equipment_json = values(required_equipment_json),
  optional_equipment_json = values(optional_equipment_json),
  supported_weight_systems_json = values(supported_weight_systems_json),
  difficulty_level = values(difficulty_level),
  training_goals_json = values(training_goals_json),
  contraindications_json = values(contraindications_json),
  default_rep_range = values(default_rep_range),
  default_set_range = values(default_set_range),
  default_rest_seconds = values(default_rest_seconds),
  default_interval_strategy = values(default_interval_strategy),
  supports_progression = values(supports_progression),
  instruction_summary = values(instruction_summary),
  status = values(status);


-- -------------------------------------------------------
-- 1B. Substitution Rules (~16 rules)
-- -------------------------------------------------------

-- equipment_unavailable: dumbbell bench press -> push up
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'equipment_unavailable', 1, json_object()
from exercises s join exercises t on s.slug='dumbbell-bench-press' and t.slug='push-up'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='equipment_unavailable'
);

-- equipment_unavailable: dumbbell floor press -> incline push up
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'equipment_unavailable', 1, json_object()
from exercises s join exercises t on s.slug='dumbbell-floor-press' and t.slug='incline-push-up'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='equipment_unavailable'
);

-- equipment_unavailable: goblet squat -> bodyweight squat
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'equipment_unavailable', 1, json_object()
from exercises s join exercises t on s.slug='goblet-squat' and t.slug='bodyweight-squat'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='equipment_unavailable'
);

-- equipment_unavailable: bent over dumbbell row -> bodyweight row
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'equipment_unavailable', 1, json_object()
from exercises s join exercises t on s.slug='bent-over-dumbbell-row' and t.slug='bodyweight-row'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='equipment_unavailable'
);

-- equipment_unavailable: one arm dumbbell row -> bodyweight row
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'equipment_unavailable', 1, json_object()
from exercises s join exercises t on s.slug='one-arm-dumbbell-row' and t.slug='bodyweight-row'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='equipment_unavailable'
);

-- equipment_unavailable: pull up -> inverted row
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'equipment_unavailable', 1, json_object()
from exercises s join exercises t on s.slug='pull-up' and t.slug='inverted-row'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='equipment_unavailable'
);

-- equipment_unavailable: chin up -> inverted row
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'equipment_unavailable', 1, json_object()
from exercises s join exercises t on s.slug='chin-up' and t.slug='inverted-row'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='equipment_unavailable'
);

-- equipment_unavailable: dumbbell romanian deadlift -> good morning
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'equipment_unavailable', 1, json_object()
from exercises s join exercises t on s.slug='dumbbell-romanian-deadlift' and t.slug='good-morning'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='equipment_unavailable'
);

-- equipment_unavailable: dumbbell hip thrust -> glute bridge
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'equipment_unavailable', 1, json_object()
from exercises s join exercises t on s.slug='dumbbell-hip-thrust' and t.slug='glute-bridge'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='equipment_unavailable'
);

-- equipment_unavailable: arnold press -> pike push up
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'equipment_unavailable', 1, json_object()
from exercises s join exercises t on s.slug='arnold-press' and t.slug='pike-push-up'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='equipment_unavailable'
);

-- equipment_unavailable: treadmill incline walk -> jumping jacks
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'equipment_unavailable', 1, json_object()
from exercises s join exercises t on s.slug='treadmill-incline-walk' and t.slug='jumping-jacks'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='equipment_unavailable'
);

-- difficulty: pull up -> chin up (easier variant)
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'difficulty', 1, json_object('direction','easier')
from exercises s join exercises t on s.slug='pull-up' and t.slug='chin-up'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='difficulty'
);

-- difficulty: diamond push up -> push up (easier variant)
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'difficulty', 1, json_object('direction','easier')
from exercises s join exercises t on s.slug='diamond-push-up' and t.slug='push-up'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='difficulty'
);

-- difficulty: bulgarian split squat -> reverse lunge (easier variant)
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'difficulty', 1, json_object('direction','easier')
from exercises s join exercises t on s.slug='bulgarian-split-squat' and t.slug='reverse-lunge'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='difficulty'
);

-- pain_flag: goblet squat -> wall sit (knee-friendly)
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'pain_flag', 1, json_object('flag','knee_issue')
from exercises s join exercises t on s.slug='goblet-squat' and t.slug='wall-sit'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='pain_flag'
);

-- pain_flag: dumbbell shoulder press -> dumbbell lateral raise (shoulder-friendly)
insert into exercise_substitution_rules (source_exercise_id, target_exercise_id, reason, priority, conditions_json)
select s.id, t.id, 'pain_flag', 1, json_object('flag','shoulder_issue')
from exercises s join exercises t on s.slug='dumbbell-shoulder-press' and t.slug='dumbbell-lateral-raise'
where not exists (
  select 1 from exercise_substitution_rules r where r.source_exercise_id=s.id and r.target_exercise_id=t.id and r.reason='pain_flag'
);


-- -------------------------------------------------------
-- 1C. Workout Templates (22 rows)
-- Covering: 3-day full_body, 4-day upper_lower, 5-day PPL
-- Goals: muscle_gain, fat_loss, endurance, maintenance
-- -------------------------------------------------------

-- Truncate and re-seed (templates are fully controlled by seed, no user data)
delete from workout_templates;

insert into workout_templates
  (goal, experience_level, days_per_week, split_type, day_code, target_patterns_json, default_duration_minutes, supports_post_cardio, notes)
values

-- === 3-day full_body / muscle_gain ===
('muscle_gain','beginner',3,'full_body','day_a',
 json_array('horizontal_push','knee_dominant','horizontal_pull','core'), 45, 0, 'Full body A - push/pull/legs'),
('muscle_gain','beginner',3,'full_body','day_b',
 json_array('vertical_push','hip_hinge','vertical_pull','glute_isolation'), 45, 0, 'Full body B - vertical focus'),
('muscle_gain','beginner',3,'full_body','day_c',
 json_array('horizontal_push','single_leg','horizontal_pull','arm_isolation'), 45, 0, 'Full body C - accessory focus'),

-- === 3-day full_body / fat_loss ===
('fat_loss','beginner',3,'full_body','day_a',
 json_array('horizontal_push','knee_dominant','horizontal_pull','cardio'), 40, 1, 'Fat loss full body A with cardio'),
('fat_loss','beginner',3,'full_body','day_b',
 json_array('vertical_push','hip_hinge','vertical_pull','cardio'), 40, 1, 'Fat loss full body B with cardio'),
('fat_loss','beginner',3,'full_body','day_c',
 json_array('single_leg','horizontal_push','core','cardio'), 40, 1, 'Fat loss full body C with cardio'),

-- === 3-day full_body / endurance ===
('endurance','beginner',3,'full_body','day_a',
 json_array('cardio','horizontal_push','knee_dominant','core'), 40, 1, 'Endurance A - cardio first'),
('endurance','beginner',3,'full_body','day_b',
 json_array('cardio','vertical_push','hip_hinge','core'), 40, 1, 'Endurance B - cardio first'),
('endurance','beginner',3,'full_body','day_c',
 json_array('cardio','horizontal_pull','single_leg','glute_isolation'), 40, 1, 'Endurance C - cardio first'),

-- === 3-day full_body / maintenance ===
('maintenance','beginner',3,'full_body','day_a',
 json_array('horizontal_push','knee_dominant','horizontal_pull','core'), 35, 0, 'Maintenance A'),
('maintenance','beginner',3,'full_body','day_b',
 json_array('vertical_push','hip_hinge','vertical_pull','glute_isolation'), 35, 0, 'Maintenance B'),

-- === 4-day upper_lower / muscle_gain ===
('muscle_gain','novice',4,'upper_lower','upper_a',
 json_array('horizontal_push','horizontal_pull','vertical_push','shoulder_isolation','arm_isolation'), 50, 0, 'Upper A'),
('muscle_gain','novice',4,'upper_lower','lower_a',
 json_array('knee_dominant','hip_hinge','single_leg','glute_isolation','core'), 50, 0, 'Lower A'),
('muscle_gain','novice',4,'upper_lower','upper_b',
 json_array('vertical_push','vertical_pull','horizontal_push','arm_isolation','shoulder_isolation'), 50, 0, 'Upper B'),
('muscle_gain','novice',4,'upper_lower','lower_b',
 json_array('hip_hinge','knee_dominant','single_leg','glute_isolation','core'), 50, 0, 'Lower B'),

-- === 4-day upper_lower / fat_loss ===
('fat_loss','novice',4,'upper_lower','upper_a',
 json_array('horizontal_push','horizontal_pull','vertical_push','arm_isolation','cardio'), 45, 1, 'Fat loss upper A'),
('fat_loss','novice',4,'upper_lower','lower_a',
 json_array('knee_dominant','hip_hinge','single_leg','glute_isolation','cardio'), 45, 1, 'Fat loss lower A'),

-- === 5-day PPL / muscle_gain ===
('muscle_gain','intermediate',5,'push_pull_legs','push',
 json_array('horizontal_push','vertical_push','shoulder_isolation','arm_isolation'), 55, 0, 'PPL Push'),
('muscle_gain','intermediate',5,'push_pull_legs','pull',
 json_array('horizontal_pull','vertical_pull','arm_isolation','hip_hinge'), 55, 0, 'PPL Pull'),
('muscle_gain','intermediate',5,'push_pull_legs','legs',
 json_array('knee_dominant','hip_hinge','single_leg','glute_isolation','core'), 55, 0, 'PPL Legs'),

-- === 5-day PPL / fat_loss ===
('fat_loss','intermediate',5,'push_pull_legs','push',
 json_array('horizontal_push','vertical_push','shoulder_isolation','cardio'), 50, 1, 'PPL Push + cardio'),
('fat_loss','intermediate',5,'push_pull_legs','pull',
 json_array('horizontal_pull','vertical_pull','arm_isolation','cardio'), 50, 1, 'PPL Pull + cardio');
