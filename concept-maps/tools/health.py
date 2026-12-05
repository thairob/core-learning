import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cmlib import *
f=Field('health','Health and the body',{"body":"How the body works","nutrition":"Food and energy","lifestyle":"Exercise, sleep, and habits","germs":"Germs and immunity","chronic":"Chronic disease","medicine":"Medicine and evidence","safety":"Injuries and emergencies","prevention":"Prevention and aging"})
c=f.c
c("cells_and_organs","Cells, tissues, and organs","body","The body is built from cells grouped into tissues, organs, and systems that depend on each other.",[],
  "Many of your cells are replaced every few weeks or years, yet some neurons last your whole life. Are you the same body you were 10 years ago?",
  [L("home.how_a_house_works",P,"Systems that depend on each other, in a different setting.")],["NIH (MedlinePlus)","OpenStax Anatomy and Physiology"])
c("hormones_and_feedback","Feedback loops and hormones","body","The body holds temperature, blood sugar, and more in narrow ranges using feedback loops, often run by hormones.",["cells_and_organs"],
  "Your house thermostat and your body use the same trick to stay stable. What is it?",
  [L("econ.monetary_policy",P,"The Fed uses a feedback loop to steer inflation."),L("home.furnaces",P,"A thermostat is a feedback controller.")],["OpenStax Anatomy and Physiology"])
c("heart_and_circulation","The heart and circulation","body","The heart pumps blood through arteries, capillaries, and veins, delivering oxygen and removing waste.",["cells_and_organs"],
  "Your heart beats about 100,000 times a day. What's it actually pushing, and where?",
  [L("phys.fluid_flow",F,"Narrower vessels mean less flow."),L("phys.pressure",F,"Blood moves from high to low pressure.")],["American Heart Association","NIH (NHLBI)"])
c("blood_pressure","Blood pressure","body","The pressure of blood on artery walls during and between beats; high readings strain the heart and vessels for years before symptoms.",["heart_and_circulation"],
  "What do the two numbers in a reading like 120/80 actually measure?",
  [L("phys.pressure",F,"Pressure as force on an area."),L("crit.distributions",A,"'Normal' cutoffs come from population data.")],["American Heart Association","CDC"])
c("lungs_and_breathing","The lungs and breathing","body","Breathing swaps oxygen for carbon dioxide; the urge to breathe is driven mostly by rising CO2.",["heart_and_circulation"],
  "Why does your urge to breathe come from too much carbon dioxide, not too little oxygen?",
  [L("phys.atmospheric_pressure",F,"Breathing works by changing chest pressure."),L("home.carbon_monoxide",A,"CO blocks oxygen transport.")],["NIH (NHLBI)","American Lung Association"])
c("nervous_system","The nervous system","body","The brain, spinal cord, and nerves carry electrical and chemical signals that control the body.",["cells_and_organs"],
  "Why do you pull your hand off a hot stove before you feel the pain?",
  [L("phys.charge_and_current",F,"Nerves signal with moving charge.")],["NIH (NINDS)","OpenStax Anatomy and Physiology"])
c("bones_and_muscles","Bones and muscles","body","Bones and muscles adapt to the loads you put on them, getting stronger with use and weaker without it.",["cells_and_organs"],
  "Astronauts lose bone mass in space. What does that say about how bones stay strong?",
  [L("phys.gravity_and_weight",F,"Weight-bearing load signals bones to strengthen."),L("phys.center_of_mass_and_torque",F,"Leverage and spine load when lifting.")],["NIH (NIAMS)","NASA"])
c("body_temperature","Body temperature control","body","Shivering, sweating, and blood flow changes keep your core near 98.6°F (37°C).",["hormones_and_feedback"],
  "Why do you shiver when you're cold and flush red when you're hot?",
  [L("phys.heat_transfer",F,"How the body sheds or keeps heat."),L("phys.phase_changes",F,"Evaporating sweat carries heat away.")],["OpenStax Anatomy and Physiology"])
c("genetics_and_inheritance","Genes and inheritance","body","Genes are instructions inherited from both parents; most traits and diseases involve many genes plus environment.",["cells_and_organs"],
  "Two brown-eyed parents can have a blue-eyed child. How?",
  [L("crit.probability_basics",F,"Inheritance odds are probability."),L("crit.confounding_variables",A,"Separating genes from shared environment.")],["NIH (National Human Genome Research Institute)","MedlinePlus Genetics"])
