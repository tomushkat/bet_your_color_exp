// === Full Experiment Code ===
// Author: Tom Mushkat & ChatGPT 4o
// Description: Card deck task with colored priming, decision screen, and reaction time measurement.

const pavlovia_init = { type: 'pavlovia', command: 'init' };
const pavlovia_finish = {
  type: 'pavlovia',
  command: 'finish',
};

//const pavlovia_finish = {
//  type: 'pavlovia',
//  command: 'finish',
//  on_finish: function() {
//    alert("Data save attempted! Check Pavlovia results.");
//  }
//};

// -------------------------------
// Welcome screens
// -------------------------------
const welcome_screen = {
  type: 'html-keyboard-response',
  stimulus: `
    <div style="font-size:30px;font-weight: bold;">
      Welcome to Bet Your Color ! 
    </div>
  `,
  choices: jsPsych.NO_KEYS, 
  trial_duration: welcome_screen_duration
};

// -------------------------------
// ID test tes test
// -------------------------------

if (sw_pavlovia) {
      // Deployment mode: redirect to Prolific
    const participant_id = jsPsych.data.getURLVariable('PROLIFIC_PID');
    jsPsych.data.addProperties({ participant_id });
}; 

const enter_id_screen = {
  type: 'survey-text',
  questions: [
    {
      prompt: "Thank you for your willingness to participate in our study. Please enter your prolific ID.",
      name: 'participant_id_manual',
      required: true
    }
  ],
  button_label: "Proceed to the study"
};

// -------------------------------
// CONSENT
// -------------------------------
const consent_screen = {
  // Use the HTML + button response plugin
  type: 'html-button-response',
  
  // HTML content displayed to the participant
  stimulus: `
    <!-- Wrapper div with overall font size, spacing, and left alignment -->
    <div style="font-size:22px; margin-bottom:30px; text-align: left;">

      <!-- Centered and bold title -->
      <div style="text-align: center; font-weight: bold; font-size: 26px; margin-bottom: 20px;">
        Consent to Participate in Research
      </div>

      <!-- Main body text with bold section headers using <strong> -->
      You are invited to participate in a research study.<br><br>

      <strong>Duration:</strong> The study should last about 10 minutes.<br>
      <strong>Risks:</strong> There are no physical or emotional risks involved. This study contains flashing or flickering images.<br>
      <strong>Confidentiality:</strong> Your data will be recorded, analyzed, and kept on file for the sake of possible future analysis.<br>
      We will do our best to maintain confidentiality by keeping your data under lock, and by separating your identity from the data when coding and analyzing them so that others will not be able to connect you with your data.<br>
      <strong>Your rights:</strong> Your participation is voluntary and you have the right to withdraw your consent or discontinue participation at any time. Your privacy will be maintained in all published and written data resulting from this study.<br><br>

      <!-- Final instruction -->
      For more information, you can email tmushkat@gmail.com.<br>
      Click on the "I agree" button to participate.<br>
      If you do not see the button below scroll down to the bottom of the page.<br><br>
    </div>
  `,

  // Button options — single choice: "I agree"
  choices: ['I agree'],

  // Custom button appearance (padding, font size)
  button_html: '<button class="jspsych-btn" style="font-size:20px; padding:12px 24px;">%choice%</button>'};

const colorOnLeft = jsPsych.randomization.sampleWithoutReplacement([true, false], 1)[0];
jsPsych.data.addProperties({ colorOnLeft: colorOnLeft });
let key_map;

if (colorOnLeft) {
  // Colorful on LEFT
  key_map = {
    'a': 'bet_blue',
    's': 'bet_red',
    'k': 'receive_white_1',
    'l': 'receive_white_2'
  };
} else {
  // Colorful on RIGHT
  key_map = {
    'a': 'receive_white_1',
    's': 'receive_white_2',
    'k': 'bet_blue',
    'l': 'bet_red'
  };
}


if (!sw_pavlovia) {
  // If in deployment mode, add participant ID from URL
  console.log("Colorful squares are on the " + (colorOnLeft ? "left" : "right") + " side for THIS participant.");
}

