import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cmlib import *
f=Field('crit','Critical thinking and statistics',{"reasoning":"Reasoning and persuasion","probability":"Probability and risk","numbers":"Reading numbers","studies":"Judging studies and evidence","tools":"Thinking tools"})
c=f.c
c("claims_and_evidence","Claims and evidence","reasoning","A claim is only as strong as its evidence; anecdotes, testimonials, and data carry very different weight.",[],
  "Your uncle's friend cured his back pain with magnets. Why isn't that evidence that magnets work?",
  [L("health.placebo_effect",A,"Many health anecdotes are placebo or natural recovery.")],["Stanford History Education Group (Civic Online Reasoning)","Khan Academy"])
c("arguments_and_fallacies","Arguments and common fallacies","reasoning","Spotting broken reasoning: straw man, false dilemma, ad hominem, appeal to nature, slippery slope.",["claims_and_evidence"],
  "\"It's natural, so it's safe.\" Arsenic is natural. What's wrong with the argument?",
  [L("health.dose_and_toxicity",A,"Appeal to nature fails on toxicity.")],["Stanford Encyclopedia of Philosophy","Internet Encyclopedia of Philosophy"])
c("cognitive_biases","Cognitive biases","reasoning","Systematic thinking errors like confirmation bias, availability, anchoring, and status quo bias.",["claims_and_evidence"],
  "After a plane crash makes the news, many people choose to drive instead. Why is that the riskier choice?",
  [L("econ.behavioral_biases",A,"Biases applied to money and markets."),L("pf.money_psychology",A,"Biases in everyday money decisions.")],["Nobel Prize summary (Kahneman 2002)","Kahneman, Thinking, Fast and Slow"])
c("framing_effects","Framing effects","reasoning","The same facts presented differently (gain vs. loss, monthly vs. total) lead to different choices.",["cognitive_biases"],
  "Surgery with a '90% survival rate' sounds better than one with a '10% death rate.' They're identical. Why do people pick differently?",
  [L("pf.car_loans",A,"Monthly payment framing."),L("health.screening_tradeoffs",A,"How test results are framed changes patient choices.")],["McNeil et al. (1982), New England Journal of Medicine","Tversky and Kahneman (1981), Science"])
c("persuasion_red_flags","Persuasion and manipulation tactics","reasoning","Urgency, scarcity, authority, reciprocity, and social proof are levers sellers and scammers pull.",["cognitive_biases"],
  "Why does 'Only 2 rooms left at this price!' make you book faster?",
  [L("pf.investment_scams",A,"The playbook behind investment fraud."),L("pf.identity_theft",A,"Phishing relies on urgency and fake authority."),L("econ.bubbles_and_crashes",A,"Social proof fuels bubbles.")],["FTC","Cialdini, Influence"])
c("evaluating_sources","Evaluating sources","reasoning","Check who's behind a claim, what experts broadly agree on, and whether primary sources back it up.",["claims_and_evidence"],
  "Professional fact-checkers judge a website faster than PhD historians. What do they do differently?",
  [L("health.reading_health_news",A,"Vetting health claims and studies.")],["Stanford History Education Group (Wineburg and McGrew, 2017)"])
c("probability_basics","Probability basics","probability","Probability measures how likely something is, from 0 to 1, and combining probabilities follows simple rules.",[],
  "In a room of just 23 people, there's a better than even chance two share a birthday. How?",
  [L("health.genetics_and_inheritance",A,"Inheritance odds are probability problems.")],["Khan Academy (Statistics and Probability)","OpenStax Introductory Statistics"])
c("probability_over_time","Rare events add up","probability","A 1% yearly risk becomes a 26% chance over 30 years; small odds compound with repetition.",["probability_basics"],
  "A '100-year flood' hit the same town twice in ten years. Was the label wrong?",
  [L("pf.emergency_fund",A,"Some emergency is nearly certain over a decade."),L("home.drainage_and_grading",A,"Flood odds over a 30-year mortgage."),L("pf.home_renters_insurance",A,"Why flood coverage matters even in 'low-risk' zones.")],["USGS","FEMA"])
c("expected_value","Expected value","probability","Weigh each outcome by its probability to find what a choice is worth on average.",["probability_basics"],
  "A lottery ticket costs $2 and the jackpot is $500 million. Why is buying one still a losing bet on average?",
  [L("pf.insurance_basics",A,"Insurance is negative expected value but still wise."),L("econ.marginal_thinking",P,"Both weigh gains against costs.")],["Khan Academy (Statistics and Probability)"])
c("risk_and_variance","Risk and variance","probability","Two choices with the same average can differ hugely in how widely outcomes swing.",["expected_value"],
  "Why might you pay to avoid a gamble even when the average payoff is positive?",
  [L("pf.diversification",A,"Spreading risk to reduce variance."),L("pf.asset_allocation",A,"Matching variance to time horizon.")],["OpenStax Introductory Statistics"])
