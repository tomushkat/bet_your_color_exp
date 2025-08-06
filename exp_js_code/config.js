var config = {
  experiment_id: "479531",
  participant_id: null,
  run_id: null
};

const sw_pavlovia = true;
const prolific_redirect_url = "https://app.prolific.com/submissions/complete?cc=C1N8TMYO";

function handleExperimentFinish() {
  jsPsych.data.get().addToLast({ completed: true });

  if (sw_pavlovia) {
    window.location.href = prolific_redirect_url;
  } else {
    jsPsych.data.displayData();
    const csv = jsPsych.data.get().csv();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'experiment_data.csv';
    a.click();
  }
}

let total_trials = 120;

const FIXATION_DURATION = 600;
const PRIMING_DURATION = 300;
const Trial_DURATION = 6000;
const answer_qeustions_screen_duration = 2000;
const welcome_screen_duration = 1000;
const break_duration_seconds_string = 30;
const preparation_seconds = 2000;
const break_seconds = 6000;
const age_min = 0;
const age_max = 100;