c("immune_system","The immune system","body","Innate defenses respond fast and generally; adaptive immunity learns specific invaders and remembers them.",["cells_and_organs"],
  "Why do most people catch chickenpox only once?",
  [L("crit.bayesian_updating",P,"Memory cells update the body's 'beliefs' about threats.")],["NIH (NIAID)","OpenStax Anatomy and Physiology"])
c("hearing","Hearing and noise","body","Tiny hair cells in the inner ear turn sound into signals, and loud noise destroys them permanently.",["nervous_system"],
  "Why does ringing in your ears after a concert matter?",
  [L("phys.sound_and_decibels",F,"How decibels and exposure time add up.")],["NIDCD","NIOSH"])
c("skin_and_sun","Skin and the sun","body","Skin protects and regulates the body; UV radiation damages its DNA, causing aging and skin cancer.",["cells_and_organs"],
  "You can get sunburned on a cloudy day. How?",
  [L("phys.ionizing_radiation",F,"UV has enough energy to damage DNA.")],["American Academy of Dermatology","CDC","National Cancer Institute"])
c("metabolism_and_energy_balance","Metabolism and energy balance","nutrition","Calories in vs. calories out decides weight change over time, though appetite and metabolism adjust in response.",["cells_and_organs"],
  "Your brain is about 2% of your body weight. Why does it use around 20% of your energy?",
  [L("phys.work_and_energy",F,"Food energy obeys conservation of energy."),L("phys.energy_and_power",P,"A resting body runs at roughly 100 watts."),L("pf.cash_flow",P,"Same in-minus-out logic as a budget.")],["NIH (NIDDK)","OpenStax Anatomy and Physiology"])
c("macronutrients","Protein, carbs, and fat","nutrition","The three macronutrients supply energy and building material, each in different ways.",["metabolism_and_energy_balance"],
  "A gram of fat has more than twice the calories of a gram of sugar. Why?",
  [L("crit.evaluating_sources",A,"Diet trends vs. nutrition consensus.")],["USDA Dietary Guidelines for Americans","Harvard T.H. Chan School of Public Health (Nutrition Source)"],["Dietary guideline updates"])
c("blood_sugar_and_insulin","Blood sugar and insulin","nutrition","Insulin moves sugar from blood into cells; when cells stop responding well, blood sugar stays high.",["macronutrients","hormones_and_feedback"],
  "Why do doctors check an 'A1C' instead of relying on a single blood sugar test?",
  [L("crit.averages_and_spread",F,"A1C is an average over about three months.")],["CDC","NIH (NIDDK)","American Diabetes Association"])
c("micronutrients_and_supplements","Vitamins, minerals, and supplements","nutrition","Small amounts of vitamins and minerals are essential, but most people eating a varied diet don't benefit from supplements.",["macronutrients"],
  "Sailors once died of scurvy on long voyages. What were they missing, and do most people today need vitamin pills?",
  [L("crit.evidence_hierarchy",F,"Large trials of supplements mostly found no benefit."),L("econ.information_asymmetry",A,"Supplements aren't FDA-approved before sale.")],["NIH Office of Dietary Supplements","USPSTF","FDA"])
c("fiber_and_gut","Fiber and the gut","nutrition","Fiber passes mostly undigested but feeds gut bacteria, slows sugar absorption, and is linked to lower disease risk.",["macronutrients"],
  "Fiber passes through you mostly undigested. Why is it still important?",
  [L("crit.correlation_vs_causation",A,"Much fiber evidence is observational.")],["USDA Dietary Guidelines for Americans","Harvard T.H. Chan School of Public Health (Nutrition Source)"])
c("body_composition","Body weight and composition","nutrition","Weight alone hides how much is fat vs. muscle; BMI is a rough screening tool, and waist size adds information.",["metabolism_and_energy_balance","bones_and_muscles"],
  "Two people weigh exactly the same, but one is far healthier. How can BMI miss that?",
  [L("phys.buoyancy",F,"Underwater weighing measures body fat."),L("crit.averages_and_spread",A,"BMI was built from population averages.")],["CDC","NIH (NHLBI)"])
