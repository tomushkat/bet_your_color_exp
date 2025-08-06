import pandas as pd
import os   
import sys
import re
from pathlib import Path
import numpy as np
import json

def upload_data(file_path) -> pd.DataFrame:
    pattern = re.compile(r'2025-07-30.*\.csv$')
    i = 1
    dfs = []
    for file in file_path.iterdir():
        # if file.is_file() and pattern.search(file.name):
            
            # print(f"Reading: {file}")  # Add this lin
            try:
                df = pd.read_csv(file)
                df['index_file'] = i
                i += 1
                df = df[~(df['response'].isnull() & ~df['trial_index'].between(374, 384))]

                dfs.append(df)
            except:
                print(f"Error reading: {file}")
                continue
    df_all = pd.concat(dfs, ignore_index=True)
    return(df_all)

os.chdir('/Users/tommushkat/Tom MacBook M3/Doctorate/Dont know/Experiments/Section 3/bet_your_color_1.5/data')
demographic = pd.read_csv('/Users/tommushkat/Tom MacBook M3/Doctorate/Dont know/Experiments/Section 3/bet_your_color_1.5/data/Prolific Submissions Awaiting Review.csv')


def remove_unused_rows(data) -> pd.DataFrame:
    data['col'] = np.where((data['priming_color'] == 'red') | (data['priming_color'] == 'blue'), 'color',
                             np.where(data['priming_color'] == 'black', 'black', 'no_color'))
    return data

def add_section_column(df):
    # Copy the DataFrame to avoid modifying original
    df = df.copy()
    # Get index of rows where task == 'decision_trial'
    decision_mask = df['task'] == 'decision_trial'
    decision_indices = df[decision_mask].index
    # Split indices into two halves
    midpoint = len(decision_indices) // 2
    first_half = decision_indices[:midpoint]
    second_half = decision_indices[midpoint:]
    # Assign values to new column
    df['section'] = None  # initialize
    df.loc[first_half, 'section'] = 1
    df.loc[second_half, 'section'] = 2

    return df



def exclude_ids_with_many_missing_choices(data, threshold=6) -> list:
    # Filter to decision_trial rows only
    df_decision = data[data['task'] == 'decision_trial']
    # Count null 'choice' values per ID
    null_counts_series = df_decision['choice'].isnull().groupby(df_decision['participant_id']).sum()
    # Step 3: Convert to dict for return
    null_counts_dict = null_counts_series.to_dict()
    # Step 4: Find IDs with too many nulls
    excluded_ids = [id_ for id_, count in null_counts_dict.items() if count >= threshold]

    # Remove rows with those IDs from the full dataset
    df_filtered = data[~data['participant_id'].isin(excluded_ids)].copy()
    return df_filtered, excluded_ids, null_counts_dict




def exclude_honesty(df):
    check_df = df[df['question_name'] == 'honesty'].copy()
    bad_ids = check_df[check_df['response'] != "0"]['participant_id'].unique().tolist()
    df_filtered = df[~df['participant_id'].isin(bad_ids)].copy()
    return df_filtered, bad_ids

def exclude_consecutivly(df):
    check_df = df[df['question_name'] == 'consecutively'].copy()
    bad_ids = check_df[check_df['response'] != "0"]['participant_id'].unique().tolist()
    df_filtered = df[~df['participant_id'].isin(bad_ids)].copy()
    return df_filtered, bad_ids

def exclude_disturbances(df):
    check_df = df[df['trial_index'] == 376].copy()
    bad_ids = check_df[check_df['response'] != "1"]['participant_id'].unique().tolist()
    df_filtered = df[~df['participant_id'].isin(bad_ids)].copy()
    return df_filtered, bad_ids

def exclude_alone(df):
    check_df = df[df['question_name'] == 'alone'].copy()
    bad_ids = check_df[check_df['response'] != "0"]['participant_id'].unique().tolist()
    df_filtered = df[~df['participant_id'].isin(bad_ids)].copy()
    return df_filtered, bad_ids

def exclude_failed_check(df):
    check_df = df[df['question_name'] == 'Attention'].copy()
    bad_ids = check_df[check_df['response'] != "2"]['participant_id'].unique().tolist()
    df_filtered = df[~df['participant_id'].isin(bad_ids)].copy()
    return df_filtered, bad_ids


def exclude_color_check(df):
    check_df = df[df['question_name'] == 'color_questioh'].copy()
    valid_ids = []

    for _, row in check_df.iterrows():
        try:
            parsed = json.loads(row['response'])  # safely parse the response
            answer = parsed.get('Q0', '').strip().lower()
            if answer == 'yellow':
                valid_ids.append(row['participant_id'])
        except Exception:
            continue  # skip rows with invalid JSON or missing Q0

    all_ids = check_df['participant_id'].unique()
    bad_ids = [id_ for id_ in all_ids if id_ not in valid_ids]

    df_cleaned = df[~df['participant_id'].isin(bad_ids)].copy()
    return df_cleaned, bad_ids


