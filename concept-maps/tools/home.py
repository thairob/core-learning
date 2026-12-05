import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cmlib import *
f=Field('home','Home systems',{"house":"How a house works","water":"Plumbing and water","electrical":"Electrical","hvac":"Heating and cooling","envelope":"Roof, walls, and moisture","safety":"Home safety","ownership":"Owning and maintaining"})
c=f.c
c("how_a_house_works","How a house works","house","A house is a structure plus systems (water, power, air) wrapped in an envelope that keeps weather out.",[],
  "A house keeps water, air, and heat on the right side of its walls. Which one does the most damage when it gets loose?",
  [L("pf.home_buying_costs",A,"What you're buying is a set of systems, not just rooms.")],["U.S. Department of Energy","InterNACHI"])
c("building_envelope","The building envelope","house","Roof, walls, foundation, and windows control water, air, heat, and vapor, in that order of importance.",["how_a_house_works"],
  "Why can a brand-new, airtight house grow mold faster than a drafty old one?",
  [L("phys.heat_transfer",F,"How heat moves through walls.")],["U.S. Department of Energy","Building Science Corporation"])
c("water_supply_and_pressure","Water supply and pressure","water","Clean water arrives under pressure through supply pipes; waste leaves by gravity through separate drains.",["how_a_house_works"],
  "Why can water reach a second-floor shower without a pump, while drains have to slope downhill?",
  [L("phys.pressure",F,"What water pressure is."),L("phys.fluid_flow",F,"Why pipe size and length affect flow."),L("econ.flows_vs_stocks",P,"Flow rate vs. stored volume.")],["U.S. EPA (WaterSense)","InterNACHI"])
c("shutoff_valves","Shutoff valves","water","Knowing where your main and fixture shutoffs are is the single fastest way to limit water damage.",["water_supply_and_pressure"],
  "A pipe bursts and water pours into your kitchen. Where's the valve that stops it, and could you find it in the dark?",
  [L("pf.home_renters_insurance",A,"Fast shutoff limits claims and deductibles.")],["American Red Cross","InterNACHI"])
c("drain_and_vent_system","Drains, traps, and vents","water","U-shaped traps hold water to block sewer gas, and roof vents let air in so drains flow and traps stay full.",["water_supply_and_pressure"],
  "Why is there always a little water sitting in the U-shaped pipe under your sink?",
  [L("phys.atmospheric_pressure",F,"Vents equalize air pressure so traps don't siphon dry.")],["InterNACHI","International Code Council (plumbing code)"])
c("fixtures_and_clogs","Toilets, faucets, and clogs","water","How toilets flush and refill, why faucets drip, and how most clogs form and get cleared.",["drain_and_vent_system"],
  "Why do 'flushable' wipes clog pipes even though they flush?",
  [L("crit.evaluating_sources",A,"Marketing labels vs. what testing shows.")],["U.S. EPA (WaterSense)","Municipal wastewater utilities"])
c("water_heaters","Water heaters","water","Tank and tankless heaters, temperature settings, sediment, and the pressure relief valve that prevents explosions.",["water_supply_and_pressure"],
  "Why do many experts recommend setting your water heater to 120°F?",
  [L("health.burns_and_heat_illness",A,"Scald risk rises fast above 120°F."),L("health.bacterial_growth",A,"Too low a setting can let Legionella grow."),L("phys.temperature_and_heat",F,"Heating water takes a lot of energy.")],["U.S. Department of Energy","CDC (Legionella)","U.S. Consumer Product Safety Commission"])
c("water_damage","Water damage","water","Leaks, overflows, and floods are among the costliest home problems; how fast you catch them decides the cost.",["shutoff_valves","building_envelope"],
  "Why can a slow hidden leak end up costing more than a dramatic burst pipe?",
  [L("pf.home_renters_insurance",A,"Sudden vs. gradual damage is treated differently by insurers."),L("health.allergies_and_asthma",A,"Damp homes worsen asthma.")],["Insurance Information Institute","U.S. EPA"])
c("frozen_pipes","Frozen pipes","water","Pipes in cold spots can freeze and burst; heat, insulation, and dripping faucets prevent it.",["water_supply_and_pressure","water_damage"],
  "Why do plumbers say to let a faucet drip on very cold nights?",
  [L("phys.thermal_expansion",F,"Water expands when it freezes.")],["American Red Cross","Insurance Institute for Business and Home Safety"])