c("exercise_and_fitness","Exercise and cardiovascular fitness","lifestyle","Regular aerobic activity strengthens the heart and is linked to longer life, even without weight loss.",["heart_and_circulation","bones_and_muscles"],
  "Why is regular brisk walking linked to a longer life, even for people who don't lose weight?",
  [L("econ.human_capital",P,"Health as an investment that pays off over decades."),L("crit.confounding_variables",A,"Active people differ in other ways too.")],["Physical Activity Guidelines for Americans (HHS)","CDC"],["Guideline updates"])
c("strength_training","Strength training","lifestyle","Resistance training builds and preserves muscle and bone, which matters more with age.",["bones_and_muscles","exercise_and_fitness"],
  "Adults gradually lose muscle starting in their 30s. Why does strength training matter more as you age, not less?",
  [L("phys.newtons_laws",F,"Load and force on muscles."),L("pf.compound_interest",P,"Early gains compound over decades.")],["Physical Activity Guidelines for Americans (HHS)","NIH (National Institute on Aging)"])
c("sleep","Sleep","lifestyle","Sleep restores the brain and body; chronic short sleep impairs judgment, mood, and long-term health.",["nervous_system"],
  "After about 17 to 19 hours awake, reaction times can match a blood alcohol level of 0.05%. Why?",
  [L("crit.cognitive_biases",A,"Tired brains make more biased decisions.")],["CDC","NIH (NHLBI)","Williamson and Feyer (2000)"])
c("stress_response","The stress response","lifestyle","Stress hormones prepare you for action; useful in short bursts, harmful when they never switch off.",["hormones_and_feedback","nervous_system"],
  "Your heart pounds before a big presentation. Why is that useful once and harmful if it never stops?",
  [L("pf.money_psychology",A,"Money is a leading source of stress.")],["American Psychological Association","NIH (NIMH)"])
c("habit_formation","How habits form","lifestyle","Habits form from repeated cue, routine, and reward; changing cues and environment works better than willpower.",["nervous_system"],
  "New Year's resolutions often fade within weeks. Why do some habits stick and others don't?",
  [L("econ.behavioral_biases",F,"Present bias explains skipped workouts."),L("pf.money_psychology",P,"Same mechanisms drive spending habits."),L("econ.incentives",F,"Rewards shape behavior.")],["American Psychological Association","Lally et al. (2010), European Journal of Social Psychology"])
c("bacterial_growth","Bacteria and food safety","germs","Bacteria can double every 20 minutes in warm food, which is why the 40 to 140°F danger zone and the 2-hour rule exist.",["immune_system"],
  "Why does food left out for more than 2 hours become risky to eat?",
  [L("crit.exponential_growth",F,"Doubling makes small numbers huge fast."),L("pf.compound_interest",P,"Same doubling math as compound interest."),L("home.water_heaters",A,"Low water heater settings can grow Legionella.")],["USDA Food Safety and Inspection Service","FDA","CDC"])
c("viruses_and_infection","Viruses and how infections spread","germs","Viruses hijack your cells to copy themselves and spread by air, contact, food, or blood.",["immune_system"],
  "Why don't antibiotics work on a cold?",
  [L("crit.exponential_growth",A,"Outbreaks grow exponentially at first.")],["CDC","NIH (NIAID)"])
c("vaccines","Vaccines","germs","Vaccines train adaptive immunity safely, and high coverage protects people who can't be vaccinated.",["immune_system","viruses_and_infection"],
  "How can a shot of something harmless teach your body to fight a disease it's never met?",
  [L("econ.externalities",A,"Herd immunity is a positive externality."),L("crit.relative_vs_absolute_risk",A,"Comparing disease risks to side-effect risks.")],["CDC","WHO","FDA"],["Recommended schedules"])
c("antibiotics_and_resistance","Antibiotics and resistance","germs","Antibiotics kill bacteria, and overuse lets resistant strains survive and spread.",["bacterial_growth"],
  "Why do doctors tell you to use antibiotics only when you truly need them?",
  [L("econ.public_goods",P,"Antibiotic effectiveness is a shared resource that overuse depletes.")],["CDC","WHO"])
c("chronic_disease","Chronic disease","chronic","Heart disease, cancer, and other slow-developing conditions now cause most deaths in the U.S.",["heart_and_circulation","blood_sugar_and_insulin"],
  "Heart disease and cancer have been the top two causes of U.S. deaths for decades. Why do slow diseases now kill more people than infections?",
  [L("pf.disability_insurance",A,"Most long disabilities come from illness."),L("crit.probability_over_time",F,"Small yearly risks add up over decades.")],["CDC (National Center for Health Statistics)"],["Leading-cause rankings"])
