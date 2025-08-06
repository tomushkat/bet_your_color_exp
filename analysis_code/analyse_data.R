library(tidyverse)
library(car)
library(lme4)
library(lmerTest)
library(effectsize)
library(readxl)
compute_weighted_summary <- function(data, dv = "num_bet", ...) {

  
  dv_sym <- rlang::sym(dv)              # משתנה תלוי כסימבול
  group_vars <- rlang::enquos(...)      # אוספים את המשתנים לריבוד
  
  # שלב 1: חישוב ממוצע לכל נבדק לפי הריבוד המבוקש
  per_participant <- data |>
    group_by(participant_id, !!!group_vars) |>
    summarise(
      n_trials = n(),
      mean_value = mean(!!dv_sym, na.rm = TRUE),
      .groups = "drop"
    )
  
  # שלב 2: חישוב ממוצע משוקלל ורווח בר סמך
  summary <- per_participant |>
    group_by(!!!group_vars) |>
    summarise(
      weighted_mean = sum(mean_value * n_trials) / sum(n_trials),
      weighted_var = sum(n_trials * (mean_value - weighted_mean)^2) / (sum(n_trials) - 1),
      se = sqrt(weighted_var / sum(n_trials)),
      ci_lower = weighted_mean - 1.96 * se,
      ci_upper = weighted_mean + 1.96 * se,
      total_trials = sum(n_trials),
      n_participants = n_distinct(participant_id),
      .groups = "drop"
    ) |>
    arrange(!!!group_vars)
  
  return(summary)
}


compute_weighted_median <- function(data, dv = "rt") {
  library(dplyr)
  library(matrixStats)
  library(rlang)
  
  dv_sym <- rlang::sym(dv)
  
  # שלב 1: לחשב ממוצע פר נבדק + מספר טריאלים
  per_participant <- data |>
    group_by(participant_id, condition, section, col, ex) |>
    summarise(
      n_trials = n(),
      value = mean(!!dv_sym, na.rm = TRUE),
      .groups = "drop"
    )
  
  # שלב 2: לחשב חציון משוקלל לכל שילוב
  summary <- per_participant |>
    group_by(condition, section, col, ex) |>
    summarise(
      weighted_median = weightedMedian(value, w = n_trials),
      total_trials = sum(n_trials),
      n_participants = n_distinct(participant_id),
      .groups = "drop"
    ) |>
    arrange(condition, section, col)
  
  return(summary)
}

setwd('/Users/tommushkat/Tom MacBook M3/Doctorate/Dont know/Experiments/Section 3/bet_your_color_1.5/data')
getwd()
data_2 = readxl::read_excel("clean_data.xlsx") |> 
  select(trial_index, participant_id, rt, priming_color, task, condition, redLabel, blueLabel, response, choice, col) |> 
  mutate(ex = 2)
setwd('/Users/tommushkat/Tom MacBook M3/Doctorate/Dont know/Experiments/Section 3/bet_your_color_1/data')
getwd()
data_1 = readxl::read_excel("clean_data.xlsx") |> 
  select(trial_index, participant_id, rt, priming_color, task, condition, redLabel, blueLabel, response, choice, col)|> 
  mutate(ex = 1)

data_2 |> 
  filter((priming_color == 'red' & redLabel %in% c('1', '2', '3', '4','5' ,'6' ,'7','8','9')) |
           (priming_color == 'blue' & blueLabel %in% c('1', '2', '3', '4','5' ,'6' ,'7','8','9')))