c("drainage_and_grading","Gutters, grading, and sump pumps","water","Moving rainwater away from the foundation prevents most wet basements and foundation trouble.",["building_envelope","water_damage"],
  "Most wet basements are fixed outside the house, not inside. Why?",
  [L("crit.probability_over_time",A,"Heavy storms are near-certain over the life of a house."),L("pf.home_renters_insurance",A,"Sump pump backup needs separate coverage.")],["Building Science Corporation","FEMA"])
c("service_panel_and_breakers","The electrical panel and breakers","electrical","Power arrives at the panel, which splits it into circuits, each protected by a breaker that trips on overload.",["how_a_house_works"],
  "The power goes out in one room but not the rest of the house. What happened, and where do you fix it?",
  [L("phys.ac_vs_dc",F,"How 120 and 240 volts reach your panel."),L("phys.grounding_and_faults",F,"Why breakers trip.")],["U.S. Consumer Product Safety Commission","NFPA"])
c("circuits_and_amperage","Circuits and amperage","electrical","Each circuit is rated for a maximum current (often 15 or 20 amps), and wire size must match.",["service_panel_and_breakers"],
  "Why does a 15-amp circuit trip when you run a hair dryer and a space heater at the same time?",
  [L("phys.circuits",F,"Household circuits are wired in parallel."),L("phys.electrical_power_and_heating",F,"Watts = volts x amps.")],["NFPA","U.S. Consumer Product Safety Commission"])
c("electrical_load","Electrical load and extension cords","electrical","Adding up what's plugged in tells you whether a circuit or cord is overloaded.",["circuits_and_amperage"],
  "How many things can you safely plug into one circuit?",
  [L("phys.electrical_power_and_heating",F,"Overloaded wires overheat."),L("crit.fermi_estimation",A,"Quick wattage math."),L("pf.fixed_vs_variable",A,"Big loads drive your electric bill.")],["NFPA","U.S. Consumer Product Safety Commission"])
c("grounding_and_outlets","Outlets and grounding","electrical","Three-prong outlets include a ground path for fault current; old two-slot outlets lack it.",["circuits_and_amperage"],
  "Why do some older houses have outlets with only two slots, and is that a problem?",
  [L("phys.grounding_and_faults",F,"What the ground wire does.")],["U.S. Consumer Product Safety Commission","InterNACHI"])
c("gfci_and_afci","GFCI and AFCI protection","electrical","GFCIs cut power when current leaks through a person; AFCIs cut power when wiring arcs and could start a fire.",["grounding_and_outlets"],
  "Why do bathroom outlets have little 'Test' and 'Reset' buttons?",
  [L("phys.resistance_and_ohms_law",F,"Wet skin lowers resistance."),L("health.electric_shock",A,"GFCIs prevent electrocution.")],["U.S. Consumer Product Safety Commission","NFPA","OSHA"])
c("electrical_safety_limits","Electrical DIY: where the line is","electrical","Some electrical jobs are safe for careful homeowners with the power off; others need a permit or a licensed electrician.",["electrical_load","gfci_and_afci"],
  "Swapping a light fixture is often a fine DIY job. Adding a new circuit usually isn't. Where's the line?",
  [L("phys.voltage",F,"Why touching a live wire while grounded is deadly."),L("phys.electric_shock",F,"What shock does to the body.")],["NFPA","Local building departments"],["Local permit rules"])
c("furnaces","Furnaces and boilers","hvac","Furnaces heat air and boilers heat water; efficiency (AFUE) says how much fuel becomes usable heat.",["how_a_house_works"],
  "A furnace rated 95% AFUE and one rated 80%. Where does the missing heat go?",
  [L("phys.heat_engines",P,"Combustion always loses some heat."),L("pf.fixed_vs_variable",A,"Heating is a major household cost.")],["U.S. Department of Energy","ENERGY STAR"])
c("heat_pumps_and_ac","Air conditioners and heat pumps","hvac","Both move heat with refrigerant; a heat pump runs the cycle in either direction to heat or cool.",["furnaces"],
  "Your air conditioner drips water outside. Where does it come from?",
  [L("phys.heat_pumps_and_refrigeration",F,"How moving heat works."),L("phys.phase_changes",F,"Refrigerant absorbs heat as it evaporates.")],["U.S. Department of Energy","ENERGY STAR"])