c("law_of_large_numbers","The law of large numbers","probability","Averages over many trials settle near the true value, though small samples swing wildly.",["probability_basics"],
  "Casinos lose to individual gamblers every night. Why do they never lose overall?",
  [L("pf.insurance_basics",A,"Why insurers can predict total claims.")],["OpenStax Introductory Statistics"])
c("randomness_and_streaks","Randomness and streaks","probability","Random sequences contain more streaks than people expect, fueling the gambler's fallacy and false patterns.",["law_of_large_numbers"],
  "A coin lands heads 6 times in a row. Is tails now 'due'?",
  [L("pf.market_volatility",A,"Market streaks invite false timing signals.")],["OpenStax Introductory Statistics"])
c("base_rates","Base rates","probability","How common something is to begin with matters more than people think, especially for tests and predictions.",["probability_basics"],
  "A test for a rare disease is 99% accurate and you test positive. Why might you still probably not have it?",
  [L("health.screening_tradeoffs",A,"False positives in medical screening."),L("pf.credit_scores",A,"Lenders price risk from group default rates."),L("pf.disability_insurance",A,"Real odds of disability vs. death.")],["Gigerenzer, Calculated Risks","Khan Academy (Statistics and Probability)"])
c("bayesian_updating","Updating beliefs with evidence","probability","Strong beliefs should shift a little with weak evidence and a lot with strong evidence, starting from the base rate.",["base_rates"],
  "A doctor orders a second test after a positive result. Why does that help so much?",
  [L("health.screening_tradeoffs",A,"Why follow-up testing is standard.")],["Stanford Encyclopedia of Philosophy (Bayes' Theorem)"])
c("averages_and_spread","Averages and spread","numbers","Mean, median, and range tell different stories, especially when a few extreme values skew the data.",[],
  "Bill Gates walks into a bar, and the average patron is now a billionaire. Which average still tells the truth?",
  [L("econ.inflation",A,"CPI is an average basket."),L("pf.retirement_planning",A,"Median vs. average savings figures.")],["OpenStax Introductory Statistics"])
c("distributions","Distributions and tails","numbers","Data falls into shapes like the bell curve or skewed and fat-tailed distributions, which change what 'typical' means.",["averages_and_spread"],
  "Heights follow a bell curve, but wealth doesn't. Why does that difference matter?",
  [L("pf.market_volatility",A,"Market crashes are more common than a bell curve predicts."),L("health.blood_pressure",A,"'Normal ranges' come from population distributions.")],["OpenStax Introductory Statistics"])
c("exponential_growth","Exponential growth","numbers","Things that grow by a percentage double on a schedule, and people badly underestimate how fast that gets big.",[],
  "Fold a sheet of paper 42 times and it would reach the Moon. How?",
  [L("pf.compound_interest",A,"Compounding money."),L("health.bacterial_growth",A,"Bacterial doubling in food."),L("econ.hyperinflation_and_deflation",A,"Prices running away.")],["Khan Academy (Math)"])
c("misleading_comparisons","Misleading comparisons","numbers","Wrong denominators, cherry-picked baselines, and per-total vs. per-person comparisons create false impressions.",["averages_and_spread"],
  "California has far more car crashes than Wyoming. Does that mean Californians are worse drivers?",
  [L("econ.gdp",A,"Total vs. per-person GDP."),L("econ.nominal_vs_real",A,"Comparing dollars across decades.")],["OpenStax Introductory Statistics"])
c("relative_vs_absolute_risk","Relative vs. absolute risk","numbers","'Doubles your risk' can mean going from 1 in a million to 2 in a million; always ask for the absolute numbers.",["misleading_comparisons","probability_basics"],
  "A headline says bacon raises cancer risk by 18%. Should you panic?",
  [L("health.reading_health_news",A,"Decoding health headlines."),L("health.risk_factors",A,"Sizing lifestyle risks.")],["National Cancer Institute","Gigerenzer, Risk Savvy"])
c("misleading_graphs","Misleading graphs","numbers","Truncated axes, cherry-picked time windows, and distorted visuals can make small changes look huge.",["misleading_comparisons"],
  "A chart shows a bar twice as tall as another, yet the numbers differ by 3%. How?",
  [L("pf.market_volatility",A,"Short windows on stock charts mislead.")],["OpenStax Introductory Statistics"])
c("correlation_vs_causation","Correlation vs. causation","studies","Two things moving together doesn't mean one causes the other.",["claims_and_evidence","averages_and_spread"],
  "Ice cream sales and drownings rise together. Does ice cream cause drowning?",
  [L("health.reading_health_news",A,"Most nutrition headlines are correlations."),L("pf.credit_scores",A,"Scores predict without measuring cause.")],["OpenStax Introductory Statistics"])
c("confounding_variables","Confounding variables","studies","A hidden third factor that drives both things you're comparing.",["correlation_vs_causation"],
  "People who drink moderately often look healthier than people who don't drink at all. What could explain that besides the alcohol?",
  [L("health.risk_factors",A,"Lifestyle studies are full of confounders."),L("econ.human_capital",A,"Why degree earnings are hard to interpret.")],["OpenStax Introductory Statistics"])