def exclude_slow_participants_desitions(df): 
    rt_by_id = df[df['task'] == 'decision_trial'].groupby('participant_id')['rt'].mean().abs()
    mean_rt = rt_by_id.mean()
    std_rt = rt_by_id.std()
    excluded_ids = rt_by_id[rt_by_id > mean_rt + 3 * std_rt].index.tolist()
    df_filtered = df[~df['participant_id'].isin(excluded_ids)].copy()
    return df_filtered, excluded_ids


def exclude_extreme_rt_trials(df): # within pp outliers
    df = df.copy()
    removed_indices = []

    for id_, group in df[df['task'] == 'decision_trial'].groupby('participant_id'):
        if 'rt' not in group: continue
        m, s = group['rt'].mean(), group['rt'].std()
        outliers = group[(group['rt'] < m - 3*s) | (group['rt'] > m + 3*s)]
        removed_indices.extend(outliers.index)

    return df.drop(index=removed_indices), removed_indices

def exclude_long_total_time_ids(df, id_col='participant_id', time_col='time_elapsed', z_thresh=3):
    # Step 1: Get the max time_elapsed per ID (i.e., total time)
    total_time = df.groupby(id_col)[time_col].max()
    # Step 2: Compute mean and std
    mean_time = total_time.mean()
    std_time = total_time.std()
    # Step 3: Identify IDs exceeding threshold
    excluded_ids = total_time[total_time > mean_time + z_thresh * std_time].index.tolist()
    # Step 4: Exclude them from the dataset
    df_cleaned = df[~df[id_col].isin(excluded_ids)].copy()

    return df_cleaned, excluded_ids




def exclude_unilateral_key_users(df):
    # Filter to decision_trial responses only
    df_decision = df[df['task'] == 'decision_trial'].copy()
    # Normalize key responses to lowercase
    df_decision['key'] = df_decision['key_pressed'].astype(str).str.lower()
    # Define left and right key sets
    left_keys = {'a', 's'}
    right_keys = {'k', 'l'}
    bad_ids = []
    # Check each ID
    for id_, group in df_decision.groupby('participant_id'):
        keys = set(group['key'].dropna())  # drop NaNs and convert to set

        if keys and (keys <= left_keys or keys <= right_keys):  # ⬅ strict subset check
            bad_ids.append(id_)
    # Remove those IDs
    df_cleaned = df[~df['participant_id'].isin(bad_ids)].copy()
    return df_cleaned, bad_ids





def apply_exclusions(df):
    log = {}

    df, removed_ids_1 = exclude_honesty(df)
    log['honesty'] = {
        'excluded_ids': removed_ids_1
    }

    df, removed_ids_2 = exclude_consecutivly(df)
    log['consecutivly'] = {
        'excluded_ids': removed_ids_2
    }

    df, removed_ids_3 = exclude_disturbances(df)
    log['disturbances'] = {
        'excluded_ids': removed_ids_3
    }

    df, removed_ids_4 = exclude_alone(df)
    log['alone'] = {
        'excluded_ids': removed_ids_4
    }

    df, removed_ids_5 = exclude_failed_check(df)
    log['attention_check'] = {
        'excluded_ids': removed_ids_5
    }
    # Step 1:
    df, removed_ids_6 = exclude_color_check(df)
    log['color_check'] = {
        'excluded_ids': removed_ids_6
    } 
    #  Exclude IDs with ≥6 missing 'choice'
    df, removed_trials_missing, missing_choices = exclude_ids_with_many_missing_choices(df, threshold=6)
    log['missing_choice_exclusion'] = {
        'excluded_ids': removed_trials_missing,
        'missing_counts': missing_choices
    }

    df, removed_ids_10 = exclude_unilateral_key_users(df)
    log['unilateral_key_users'] = {
        'excluded_ids': removed_ids_10
    }


        # Step 3: Exclude IDs with avg RT > 3SD from group mean
    df, removed_ids_8 = exclude_slow_participants_desitions(df)
    log['slow_participant_exclusion'] = {
        'excluded_ids': removed_ids_8
    }

    df, removed_ids_11 = exclude_long_total_time_ids(df)
    log['long_total_time'] = {
        'excluded_ids': removed_ids_11
    }

          # Step 2: Exclude extreme RT trials (±3SD within ID)
    df, removed_trials_rt = exclude_extreme_rt_trials(df)
    log['within_id_rt_outliers'] = {
        'excluded_trials': removed_trials_rt
    }

    return df, log