data = rbind(data_1, data_2)
analysis_data = data |> 
  filter(task == 'decision_trial') |>
  mutate(test_comp = case_when(
    
    priming_color == 'red' & redLabel %in% c('11', '12', '13', '14','15' ,'16' ,'17','18','19') ~ 'ok_red'
    ,     priming_color == 'blue' & blueLabel %in% c('11', '12', '13', '14','15' ,'16' ,'17','18','19')  ~ 'ok_blue'
    , priming_color == 'red' & redLabel %in% c('1', '2', '3', '4','5' ,'6' ,'7','8','9') ~ 'bad_red'
    ,     priming_color == 'blue' & blueLabel %in% c('1', '2', '3', '4','5' ,'6' ,'7','8','9')  ~ 'bad_blue'
    , T ~ NA_character_
    
  ) 
  , section = if_else(trial_index < 185, '1', '2')
  , bet = if_else(choice %in% c('bet_red', 'bet_blue'), 'bet', 'no_bet')
  , num_bet = if_else(choice %in% c('bet_red', 'bet_blue'), 1, 0)
  , bet_by_color = case_when(
    
    c(choice == 'bet_red' & priming_color == 'red') | c(choice == 'bet_blue' & priming_color == 'blue') ~ 'congruent'
    , c(choice == 'bet_red' & priming_color == 'blue') | c(choice == 'bet_blue' & priming_color == 'red') ~ 'in_congruent'
    , priming_color != 'black' ~ 'priming_no_bet'
    , choice %in% c('bet_red', 'bet_blue') ~ 'no_priming_bet'
    , T ~ 'no_priming_no_bet')
  ) |>   
  
  mutate(condition = as.factor(condition)
         , section = as.factor(section)) |> 
  mutate(condition = fct_relevel(condition, c('ambiguous', 'full_risky', 'part_risky'))
         , col = fct_relevel(col, c('black', 'color'))) |> 
  group_by(ex) |> 
  mutate(scaled_rt = scale(rt), group = 'drop') 

data_1 |> distinct(participant_id) |> nrow()
data_2 |> distinct(participant_id) |> nrow()
data |> distinct(participant_id) |> nrow()
analysis_data |> distinct(participant_id) |> nrow()



v = c()
n = 2
orig = c()
for (i in seq(11, 185, 3)){
  
  add_v = i - 7 - n
  n = n + 2
  v = c(v, add_v)
  orig = c(orig, i)
  print(n)
}


v_2 = c()
n = 128
orig_2 = c()
for (i in seq(195, 372, 3)){
  
  add_v = i - 6 - n
  n = n + 2
  v_2 = c(v_2, add_v)
  orig_2 = c(orig_2, i)
  
}
dict_trials = data.frame(trial_index = c(8), rn = c(1))
dict_trials = rbind(dict_trials, data.frame(trial_index = c(orig, orig_2), rn = c(v, v_2)))


analysis_data = analysis_data |> 
  left_join(dict_trials)


# betting behavior
analysis_data |>
  mutate(ex = if_else(ex == 1, 'experiment 1', 'experiment 2')
         , section = if_else(section == 1, 'section_1', 'section_2')) |> 
  compute_weighted_summary(dv = "num_bet", condition, col, ex, section) |> 
  ggplot(aes(x = condition, y = weighted_mean, colour = col)) + 
  geom_point() +
  geom_errorbar(aes(ymin = ci_lower, ymax = ci_upper)) +
  ylim(0, 1) + 
  facet_wrap(vars(ex, section), ncol = 2)
bet_formula_1 = num_bet ~ condition * col * ex + (1 + ex | participant_id)
#moedl_bet_formula_1 = glmer(bet_formula_1, data = analysis_data)
moedl_bet_formula_1 |> summary()



analysis_data |>
  mutate(ex = if_else(ex == 1, 'experiment 1', 'experiment 2')
         , section = if_else(section == 1, 'section_1', 'section_2')) |> 
  filter(ex == 'experiment 2') |> 
  compute_weighted_summary(dv = "scaled_rt", condition, col, section) |> 
  ggplot(aes(x = condition, y = weighted_mean, colour = col)) + 
  geom_point() +
  geom_errorbar(aes(ymin = ci_lower, ymax = ci_upper)) +
  facet_wrap(vars(section))

analysis_data |>
  mutate(ex = if_else(ex == 1, 'experiment 1', 'experiment 2')
         , section = if_else(section == 1, 'section_1', 'section_2')) |> 
  filter(ex == 'experiment 2') |> 
# group_by(rn, condition, col) |> 
#   summarise(mean_cl_boot(rt), group = 'drop') |>
  compute_weighted_summary(dv = "rt", condition, col, rn) |> 
  mutate(rn = as.factor(rn)) |> 
  ggplot(aes(x = rn, y = weighted_mean, group = col, color = col)) + 
  geom_line() + 
  facet_wrap(vars(condition)) + 
  theme_classic()