c("sampling_and_bias","Samples and sampling bias","studies","Who gets measured shapes the result; a biased sample gives confident wrong answers.",["averages_and_spread"],
  "In 1936 a magazine polled over 2 million people and predicted the wrong presidential winner by a landslide. How?",
  [L("health.reading_health_news",A,"Studies on mice or tiny groups don't generalize.")],["OpenStax Introductory Statistics"])
c("survivorship_bias","Survivorship bias","studies","Looking only at winners hides the failures that would change the conclusion.",["sampling_and_bias"],
  "In WWII, analysts studied bullet holes on returning planes. Why was armoring those spots the wrong idea?",
  [L("pf.index_funds_and_fees",A,"Fund track records exclude closed funds."),L("econ.efficient_markets",A,"Star investors' records mislead.")],["OpenStax Introductory Statistics"])
c("regression_to_the_mean","Regression to the mean","studies","Extreme results tend to be followed by more ordinary ones, which fools people into seeing cause and effect.",["randomness_and_streaks","distributions"],
  "Athletes on magazine covers often slump the next season. Is there a cover curse?",
  [L("health.placebo_effect",A,"People seek treatment at their worst, then naturally improve.")],["OpenStax Introductory Statistics"])
c("controlled_experiments","Controlled experiments","studies","Randomized trials with control groups and blinding are the best way to test what causes what.",["confounding_variables"],
  "Why do drug trials give some patients a sugar pill?",
  [L("health.placebo_effect",A,"The placebo effect is why controls matter."),L("health.medications_and_dosage",A,"How drugs are approved.")],["NIH","FDA"])
c("statistical_significance","Statistical significance","studies","A 'significant' result is one unlikely to be chance alone; it says nothing about whether the effect is large or important.",["controlled_experiments","law_of_large_numbers"],
  "A study finds a 'significant' effect of a supplement on weight loss: half a pound over a year. Is that a big deal?",
  [L("health.reading_health_news",A,"Significant isn't the same as meaningful.")],["American Statistical Association statement on p-values (2016)"])
c("uncertainty_and_ranges","Uncertainty and margins of error","studies","Estimates come with ranges; a poll at 48% vs. 46% with a 3-point margin is a toss-up.",["sampling_and_bias","distributions"],
  "A poll shows one candidate ahead by 2 points with a 3-point margin of error. Who's winning?",
  [L("pf.retirement_planning",A,"Plans should use ranges."),L("econ.business_cycle",A,"Economic forecasts are uncertain.")],["Pew Research Center","OpenStax Introductory Statistics"])
c("evidence_hierarchy","The hierarchy of evidence","studies","Anecdotes, observational studies, randomized trials, and meta-analyses differ greatly in how much they prove.",["controlled_experiments"],
  "One study says coffee is good for you and the next says it's bad. How do you decide what to believe?",
  [L("health.reading_health_news",A,"Weighing nutrition claims.")],["Cochrane","NIH"])
c("publication_bias_and_replication","Publication bias and replication","studies","Exciting results get published more, and many fail to hold up when repeated.",["statistical_significance","survivorship_bias"],
  "When psychologists repeated 100 published studies, only about 4 in 10 got the same result. Why?",
  [L("health.reading_health_news",A,"Why single studies shouldn't change your habits.")],["Open Science Collaboration (2015), Science"])
c("falsifiability","Testable claims","tools","A claim that no possible evidence could disprove isn't a scientific claim.",["claims_and_evidence","controlled_experiments"],
  "\"This supplement works, but only if you truly believe in it.\" Why should that sentence worry you?",
  [L("health.placebo_effect",A,"Unfalsifiable health claims.")],["Stanford Encyclopedia of Philosophy (Karl Popper)"])
c("fermi_estimation","Estimation and sanity checks","tools","Rough math with round numbers can check whether a claim is even plausible.",["uncertainty_and_ranges"],
  "How many piano tuners are in Chicago? You can get close without looking it up. How?",
  [L("phys.units_and_measurement",F,"Orders of magnitude and units."),L("home.electrical_load",A,"Estimating whether a circuit can handle an appliance.")],["Khan Academy","Weinstein and Adam, Guesstimation"])
c("models_and_assumptions","Models and assumptions","tools","Every model simplifies reality; its answers are only as good as its assumptions.",["uncertainty_and_ranges"],
  "A retirement calculator says you'll have $2 million. What did it assume to get there?",
  [L("pf.retirement_planning",A,"Retirement projections are models."),L("phys.newtons_laws",P,"Physics models also hold only within limits.")],["OpenStax Introductory Statistics"])
c("decision_making_under_uncertainty","Deciding under uncertainty","tools","Good decisions can turn out badly; judge choices by the information and odds at the time.",["expected_value","risk_and_variance","cognitive_biases"],
  "A poker player makes the right call and still loses the hand. Was it a bad decision?",
  [L("econ.game_theory",A,"Choices that depend on others' choices."),L("pf.asset_allocation",A,"Investing without knowing the future.")],["Annie Duke, Thinking in Bets"])
f.finish(sys.argv[1])