c("risk_factors","Risk factors","chronic","Smoking, inactivity, poor diet, alcohol, and high blood pressure drive much of chronic disease; some risks are far larger than others.",["chronic_disease"],
  "Smoking raises lung cancer risk roughly 15 to 30 times. Why are other risk factors so much harder to pin down?",
  [L("crit.relative_vs_absolute_risk",F,"Sizing risks honestly."),L("crit.confounding_variables",F,"Lifestyle studies are full of confounders."),L("econ.elasticity",A,"Why cigarette taxes reduce teen smoking.")],["CDC","National Cancer Institute"])
c("cardiovascular_disease","Heart disease and stroke","chronic","Plaque builds in arteries over decades; heart attacks and strokes happen when blood flow is suddenly blocked.",["blood_pressure","chronic_disease"],
  "Most heart attacks happen when a fatty plaque ruptures and a clot forms. Why does that make cholesterol and blood pressure matter?",
  [L("phys.fluid_flow",F,"Narrowed arteries restrict flow.")],["American Heart Association","NIH (NHLBI)","CDC"])
c("type2_diabetes","Type 2 diabetes","chronic","Insulin resistance leads to high blood sugar that damages vessels and nerves, often silently for years.",["blood_sugar_and_insulin","chronic_disease"],
  "Type 2 diabetes often has no symptoms for years. How can that be?",
  [L("crit.base_rates",A,"Many cases go undiagnosed."),L("pf.health_plan_terms",A,"Chronic conditions make out-of-pocket maximums matter.")],["CDC","NIH (NIDDK)","American Diabetes Association"])
c("cancer_basics","How cancer works","chronic","Cancer is many diseases sharing one feature: cells whose DNA damage lets them grow out of control.",["genetics_and_inheritance","chronic_disease"],
  "Cancer isn't one disease. Why does that make a single 'cure for cancer' unlikely?",
  [L("home.radon",A,"Radon is a major cause of lung cancer."),L("phys.ionizing_radiation",F,"Radiation can damage DNA.")],["National Cancer Institute","American Cancer Society"])
c("allergies_and_asthma","Allergies and asthma","chronic","The immune system overreacts to harmless things like pollen or dust mites; in asthma, airways tighten and swell.",["immune_system","lungs_and_breathing"],
  "Why does your immune system attack harmless pollen?",
  [L("home.mold",A,"Mold triggers allergies and asthma."),L("home.ventilation_and_humidity",A,"Humidity drives dust mites and mold.")],["NIH (NIAID)","American Academy of Allergy, Asthma and Immunology","CDC"])
c("mental_health_basics","Mental health basics","chronic","Depression and anxiety are common, diagnosable conditions with effective treatments, diagnosed by symptoms and duration.",["stress_response"],
  "Depression and anxiety are among the most common health conditions. How are they diagnosed without a blood test?",
  [L("crit.evaluating_sources",A,"Telling evidence-based treatments from fads.")],["NIH (NIMH)","American Psychological Association"])
c("placebo_effect","The placebo effect","medicine","Expectation and natural recovery can make people feel better after inactive treatments, mostly for symptoms like pain.",["nervous_system"],
  "Sugar pills can reduce reported pain in some trials. What does that tell us, and what doesn't it?",
  [L("crit.controlled_experiments",F,"Why trials need control groups."),L("crit.regression_to_the_mean",F,"People seek treatment at their worst.")],["NIH (NCCIH)","Harvard Health Publishing"])
c("dose_and_toxicity","The dose makes the poison","medicine","Almost anything is harmful at a high enough dose, and some things, like lead, are harmful at very low doses.",["cells_and_organs"],
  "Drinking too much water too fast can kill you. Does that make water toxic?",
  [L("crit.arguments_and_fallacies",A,"'Natural' and 'chemical' tell you nothing about safety."),L("home.lead_and_asbestos",A,"Lead paint in older homes.")],["CDC (ATSDR)","FDA"])
c("medications_and_dosage","How medications work","medicine","Drugs act on specific targets; dose, timing, food, and other drugs change how well and how safely they work.",["dose_and_toxicity"],
  "Why do some medicines say 'take with food' and others 'take on an empty stomach'?",
  [L("crit.controlled_experiments",F,"How drugs are tested before approval."),L("pf.health_plan_terms",A,"Drug costs depend on your plan's tiers.")],["FDA","NIH (MedlinePlus)"])
