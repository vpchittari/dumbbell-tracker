# Dumbbell tracker

A personal tracker for a 12-week dumbbell plan. The page is static. Data and pictures are stored in Supabase and can only be read by the person who signs in.

- `setup.sql`: run once in the Supabase SQL editor
- `config.js`: the Supabase project URL and publishable key (safe to share, since the database rules protect the data)
- `logic.js`: the rules that suggest weights and reps

The workout plan is by [Ryan and Alex](https://www.ryanandalex.com/12-week-dumbbell-workout-plan/). Their photos and animations are not included here.