// -------------------------------
// Instructions
// -------------------------------
const instructions = {
  type: 'html-button-response',
stimulus: `
    <div style="background-color:#222; color:white; padding:40px; font-size:18px; line-height:1.6; text-align:left;">
     ${
        colorOnLeft
        ?
        // Colorful (blue/red) on the LEFT, white on the RIGHT
        `  
      <p> In this study, you will make a series of choices between <strong>placing a bet</strong> (with an uncertain payoff) and <strong>receiving a fixed payoff</strong>.<br>
          You will encounter different card decks, each containing 20 cards that are either <span style="color:#1E90FF; font-weight:bold;">blue</span> or <span style="color:#FF3030; font-weight:bold;">red</span>.
          Below are two examples of how the screen might appear during the study:</p>

      <div style="display: flex; justify-content: center; gap: 40px; margin: 30px 0;">
      
        <!-- Full Risky Sample -->
        <div style="background-color:black; padding:20px; border-radius:10px;">
          <div style="text-align: center; color: white; font-size: 20px; margin-bottom: 20px;">20 cards</div>
          <!--<div style="display: flex; justify-content: center; gap: 40px; margin-bottom: 20px;"> -->
          <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; margin-bottom: 20px;">
            <div style="border: 2px solid blue; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">10</div>
            <div style="border: 2px solid red; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">10</div> 
          </div>
          <div style="display: flex; justify-content: center; gap: 60px;">
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I bet 1.25 Dollars</div>
              <div style="display: flex; justify-content: center; gap: 10px;">
                <div style="width: 30px; height: 30px; background-color: blue; border: 2px solid white;"></div>
                <div style="width: 30px; height: 30px; background-color: red; border: 2px solid white;"></div>
              </div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I receive 0.5 Dollars</div>
               <div style="display: flex; justify-content: center; gap: 10px;">
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black;"></div>
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black;"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Ambiguous Sample -->
        <div style="background-color:black; padding:20px; border-radius:10px;">
          <div style="text-align: center; color: white; font-size: 20px; margin-bottom: 20px;">20 cards</div>
          <!--<<div style="display: flex; justify-content: center; gap: 40px; margin-bottom: 20px;" -->
          <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; margin-bottom: 20px;">
            <div style="border: 2px solid blue; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">?</div>
            <div style="border: 2px solid red; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">?</div>
          </div>
          <div style="display: flex; justify-content: center; gap: 60px;">
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I bet 1.25 Dollars</div>
               <div style="display: flex; justify-content: center; gap: 10px;">
                <div style="width: 30px; height: 30px; background-color: blue; border: 2px solid white;"></div>
                <div style="width: 30px; height: 30px; background-color: red; border: 2px solid white;"></div>
              </div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I receive 0.5 Dollars</div>
               <div style="display: flex; justify-content: center; gap: 10px;">
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black;"></div>
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black;"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      `
     : 
      `
           <p> In this study, you will make a series of choices between <strong>placing a bet</strong> (with an uncertain payoff) and <strong>receiving a fixed payoff</strong>.<br>
          You will encounter different card decks, each containing 20 cards that are either <span style="color:#1E90FF; font-weight:bold;">blue</span> or <span style="color:#FF3030; font-weight:bold;">red</span>.
          Below are two examples of how the screen might appear during the study:</p>

      <div style="display: flex; justify-content: center; gap: 40px; margin: 30px 0;">
      
        <!-- Full Risky Sample -->
        <div style="background-color:black; padding:20px; border-radius:10px;">
          <div style="text-align: center; color: white; font-size: 20px; margin-bottom: 20px;">20 cards</div>
          <!--<div style="display: flex; justify-content: center; gap: 40px; margin-bottom: 20px;"> -->
          <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; margin-bottom: 20px;">
            <div style="border: 2px solid blue; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">10</div>
            <div style="border: 2px solid red; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">10</div> 
          </div>
          <div style="display: flex; justify-content: center; gap: 60px;">
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I receive 0.5 Dollars</div>
              <div style="display: flex; justify-content: center; gap: 10px;">
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black;"></div>
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black;"></div>
              </div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I bet 1.25 Dollars</div>
               <div style="display: flex; justify-content: center; gap: 10px;">
               <div style="width: 30px; height: 30px; background-color: blue; border: 2px solid white;"></div>
                <div style="width: 30px; height: 30px; background-color: red; border: 2px solid white;"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Ambiguous Sample -->
        <div style="background-color:black; padding:20px; border-radius:10px;">
          <div style="text-align: center; color: white; font-size: 20px; margin-bottom: 20px;">20 cards</div>
          <!--<<div style="display: flex; justify-content: center; gap: 40px; margin-bottom: 20px;" -->
          <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; margin-bottom: 20px;">
            <div style="border: 2px solid blue; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">?</div>
            <div style="border: 2px solid red; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">?</div>
          </div>
          <div style="display: flex; justify-content: center; gap: 60px;">
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I receive 0.5 Dollars</div>
               <div style="display: flex; justify-content: center; gap: 10px;">
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black;"></div>
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black;"></div>
              </div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I bet 1.25 Dollars</div>
               <div style="display: flex; justify-content: center; gap: 10px;">
                <div style="width: 30px; height: 30px; background-color: blue; border: 2px solid white;"></div>
                <div style="width: 30px; height: 30px; background-color: red; border: 2px solid white;"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
     `
     }

      <p> As shown in the left example, sometimes you'll see an equal number of <span style="color:#1E90FF; font-weight:bold;">blue</span> and <span style="color:#FF3030; font-weight:bold;">red</span> cards (e.g., 10 of each), indicating a known probability (e.g., a 50% chance for each color).
          In other cases, like the right example, a question mark (?) will appear on the cards, meaning that the probability of drawing a <span style="color:#1E90FF; font-weight:bold;">blue</span> or <span style="color:#FF3030; font-weight:bold;">red</span> card is unknown.<br>
          For each choice, you'll either select a color to bet on (this is "I bet") or choose to receive a guaranteed amount (this is "I receive").<br>
          If you choose to bet, the dollar ($) amount shown above the matching color boxes is what you'll win if the card drawn matches your chosen color.
          If it doesn't match, you'll win nothing for that bet. After each trial in which you'll decide to bet a color, you will not be informed whether you have won or lost, but the outcome will be recorded.
          After the study is completed, one of the trials will be randomly selected, and your bonus payment will be determined based on your choice in that trial.<br>
          In any case, you will receive your full payment for participation.<br>
          For an example, see the next screen.<br>
          If you do not see the button below scroll down to the bottom of the page.</p>

      <p style="margin-top: 30px;"><strong>When you are ready to begin, press “Proceed”.</strong></p>
    </div>
  `,
  choices: ['Proceed'],
  button_html: '<button class="jspsych-btn" style="font-size:20px; padding:12px 24px;">%choice%</button>'};

// -------------------------------
// Example
// -------------------------------
const example = {
  type: 'html-button-response',
  stimulus: `
    <div style="background-color:#222; color:white; padding:40px; font-size:18px; line-height:1.6; text-align:left;">
      ${
        colorOnLeft
        ?
        // Colorful (blue/red) on the LEFT, white on the RIGHT
        `
      <p> For example, in this screen, you can see an example of a decision to be made between making a bet and receiving a fixed amount when there are
          <span style="color:#1E90FF; font-weight:bold;">5 blue</span> cards
          and <span style="color:#FF3030; font-weight:bold;">15 red</span> cards in the deck.<br>
          Clicking "<span style="color:#1E90FF; font-weight:bold;">A</span>" on the keyboard means you choose to bet on drawing a <span style="color:#1E90FF; font-weight:bold;">blue</span> card.<br>
          Clicking "<span style="color:#FF3030; font-weight:bold;">S</span>" on the keyboard means that you choose to bet on the <span style="color:#FF3030; font-weight:bold;">red</span> card.<br>
          Clicking "<span style=font-weight:bold;">K</span>" or "<span style=font-weight:bold;">L</span>" on the keyboard means that you choose to receive a fixed amount.</p>
      <!-- Figure -->

        <div style="background-color:black; padding:20px; border-radius:10px;">
          <div style="text-align: center; color: white; font-size: 20px; margin-bottom: 20px;">20 cards</div>
          <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; margin-bottom: 20px;">
            <div style="border: 2px solid blue; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">5</div>
            <div style="border: 2px solid red; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">15</div>
          </div>
          <div style="display: flex; justify-content: center; gap: 60px;">
            <!-- Colorful left -->
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I bet 1.25 Dollars</div>
              <div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">
                <div style="width: 30px; height: 30px; background-color: blue; border: 2px solid white; margin-bottom: 5px;"></div>
                <div style="width: 30px; height: 30px; background-color: red; border: 2px solid white;"></div>
              </div>
            </div>
            <!-- White right -->
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I receive 0.5 Dollars</div>
              <div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black; margin-bottom: 5px;"></div>
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black;"></div>
              </div>
            </div>
          </div>
        </div>
        `
        :
        // White on the LEFT, Colorful (blue/red) on the RIGHT
        `
         <p> For example, in this screen, you can see an example of a decision to be made between making a bet and receiving a fixed amount when there are
          <span style="color:#1E90FF; font-weight:bold;">5 blue</span> cards
          and <span style="color:#FF3030; font-weight:bold;">15 red</span> cards in the deck.<br>
          Clicking "<span style=font-weight:bold;">A</span>" or "<span style=font-weight:bold;">S</span>" on the keyboard means that you choose to receive a fixed amount.</p>
          Clicking "<span style="color:#1E90FF; font-weight:bold;">K</span>" on the keyboard means you choose to bet on drawing a <span style="color:#1E90FF; font-weight:bold;">blue</span> card.<br>
          Clicking "<span style="color:#FF3030; font-weight:bold;">L</span>" on the keyboard means that you choose to bet on the <span style="color:#FF3030; font-weight:bold;">red</span> card.<br><p>
          
        <div style="background-color:black; padding:20px; border-radius:10px;">
          <div style="text-align: center; color: white; font-size: 20px; margin-bottom: 20px;">20 cards</div>
          <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; margin-bottom: 20px;">
            <div style="border: 2px solid blue; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">5</div>
            <div style="border: 2px solid red; width: 60px; height: 60px; color: white; font-size: 20px; line-height: 60px; text-align: center;">15</div>
          </div>
          <div style="display: flex; justify-content: center; gap: 60px;">
            <!-- White left -->
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I receive 0.5 Dollars</div>
              <div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black; margin-bottom: 5px;"></div>
                <div style="width: 30px; height: 30px; background-color: white; border: 2px solid black;"></div>
              </div>
            </div>
            <!-- Colorful right -->
            <div style="text-align: center;">
              <div style="font-size: 14px; margin-bottom: 8px;">I bet 1.25 Dollars</div>
              <div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">
                <div style="width: 30px; height: 30px; background-color: blue; border: 2px solid white; margin-bottom: 5px;"></div>
                <div style="width: 30px; height: 30px; background-color: red; border: 2px solid white;"></div>
              </div>
            </div>
          </div>
        </div>
        `
      }
      <p style="margin-top: 30px;"><br>
        Each trials will start with a black screen with a white cross in its center. You will have a maximum of 6 seconds for each desicion. Half way of the study you will recive a 30 seconds break.<b>
        When you are ready to begin, press “Proceed”.</p>
    </div>
  `,
  choices: ['Proceed'],
  button_html: '<button class="jspsych-btn" style="font-size:20px; padding:12px 24px;">%choice%</button>'};

// comment
// -------------------------------
// Define global variables
// -------------------------------
const all_trials = [] ;  

// Define three conditions: ambiguous, full_risky, part_risky
let condition_blocks = [];
const condition_types = ['ambiguous', 'part_risky', 'full_risky'];
const num_blocks = total_trials / 3;
for (let i = 0; i < num_blocks; i++) {
  // Make a copy of the condition types and shuffle them
  let block = jsPsych.randomization.shuffle(condition_types.slice());
  // Add the shuffled block to the array
  condition_blocks = condition_blocks.concat(block);
}
let conditions = condition_blocks;

let priming_colors = Array(total_trials / 3).fill('red')
  .concat(Array(total_trials / 3).fill('blue'))
  .concat(Array(total_trials / 3).fill('black'));
priming_colors = jsPsych.randomization.shuffle(priming_colors);

for (let i = 0; i < total_trials; i++) {
  const condition = conditions[i];
  const primingColor = priming_colors[i];

  // Define top labels based on condition
  let blueLabel = '?';
  let redLabel = '?';

  if (condition === 'full_risky') {
    blueLabel = '10';
    redLabel = '10';
  }

  if (condition === 'part_risky') {
    if (primingColor === 'red') {
      // redLabel > 10, blueLabel < 10
      const redOptions = Array.from({length: 9}, (_, i) => i + 11); // 11-19
      const sampledRed = jsPsych.randomization.sampleWithoutReplacement(redOptions, 1)[0];
      redLabel = `${sampledRed}`;
      blueLabel = `${20 - sampledRed}`; // 1-9
    } else if (primingColor === 'blue') {
      // blueLabel > 10, redLabel < 10
      const blueOptions = Array.from({length: 9}, (_, i) => i + 11); // 11-19
      const sampledBlue = jsPsych.randomization.sampleWithoutReplacement(blueOptions, 1)[0];
      blueLabel = `${sampledBlue}`;
      redLabel = `${20 - sampledBlue}`; // 1-9
    } else {
      // black or other: random assignment, could be above or below 10 for either
      const options = [
        ...Array.from({length: 9}, (_, i) => i + 1),   // 1-9
        ...Array.from({length: 9}, (_, i) => i + 11)   // 11-19
      ];
      const sampled = jsPsych.randomization.sampleWithoutReplacement(options, 1)[0];
      blueLabel = `${sampled}`;
      redLabel = `${20 - sampled}`;
    }
  }

  

  // Fixation cross
  all_trials.push({
    type: 'html-keyboard-response',
    stimulus: '<div style="width:100vw; height:100vh; background-color:black; display:flex; align-items:center; justify-content:center;"><div style="color:white; font-size:48px;">+</div></div>',
    choices: jsPsych.NO_KEYS,
    trial_duration: FIXATION_DURATION
  });

 // Color priming screen
  all_trials.push({
    type: 'html-keyboard-response',
    stimulus: `<div style="width:100vw; height:100vh; background-color:${primingColor};"></div>`,
    choices: jsPsych.NO_KEYS,
    trial_duration: PRIMING_DURATION,
    data: { priming_color: primingColor }
  });

  // Decision screen
  all_trials.push({
    type: 'html-keyboard-response',
    stimulus: `
    <style>
      .option-square {
        width: 70px;
        height: 70px;
        border-radius: 10px;
        border: 2px solid white;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;
      }
      .option-square:hover {
        transform: scale(1.1);
        box-shadow: 0 0 10px white;
      }
      .decision-label {
        text-align: center;
        margin-bottom: 10px;
        font-size: 20px;
      }
    </style>
    <div style="color:white; background-color:black; height:100vh; padding-top:80px; font-size:22px;">
      <div style="margin-bottom: 50px; text-align: center; font-size: 26px;">
       <p>20 cards</p>
       <!-- <div style="display: flex; justify-content: center; gap: 80px;"> this is to show the stimuli squers side by side --> 
       <div style="display: flex; flex-direction: column; align-items: center; gap: 20px;"> <!-- this is to show the stimuli squers side by side -->
          <div style="border: 2px solid blue; width: 80px; height: 80px; font-size: 26px; line-height: 80px; border-radius: 10px;">${blueLabel}</div>
          <div style="border: 2px solid red; width: 80px; height: 80px; font-size: 26px; line-height: 80px; border-radius: 10px;">${redLabel}</div>
      </div>

      ${
      colorOnLeft
      // Colorful on LEFT, White on RIGHT
      ? `
         <div style="display: flex; justify-content: center; gap: 160px;">
      <!-- Colorful LEFT -->
      <div>
        <div class="decision-label">I bet 1.25 Dollars</div>
        <div style="display: flex; gap: 15px; justify-content: center;"> <!-- this is to show the push squers side by side -->
          <div style="display: flex; flex-direction: column; align-items: center;">
            <div class="option-square" style="background-color: blue;"></div>
            <div style="color:white; margin-top:6px; font-size:24px;">A</div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center;">
            <div class="option-square" style="background-color: red;"></div>
            <div style="color:white; margin-top:6px; font-size:24px;">S</div>
          </div>
        </div>
      </div>
      <!-- White RIGHT -->
      <div>
        <div class="decision-label">I receive 0.5 Dollars</div>
        <div style="display: flex; gap: 15px; justify-content: center;">  <!-- this is to show the push squers side by side -->
          <div style="display: flex; flex-direction: column; align-items: center;">
            <div class="option-square" style="background-color: white; border: 2px solid black;"></div>
            <div style="color:white; margin-top:6px; font-size:24px;">K</div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center;">
            <div class="option-square" style="background-color: white; border: 2px solid black;"></div>
            <div style="color:white; margin-top:6px; font-size:24px;">L</div>
          </div>
        </div>
      </div>
    </div>
    `
    // White LEFT, Colorful RIGHT
    : `
    <div style="display: flex; justify-content: center; gap: 160px;">
      <!-- White LEFT -->
      <div>
        <div class="decision-label">I receive 0.5 Dollars</div>
        <div style="display: flex; gap: 15px; justify-content: center;">
          <div style="display: flex; flex-direction: column; align-items: center;">
            <div class="option-square" style="background-color: white; border: 2px solid black;"></div>
            <div style="color:white; margin-top:6px; font-size:24px;">A</div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center;">
            <div class="option-square" style="background-color: white; border: 2px solid black;"></div>
            <div style="color:white; margin-top:6px; font-size:24px;">S</div>
          </div>
        </div>
      </div>
      <!-- Colorful RIGHT -->
      <div>
        <div class="decision-label">I bet 1.25 Dollars</div>
        <div style="display: flex; gap: 15px; justify-content: center;">
          <div style="display: flex; flex-direction: column; align-items: center;">
            <div class="option-square" style="background-color: blue;"></div>
            <div style="color:white; margin-top:6px; font-size:24px;">K</div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center;">
            <div class="option-square" style="background-color: red;"></div>
            <div style="color:white; margin-top:6px; font-size:24px;">L</div>
          </div>
        </div>
      </div>
    </div>
    `
      }  
        </div>
    </div>
    `,
    choices: jsPsych.NO_KEYS, // instead of ['a', 's', 'k', 'l']
    trial_duration: Trial_DURATION,
    data: {
      trial_index: i + 1,
      task: 'decision_trial',
      condition: condition,
      priming_color: primingColor,
      blueLabel: blueLabel,
      redLabel: redLabel,
      colorOnLeft: colorOnLeft // Save mapping in trial data

    },
    on_start: function(trial) {
      trial.data.start_time = performance.now();
    },
    on_load: function() {
  const keys = ['a', 's', 'k', 'l'];
  const start = performance.now();
  const handler = function(e) {
    const key = e.key.toLowerCase();
    if (!keys.includes(key)) return;

    // Figure out which square corresponds to the key
    // This assumes you use the same order for .option-square as the keys array:
    // 0: a, 1: s, 2: k, 3: l
    const squares = document.querySelectorAll('.option-square');
    const idx = keys.indexOf(key);
    if (squares[idx]) {
      squares[idx].style.boxShadow = '0 0 20px 8px yellow';
      squares[idx].style.transform = 'scale(1.3)';
    }

    document.removeEventListener('keydown', handler);
    setTimeout(() => {
      jsPsych.finishTrial({
        response: key,
        rt: performance.now() - start
      });
    }, 250); // Highlight for 250ms
  };
  document.addEventListener('keydown', handler);
},
    on_finish: function(data) {
      const key = data.response;
      data.choice = key_map[key];
      data.key_pressed = key;
      if (!data.choice) data.choice = 'no_response';
      if (!data.rt) data.rt = Trial_DURATION;
  }
  });
}
// console.log('all_trials:', all_trials);
////console.log('total_trials:', total_trials);

//console.log('all_trials.length:', all_trials.length); // Should be 12 if total_trials = 4

const n_all_trials = all_trials.length;
const first_half_trials = all_trials.slice(0, n_all_trials / 2);
const second_half_trials = all_trials.slice(n_all_trials / 2);

// console.log('first_half_trials:', first_half_trials);
// console.log('second_half_trials:', second_half_trials);

// The break screen trial:
const break_screen = {
  type: 'html-keyboard-response',
  stimulus: `
    <div style="
      width: 100vw; height: 100vh;
      display: flex; align-items: center; justify-content: center; background: #222;">
      <div style="
        background:rgb(7, 7, 7);
        border-radius: 18px;
       <!-- box-shadow: 0 4px 24px rgba(13, 199, 35, 0.15); -->
        padding: 48px 40px;
        max-width: 500px;
        text-align: center;">
        <span style="font-size: 2.3rem; font-weight: 500; color: #fff; line-height: 1.4;">
          You will now have a <span style="font-weight:700; color:#FFD600;">${break_duration_seconds_string}</span> seconds break<br>
          before the second part of the study.
        </span>
      </div>
    </div>
  `,
  choices: jsPsych.NO_KEYS,
  trial_duration:  break_seconds, // duration in ms
};

const preparation_screen = {
  type: 'html-keyboard-response',
  stimulus: `
    <div style="
      width: 100vw; height: 100vh;
      display: flex; align-items: center; justify-content: center; background: #222;">
      <div style="
        background:rgb(33, 38, 105);
        border-radius: 18px;
       <!-- box-shadow: 0 4px 24px rgba(13, 199, 35, 0.15); -->
        padding: 48px 40px;
        max-width: 500px;
        text-align: center;">
        <span style="font-size: 2.3rem; font-weight: 500; color: #fff; line-height: 1.4;">
          Get ready
        </span>
      </div>
    </div>
  `,
  choices: jsPsych.NO_KEYS,
  trial_duration: preparation_seconds, // duration in ms
};

// -------------------------------
// answer qeustions screen
// -------------------------------
const answer_questions = {
  type: 'html-keyboard-response',
  stimulus: '<div style="font-size:30px;">Please answer the following questions</div>',
  choices: jsPsych.NO_KEYS, 
  trial_duration: answer_qeustions_screen_duration

};

// -------------------------------
// Honesty Check
// -------------------------------
const Honesty = {
  type: 'html-button-response',
  stimulus: `
    <div style="font-size:22px; margin-bottom:30px;">
      In your honest opinion, should we use your data in our analysis?<br> This is not related to how well you performed, and will not affect your payment for participation, but whether you put in a reasonable effort.
    </div>
  `,
  choices: ['Yes, I put in a reasonable effort', 'Maybe, I was a little distracted', "No, I really wasn't paying attention"],
  button_html: '<button class="jspsych-btn" style="font-size:20px; padding:12px 24px;">%choice%</button>',
  data: { question_name: 'honesty' }, 
  on_finish: function(data) {
    // You can use data.response to handle branching logic later if needed
    console.log('Consent choice:', data.response); // 0, 1, or 2
  }
};

// -------------------------------
// Consecutively Check
// -------------------------------
const Consecutively = {
  type: 'html-button-response',
  stimulus: `
    <div style="font-size:22px; margin-bottom:30px;">
      Did you complete the study consecutively?
    </div>
  `,
  choices: ['Yes', "No"],
  button_html: '<button class="jspsych-btn" style="font-size:20px; padding:12px 24px;">%choice%</button>',
  data: { question_name: 'consecutively' }, 
  on_finish: function(data) {
    // You can use data.response to handle branching logic later if needed
    console.log('Consent choice:', data.response); // 0, 1, or 2
  }
};

// -------------------------------
// Disturbances Check
// -------------------------------
const Disturbances = {
  type: 'html-button-response',
  stimulus: `
    <div style="font-size:22px; margin-bottom:30px;">
      While completing the study, did you experience any external disturbances?
    </div>
  `,
  choices: ['Yes', "No"],
  button_html: '<button class="jspsych-btn" style="font-size:20px; padding:12px 24px;">%choice%</button>',
  on_finish: function(data) {
    // You can use data.response to handle branching logic later if needed
    console.log('Consent choice:', data.response); // 0, 1, or 2
  }
};

// -------------------------------
// Alone Check
// -------------------------------
const Alone = {
  type: 'html-button-response',
  stimulus: `
    <div style="font-size:22px; margin-bottom:30px;">
      Did you fill in this study alone or with someone else?
    </div>
  `,
  choices: ['Alone', "With someone else"],
  button_html: '<button class="jspsych-btn" style="font-size:20px; padding:12px 24px;">%choice%</button>',
  data: { question_name: 'alone' }, 
  on_finish: function(data) {
    // You can use data.response to handle branching logic later if needed
    console.log('Consent choice:', data.response); // 0, 1, or 2
  }
};

// -------------------------------
// Purpose
// -------------------------------
const Purpose = {
  type: 'survey-text',
  questions: [
    {
      prompt: "What do you think was the purpose of the study?",
      name: 'study_purpose',
      required: true
    }
  ],
  button_label: "Proceed"
};

// -------------------------------
// demographics
// -------------------------------
// -------------------------------
// Gender
// -------------------------------
const gender = {
  type: 'html-button-response',
  stimulus: `
    <div style="font-size:22px; margin-bottom:30px;">
      Please enter your gender:
    </div>
  `,
  choices: ['Man', 'Woman', 'Prefer not to say'],
  button_html: '<button class="jspsych-btn" style="font-size:20px; padding:12px 24px;">%choice%</button>',
  data: { question_name: 'gender' },  
  on_finish: function(data) {
    // You can use data.response to handle branching logic later if needed
    console.log('Consent choice:', data.response); // 0, 1, or 2
  }
};

// -------------------------------
// Attention Check
// -------------------------------
const Attention = {
  type: 'html-button-response',
  stimulus: `
    <div style="font-size:22px; margin-bottom:30px;">
      Please mark "Maybe":
    </div>
  `,
  choices: ['Yes', 'No', 'Maybe'],
  button_html: '<button class="jspsych-btn" style="font-size:20px; padding:12px 24px;">%choice%</button>',
   data: { question_name: 'Attention' }, 
  on_finish: function(data) {
    // You can use data.response to handle branching logic later if needed
    console.log('Consent choice:', data.response); // 0, 1, or 2
  }
};

// 1. Yellow screen
const yellowScreenTrial = {
  type: 'html-keyboard-response',
  stimulus: `
    <div style="background-color:yellow; width:100vw; height:100vh;"></div>
  `,
  choices: jsPsych.NO_KEYS,
  trial_duration: preparation_seconds,
};

// 2. Open question
const yellowScreen_question = {
  type: 'survey-text',
  questions: [
    {prompt: "What color did you just see? - pink, brown or yellow?", rows: 1, columns: 40}
  ],
  required: true,
  data: { question_name: 'color_questioh' }, 
  button_label: "Proceed"
};

// 2. Open question
const comments_qeustion = {
  type: 'survey-text',
  questions: [
    {prompt: "Do you have comments about the study?", rows: 2, columns: 40}
  ],
  required: false,
  data: { question_name: 'commetns' }, 
  button_label: "Proceed"
};
// -------------------------------
// Age
// -------------------------------
let valid_age = false;

const enter_age_screen = {
  type: 'survey-text',
  questions: [
    {
      prompt: "Please enter your age:",
      name: "age",
      required: true,
      input_type: "number",
      textbox_columns: 5,
      placeholder: "e.g. 25"
    }
  ],
  button_label: "Proceed",
  on_finish: function(data) {
    const response = data.response.age;
    const numericAge = Number(response);
    valid_age = !isNaN(numericAge) && numericAge >= age_min && numericAge <= age_max;
  }
};

const retry_age_screen = {
  timeline: [enter_age_screen],
  data: { question_name: 'age' }, 
  loop_function: function() {
    if (!valid_age) {
      alert("Please enter your in a valid number.");
      return true; // repeat screen
    }
    return false; // proceed
  }
};

function getTimestamp() {
  const now = new Date();
  // Pad with zeros
  const pad = n => n.toString().padStart(2, '0');
  const padMs = n => n.toString().padStart(3, '0');
  // Format: YYYY-MM-DD_HH:MM:SS:MSMS
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}:${padMs(now.getMilliseconds())}`;
}