c("medical_imaging","Medical imaging","medicine","X-rays, CT, MRI, and ultrasound see inside the body in different ways, with different costs and risks.",["cells_and_organs"],
  "When is an MRI used instead of an X-ray, and why does one use radiation while the other doesn't?",
  [L("phys.ionizing_radiation",F,"X-ray and CT radiation dose."),L("phys.magnetism_and_induction",F,"How MRI magnets work."),L("phys.waves",F,"Ultrasound uses sound waves.")],["FDA","Radiological Society of North America (RadiologyInfo)"])
c("screening_tradeoffs","Screening tests and their tradeoffs","medicine","Screening can catch disease early, but false positives and overdiagnosis mean more screening isn't always better.",["cancer_basics"],
  "If screening finds cancer early, why don't experts recommend screening everyone for everything?",
  [L("crit.base_rates",F,"False positives dominate when a disease is rare."),L("crit.bayesian_updating",F,"Why follow-up tests matter."),L("crit.framing_effects",A,"How results are framed changes decisions.")],["USPSTF","National Cancer Institute"],["Screening recommendations"])
c("reading_health_news","Reading health news","medicine","Most health headlines come from single, often observational studies; know what to check before changing your habits.",["placebo_effect"],
  "A headline says red wine is good for your heart. What should you ask before you pour a glass?",
  [L("crit.correlation_vs_causation",F,"Most nutrition headlines are correlations."),L("crit.relative_vs_absolute_risk",F,"Decoding risk numbers."),L("crit.evidence_hierarchy",F,"How much one study proves."),L("crit.publication_bias_and_replication",F,"Why single studies flip.")],["Health News Review archive","NIH"])
c("injury_prevention","Injury prevention","safety","Most serious injuries come from falls, crashes, and poisonings, and simple precautions prevent many of them.",["bones_and_muscles"],
  "Falls send more older adults to the ER than any other injury. What actually prevents them?",
  [L("phys.momentum_and_collisions",F,"Spreading impact over time reduces force."),L("phys.kinetic_energy",F,"Why speed matters so much in crashes."),L("home.ladder_and_tool_safety",A,"Preventing falls at home.")],["CDC (Injury Center)","NHTSA"])
c("burns_and_heat_illness","Burns and heat illness","safety","Burn severity depends on heat delivered and contact time; heat stroke is an emergency when the body can't shed heat.",["body_temperature"],
  "Why is heat stroke an emergency when heat exhaustion usually isn't?",
  [L("phys.temperature_and_heat",F,"Heat vs. temperature in burns."),L("phys.phase_changes",F,"Humidity blocks sweat cooling."),L("home.water_heaters",A,"Scalds from hot tap water.")],["CDC","American Red Cross","National Weather Service"])
c("electric_shock","Electric shock","safety","Current through the body can stop the heart or cause deep burns; never touch someone still in contact with the source.",["nervous_system","heart_and_circulation"],
  "If someone is being shocked, why shouldn't you grab them?",
  [L("phys.electric_shock",F,"Why current, driven by voltage, is what injures."),L("home.gfci_and_afci",A,"GFCIs prevent most household electrocutions.")],["OSHA","American Red Cross"])
c("preventive_care","Preventive care","prevention","Evidence-based screenings, vaccines, and checkups by age, and who decides what's recommended.",["screening_tradeoffs","cardiovascular_disease"],
  "Which checkups and screenings actually matter at your age, and who decides?",
  [L("pf.health_plan_terms",A,"Many plans cover preventive care at no cost."),L("home.maintenance_schedule",P,"Small regular checks catch big problems.")],["USPSTF","CDC","HealthCare.gov"],["Recommendations by age"])
c("lifespan_and_longevity","Lifespan and healthy aging","prevention","Life expectancy averages hide that surviving to older ages raises your expected lifespan; healthy habits add years and healthy years.",["risk_factors","exercise_and_fitness"],
  "U.S. life expectancy at birth is under 80, yet a 65-year-old can expect to live to about 84. How?",
  [L("pf.retirement_planning",A,"Savings must last a long life."),L("pf.social_security",A,"Claiming age depends on expected lifespan."),L("crit.base_rates",F,"Conditional vs. overall averages.")],["CDC (National Center for Health Statistics)","Social Security Administration (life tables)"],["Life expectancy figures"])
f.finish(sys.argv[1])