c("ducts_and_filters","Ducts and air filters","hvac","Ducts deliver conditioned air; dirty filters and leaky ducts waste energy and strain equipment.",["furnaces"],
  "Why can a clogged furnace filter raise your energy bill and shorten your system's life?",
  [L("phys.fluid_flow",F,"Restricted airflow follows the same rules as water in pipes."),L("health.allergies_and_asthma",A,"Filters affect indoor allergens.")],["ENERGY STAR","U.S. EPA (Indoor Air Quality)"])
c("ventilation_and_humidity","Ventilation and humidity","hvac","Bathroom and kitchen fans remove moisture and pollutants; indoor humidity around 30 to 50% limits mold and dust mites.",["ducts_and_filters","building_envelope"],
  "Why does a bathroom exhaust fan matter more than it seems?",
  [L("phys.phase_changes",F,"Condensation forms when moist air cools."),L("health.allergies_and_asthma",A,"Humidity drives mold and dust mites.")],["U.S. EPA (Indoor Air Quality)"])
c("roofing","Roofs","envelope","How shingles, flashing, and underlayment shed water, how long roofs last, and early warning signs.",["building_envelope"],
  "Asphalt shingle roofs often last around 20 to 30 years. What usually fails first?",
  [L("pf.home_renters_insurance",A,"Roof age affects coverage and claims."),L("phys.thermal_expansion",F,"Freeze-thaw and ice dams."),L("pf.sinking_funds",A,"Saving ahead for replacement.")],["InterNACHI","Insurance Institute for Business and Home Safety"],["Typical replacement costs"])
c("insulation_and_air_sealing","Insulation and air sealing","envelope","Insulation slows heat flow (measured by R-value); air sealing stops drafts. You need both.",["building_envelope"],
  "Your attic has thick insulation, but the house is still drafty. Why doesn't insulation stop drafts?",
  [L("phys.heat_transfer",F,"Conduction vs. convection.")],["U.S. Department of Energy","ENERGY STAR"])
c("windows","Windows","envelope","Glazing, frames, and coatings set how much heat and light pass through; condensation reveals humidity and cold spots.",["insulation_and_air_sealing"],
  "Why does condensation form on the inside of windows in winter?",
  [L("phys.light_and_em_spectrum",F,"Low-E coatings filter infrared."),L("phys.phase_changes",F,"Condensation on cold surfaces.")],["U.S. Department of Energy","Efficient Windows Collaborative"])
c("foundations_and_basements","Foundations and basements","envelope","Slab, crawlspace, and basement foundations, and how to tell harmless cracks from structural ones.",["drainage_and_grading"],
  "Why do some basement wall cracks mean nothing, while others mean serious trouble?",
  [L("pf.home_buying_costs",A,"Foundation issues can sink a home purchase.")],["InterNACHI","Building Science Corporation"])
c("mold","Mold and moisture","envelope","Mold needs moisture; fixing the water source matters far more than cleaning the mold.",["ventilation_and_humidity","water_damage"],
  "Bleach makes mold on a wall disappear. Why does it often come back?",
  [L("health.allergies_and_asthma",A,"Mold triggers asthma and allergies."),L("crit.evaluating_sources",A,"Separating real mold risks from scare marketing.")],["U.S. EPA (A Brief Guide to Mold)","CDC"])
c("fire_safety","Fire safety","safety","Smoke alarms, escape plans, extinguishers, and the most common causes of house fires.",["electrical_safety_limits"],
  "Smoke alarms should be replaced about every 10 years, even if they still beep when tested. Why?",
  [L("phys.density",F,"Why water spreads grease fires."),L("phys.electrical_power_and_heating",F,"Overheated cords and wiring.")],["NFPA","U.S. Fire Administration"])
c("carbon_monoxide","Carbon monoxide","safety","Fuel-burning appliances can leak an odorless gas that blocks oxygen in your blood; detectors are the only warning.",["furnaces"],
  "Carbon monoxide has no smell. How do people end up poisoned in their own homes?",
  [L("health.lungs_and_breathing",A,"CO displaces oxygen in the blood.")],["CDC","U.S. Consumer Product Safety Commission"])
c("radon","Radon","safety","A natural radioactive gas from soil that can build up indoors; testing is cheap and fixes work.",["foundations_and_basements"],
  "Radon is the second leading cause of lung cancer in the U.S. Why have most people never tested for it?",
  [L("phys.ionizing_radiation",F,"Radon's radiation damages lung tissue."),L("health.cancer_basics",A,"Radon and lung cancer risk."),L("crit.cognitive_biases",A,"Invisible risks get ignored.")],["U.S. EPA","National Cancer Institute"])