demographic = pd.read_csv('/Users/tommushkat/Tom MacBook M3/Doctorate/Dont know/Experiments/Section 3/bet_your_color_1.5/data/Prolific Submissions Awaiting Review.csv')
returned = demographic['Participant id'][demographic['Status'] == 'RETURNED']


def main(returned = returned):
    Data = upload_data(Path('/Users/tommushkat/Tom MacBook M3/Doctorate/Dont know/Experiments/Section 3/bet_your_color_1.5/data'))
    participants_in_data = len(Data['participant_id'].unique())
    participants_in_data_raw = len(Data['participant_id'])

    participants_not_returned_df = Data[~Data['participant_id'].isin(returned)]
    participants_not_returned = len(participants_not_returned_df['participant_id'].unique())

    participants_remove_unused_rows_df = remove_unused_rows(participants_not_returned_df)
    participants_remove_unused_rows = len(participants_remove_unused_rows_df['participant_id'].unique())

    participants_add_section_column_df = add_section_column(participants_remove_unused_rows_df)
    participants_add_section_column = len(participants_add_section_column_df['participant_id'].unique())

    clean_data_df, log = apply_exclusions(participants_add_section_column_df)          
    clean_data = len(clean_data_df['participant_id'].unique())  
    
    print(f'participants_in_data {participants_in_data_raw}')
    print(f'participants_in_data {participants_in_data}')
    print(f'participants_not_returned {participants_not_returned}')
    print(f'participants_remove_unused_rows {participants_remove_unused_rows}')
    print(f'participants_add_section_column {participants_add_section_column}')
    print(f'participents in final data {clean_data}')

    return clean_data_df, log
    # return Data

os.chdir('/Users/tommushkat/Tom MacBook M3/Doctorate/Dont know/Experiments/Section 3/bet_your_color_1.5/data')

clean_data = main()
DF = clean_data[0].copy()
log = clean_data[1].copy()
DF.to_excel("clean_data.xlsx", index=False)
comments = DF['response'][DF['question_name'] == 'commetns'].copy()
comments.to_excel("comments.xlsx", index=False)
log.get('consecutivly')
log.keys()

log.get('color_check')
raw_data = upload_data(Path('/Users/tommushkat/Tom MacBook M3/Doctorate/Dont know/Experiments/Section 3/bet_your_color_1.5/data'))
raw_data = raw_data.set_index('participant_id').copy()
err_in_color_question = raw_data[raw_data['question_name'] == 'color_questioh']
err_in_color_question.loc[['664921b8a4c8fcf533571f7a', '67acedc1ca320fb054920d13'], 'response']

log.get('attention_check')



in_research = DF[['participant_id']].drop_duplicates().rename(columns={'participant_id': 'in_reseach'})
len(in_research['in_reseach'])

demographic = pd.read_csv('/Users/tommushkat/Tom MacBook M3/Doctorate/Dont know/Experiments/Section 3/bet_your_color_1.5/data/Prolific Submissions Awaiting Review.csv')
demographic = demographic.rename(columns={'Participant id': 'in_demographic'})
len(demographic['in_demographic'])

sub_demographic = demographic[['in_demographic', 'Status']].copy()
orig_data = upload_data(Path('/Users/tommushkat/Tom MacBook M3/Doctorate/Dont know/Experiments/Section 3/bet_your_color_1.5/data'))
sub_orig_data = orig_data[['participant_id']].drop_duplicates()
sub_orig_data = sub_orig_data.rename(columns={'participant_id': 'in_raw_data'})
len(sub_orig_data['in_raw_data'])

result = pd.merge(sub_demographic, sub_orig_data, left_on='in_demographic', right_on='in_raw_data', how='outer')
len(result['in_demographic'].unique())
len(result['in_raw_data'].unique())
with pd.option_context('display.max_rows', None):
   print(result.sort_values(by = ['in_raw_data', 'Status']))

result_1 = pd.merge(result, in_research, left_on='in_raw_data', right_on='in_reseach', how='outer')
with pd.option_context('display.max_rows', None):
   print(result_1.sort_values(by=['in_reseach', 'Status']).reset_index(drop=True))

# 6756716c18e4d36105a4febe

# 
unique_choices = clean_data.loc[clean_data['blueLabel'].notnull(), ['choice', 'participant_id']].value_counts()
unique_choices_sorted = unique_choices.sort_index(level=[1, 0])