const end_screen = {
  type: 'html-keyboard-response',
  stimulus: `
      <div style="text-align: center; font-weight: bold; font-size: 26px; margin-bottom: 20px;">
        Thank you for participating in the study!
      </div>
  `,
  choices: jsPsych.NO_KEYS, 
  trial_duration: welcome_screen_duration,
  on_finish: function() {
    // Debug: Show all data in console
    const timestamp = getTimestamp();
    jsPsych.data.addProperties({ experiment_end_time: timestamp });    
    console.log("DATA AT FINISH:", jsPsych.data.get().csv());
    window.location.href = prolific_redirect_url;
  }
};





// -------------------------------
// Start the experiment
// -------------------------------

console.log("total_trials:", total_trials);
console.log("all_trials.length:", all_trials.length);
console.log("first_half_trials.length:", first_half_trials.length);
console.log("second_half_trials.length:", second_half_trials.length);

let timeline;
if (sw_pavlovia) {
  timeline = [
    pavlovia_init,
    welcome_screen, consent_screen, instructions, example, preparation_screen,
    ...first_half_trials,
    break_screen, break_screen, break_screen, break_screen, break_screen, break_screen, preparation_screen,
    ...second_half_trials,
    answer_questions, Honesty, Consecutively, Disturbances, Alone, Purpose,
    gender, Attention, yellowScreenTrial, yellowScreen_question,
    retry_age_screen, comments_qeustion, pavlovia_finish, end_screen
  ];
} else {
  timeline = [
    welcome_screen, consent_screen, instructions, example, preparation_screen,
    ...first_half_trials,
    break_screen, preparation_screen,
    ...second_half_trials,
    answer_questions, Honesty, Consecutively, Disturbances, Alone, Purpose,
    gender, Attention, yellowScreenTrial, yellowScreen_question,
    retry_age_screen, comments_qeustion, end_screen
  ];
}
 

// --- Actually run the experiment ---
jsPsych.init({
  timeline: timeline,
    on_finish: function() {
    jsPsych.data.addProperties({ experiment_end_time: getTimestamp() });
    }
  //on_finish: handleExperimentFinish // If defined in config.js
});