c("ladder_and_tool_safety","Ladder and tool safety","safety","Ladder setup, power tool basics, and the protective gear that prevents most DIY injuries.",["how_a_house_works"],
  "What is the 4-to-1 rule for setting up a ladder, and why does it matter?",
  [L("phys.center_of_mass_and_torque",F,"Why ladders tip."),L("health.injury_prevention",A,"Falls are a leading cause of injury.")],["OSHA","U.S. Consumer Product Safety Commission"])
c("lead_and_asbestos","Lead paint and asbestos","safety","Older homes may contain lead paint (pre-1978) or asbestos; disturbing them is the main danger.",["how_a_house_works"],
  "Your house was built in 1970 and has old paint. Why is sanding it worse than leaving it alone?",
  [L("health.dose_and_toxicity",A,"Lead harms children even at low doses."),L("pf.home_buying_costs",A,"Disclosure rules for older homes.")],["U.S. EPA","CDC"])
c("energy_efficiency","Energy efficiency","ownership","Heating and cooling dominate most home energy use; air sealing, insulation, and efficient equipment cut it most.",["insulation_and_air_sealing","heat_pumps_and_ac","electrical_load"],
  "Heating and cooling are the biggest energy users in most U.S. homes. Which upgrades actually pay for themselves?",
  [L("phys.energy_and_power",F,"Reading kilowatt-hours and therms."),L("pf.time_value_of_money",A,"Payback periods for upgrades."),L("pf.fixed_vs_variable",A,"Lowering utility bills.")],["U.S. Department of Energy","ENERGY STAR","U.S. Energy Information Administration"],["Tax credits and rebates"])
c("component_lifespans","How long things last","ownership","Water heaters, roofs, HVAC, and appliances have typical lifespans you can plan around.",["water_heaters","heat_pumps_and_ac","roofing"],
  "Tank water heaters typically last about 8 to 12 years. Why does knowing that save you money?",
  [L("pf.sinking_funds",A,"Saving ahead for replacements."),L("pf.emergency_fund",A,"Many 'emergencies' are predictable.")],["U.S. Department of Energy","InterNACHI"])
c("maintenance_schedule","Seasonal maintenance","ownership","A short list of seasonal checks (gutters, filters, smoke alarms, shutoffs) prevents most expensive failures.",["component_lifespans"],
  "Which 15-minute jobs each season prevent the most expensive repairs?",
  [L("health.preventive_care",P,"Same logic as health screenings: small checks catch big problems.")],["InterNACHI","ENERGY STAR"])
c("maintenance_costs","The cost of upkeep","ownership","A common rule of thumb is 1 to 4% of a home's value per year for maintenance, varying with age and climate.",["component_lifespans"],
  "Why is the usual home maintenance budget such a wide range, 1 to 4% of the home's value a year?",
  [L("pf.rent_vs_buy",A,"Upkeep is a big part of owning's true cost."),L("crit.uncertainty_and_ranges",F,"Why the estimate is a range.")],["Freddie Mac","HUD"])
c("home_inspection","Home inspections","ownership","What an inspector checks, what they can't see, and how to read the report before buying.",["component_lifespans"],
  "What can a home inspector find, and what can't they see?",
  [L("pf.home_buying_costs",A,"Inspection before closing."),L("econ.information_asymmetry",F,"Sellers know more than buyers.")],["HUD","InterNACHI","ASHI"])
c("permits_and_codes","Building codes and permits","ownership","Codes set minimum safety standards; permits make sure work meets them, and unpermitted work can haunt a sale.",["electrical_safety_limits"],
  "Why can unpermitted work cause problems when you sell a house years later?",
  [L("pf.home_renters_insurance",A,"Insurers can deny claims tied to unpermitted work.")],["International Code Council","Local building departments"],["Local code adoption"])
c("hiring_contractors","Hiring contractors","ownership","Licenses, insurance, written estimates, and payment schedules protect you; the lowest bid isn't always the cheapest.",["permits_and_codes"],
  "Why can the lowest bid end up being the most expensive?",
  [L("pf.investment_scams",P,"Same red flags: pressure, cash only, large upfront payment."),L("crit.persuasion_red_flags",A,"Storm-chaser contractor tactics.")],["FTC","State contractor licensing boards"])
f.finish(sys.argv[1])