excluded_trial_indices = log['within_id_rt_outliers']['excluded_trials']
excluded_trials_info = clean_data.loc[excluded_trial_indices, ['trial_index', 'participant_id']]
excluded_trial_dict = excluded_trials_info.set_index('trial_index')['participant_id'].to_dict()




excluded_color_ids = log['color_check']['excluded_ids']
d_to_test = upload_data(Path('/Users/tommushkat/Tom MacBook M3/Doctorate/Dont know/Experiments/Section 3/bet_your_color_1/data'))
# Filter the original DataFrame (before exclusions) for color_questioh responses of excluded participants
color_question_excluded = d_to_test[
    (d_to_test['question_name'] == 'color_questioh') &
    (d_to_test['participant_id'].isin(excluded_color_ids))
][['participant_id', 'response']]


d_trials = d_to_test[['trial_index', 'participant_id', 'choice', 'blueLabel', 'redLabel']][Data['task'] ==  'decision_trial'].copy()

sample_rowa = d_trials.groupby('participant_id').sample(n=1)


def calculate_win_loss(row):

    if 'white' in row['choice']:
        return 0.5
    elif '?' in row['blueLabel']:
        # Generate unique probability for this participant/trial
        participant_prob = np.random.random()  # Random probability between 0 and 1
        return np.random.choice([2.5, 0], p=[participant_prob, 1-participant_prob])
    elif row['choice'] == 'bet_blue':
        blue_prob = int(row['blueLabel']) / 20
        red_prob = int(row['redLabel']) / 20
        return np.random.choice([2.5, 0], p=[blue_prob, red_prob])
    else:  # bet_red
        red_prob = int(row['redLabel']) / 20
        blue_prob = int(row['blueLabel']) / 20
        return np.random.choice([2.5, 0], p=[red_prob, blue_prob])

sample_rowa['win_loss'] = sample_rowa.apply(calculate_win_loss, axis=1)



def create_message(row):
    if '?' in row["blueLabel"]:
        if row['win_loss'] == 0:
            result = f'In trial {row["trial_index"]} the probability to draw a blue card was unknown, and you chose option "{row["choice"]}". Unfotunatly, you did not draw the correct card'
            result = f'Your selected trial in the study was a trial in which you decided to bet. Unfotunatly, you did not draw the correct card, and therefore you recived only the basic participation payment'
        
        elif row['win_loss'] == 0.5:
            result = f'In trial {row["trial_index"]} the probability to draw a blue card was unknown, and you chose option "{row["choice"]}". 0.5 dollars will be added to your participation fees'
            result = f'Your selected trial in the study was a trial in which you decided not to bet. 0.5 dollars were added to your participation payment'
        
        else:
            result = f'In trial {row["trial_index"]} the probability to draw a blue card was unknown, and you chose option "{row["choice"]}". You darw the correct card and 2.5 dollars will be added to your participation fees'
            result = f'Your selected trial in the study was a trial in which you decided to bet. You darw the correct card and 2.5 dollars were added to your participation payment'
    
    else:
        if row['win_loss'] == 0:
            result = f'In trial {row["trial_index"]} the probability to draw a blue card was {row["blueLabel"]} out of 20, and you chose option "{row["choice"]}". Unfotunatly, you did not draw the correct card'
            result = f'Your selected trial in the study was a trial in which you decided to bet. Unfotunatly, you did not draw the correct card, and therefore you recived only the basic participation payment'
        
        elif row['win_loss'] == 0.5:
            result = f'In trial {row["trial_index"]} the probability to draw a blue card was {row["blueLabel"]} out of 20, and you chose option "{row["choice"]}". 0.5 dollars will be added to your participation fees'
            result = f'Your selected trial in the study was a trial in which you decided not to bet. 0.5 dollars were added to your participation payment'
        
        else:
            result = f'In trial {row["trial_index"]} the probability to draw a blue card was {row["blueLabel"]} out of 20, and you chose option "{row["choice"]}". You darw the correct card and 2.5 dollars will be added to your participation fees'
            result = f'Your selected trial in the study was a trial in which you decided to bet. You darw the correct card and 2.5 dollars were added to your participation payment'
    
    return 
sample_rowa['win_loss'] = sample_rowa.apply(calculate_win_loss, axis=1)
sample_rowa['message'] = sample_rowa.apply(create_message, axis=1)
bonus = sample_rowa[sample_rowa['participant_id'] + ', ' + sample_rowa['win_loss'].astype(str)][sample_rowa[sample_rowa['win_loss'] > 0]]
bonus = sample_rowa[sample_rowa['win_loss'] > 0]['participant_id'] + ', ' + sample_rowa[sample_rowa['win_loss'] > 0]['win_loss'].astype(str) 

bonus
bonus.to_excel("bonus.xlsx", index=False)