analysis_data |>
  mutate(rn = if_else(rn > 60, 120-rn, rn)) |> 
  mutate(ex = if_else(ex == 1, 'experiment 1', 'experiment 2')
         , section = if_else(section == 1, 'section_1', 'section_2')) |> 
  filter(ex == 'experiment 2') |> 
  compute_weighted_summary(dv = "rt", condition, col, rn, section) |> 
  mutate(rn = as.factor(rn)) |> 
  ggplot(aes(x = rn, y = weighted_mean, group = col, color = col)) + 
  geom_line() + 
  facet_wrap(vars(condition, section), nrow = 3) + 
  theme_classic()


analysis_data |>
  mutate(ex = if_else(ex == 1, 'experiment 1', 'experiment 2')
         , section = if_else(section == 1, 'section_1', 'section_2')) |> 
  filter(ex == 'experiment 2') |> 
  mutate(rn = as.factor(rn)) |> 
  group_by(rn, condition, col) |>
  summarise(y = slider::slide_dbl(rt, mean, .before = 5, .after = 5, .complete = FALSE), .group = "drop") |>
  ggplot(aes(x = rn, y = y, group = col, color = col)) + 
  geom_line() + 
  facet_wrap(vars(condition), nrow = 3) + 
  theme_classic()

analysis_data |>
  mutate(rn = if_else(rn > 60, 120-rn, rn)) |> 
  mutate(ex = if_else(ex == 1, 'experiment 1', 'experiment 2')
         , section = if_else(section == 1, 'section_1', 'section_2')) |> 
  filter(ex == 'experiment 2') |> 
  mutate(rn = as.factor(rn)) |> 
  group_by(rn, condition, col, section) |>
  summarise(y = slider::slide_dbl(rt, mean, .before = 5, .after = 5, .complete = FALSE), .group = "drop") |>
  ggplot(aes(x = rn, y = y, group = col, color = col)) + 
  geom_line() + 
  facet_wrap(vars(condition, section), nrow = 3) + 
  theme_classic()


rt_formula_1 = rt ~ condition * col * section + (1 + condition + col | participant_id)
#moedl_rt_formula_1 = lmer(rt_formula_1, data = analysis_data[analysis_data$ex == 2, ])
moedl_rt_formula_1 |> summary()

avg_df = analysis_data |> 
  filter(ex == 2) |> 
  group_by(participant_id, condition, col, section) |> 
  summarise(mean_rt = mean(rt, na.rm = T)) |> 
  ungroup()
ez::ezANOVA(data = avg_df, wid = participant_id, within = .(condition, col, section), dv = mean_rt)







trials = 6
congruent_data = analysis_data |> 
  filter(rn <= trials) |> 
  mutate(t = if_else((priming_color == 'red' & redLabel %in%  c('1', '2', '3', '4','5' ,'6' ,'7','8','9')) | (priming_color == 'blue' & blueLabel %in%  c('1', '2', '3', '4','5' ,'6' ,'7','8','9')), 1, 0)) |> 
  group_by(participant_id) |> 
  mutate(exclud = max(t), group = 'drop') |> 
  filter(exclud == 0) 

congruent_data |> 
  select(participant_id, ex) |> 
  distinct() |> 
  group_by(ex) |> 
  summarise(n())

congruent_data |> 
  group_by(rn, condition, col) |> 
  summarise(mean_cl_boot(rt), group = 'drop') |>
  mutate(rn = as.factor(rn)) |>  
  ggplot(aes(x = rn, y = y, group = col, color = col)) + 
  geom_line() + 
  geom_errorbar(aes(ymin = ymin, ymax = ymax), width = 0.2) + 
  # geom_ribbon(aes(ymin = ymin, ymax = ymax)) +
  facet_wrap(vars(condition), nrow = 3) + 
  theme_classic()

compute_weighted_summary(congruent_data, dv = 'rt', condition, col) |> 
  ggplot(aes(x = condition, y = weighted_mean, colour = col)) + 
  geom_point() +
  geom_errorbar(aes(ymin = ci_lower, ymax = ci_upper)) + 
  theme_classic() 
  

compute_weighted_summary(analysis_data[analysis_data$ex == 2, ], dv = 'rt', bet_by_color, section, condition) |> 
  ggplot(aes(x = bet_by_color, y = weighted_mean, fill = condition)) + 
  geom_col(position = position_dodge(width = 0.8)) +
  geom_errorbar(aes(ymin = ci_lower, ymax = ci_upper),
                position = position_dodge(width = 0.8),
                width = 0.2) +
  facet_wrap(vars(section), nrow = 2) + 
  theme_classic()
