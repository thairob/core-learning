import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cmlib import *
f=Field('phys','Physics',{"motion":"Motion and force","energy":"Energy and power","fluids":"Matter and fluids","heat":"Heat","electricity":"Electricity and magnetism","waves":"Waves, light, and radiation"})
c=f.c
c("units_and_measurement","Units and orders of magnitude","motion","Every physical number needs a unit, and checking units catches most calculation mistakes.",[],
  "In 1999 NASA lost a $125 million Mars orbiter because of a units mix-up. How?",
  [L("crit.fermi_estimation",A,"Rough estimates rely on units and powers of ten.")],["NASA","NIST"])
c("motion","Speed, velocity, and acceleration","motion","Acceleration is any change in speed or direction, not just speeding up.",["units_and_measurement"],
  "Your speedometer reads 60 the whole way around a curve. Are you accelerating?",
  [L("health.injury_prevention",A,"Sudden deceleration causes most crash injuries.")],["OpenStax College Physics","Khan Academy (Physics)"])
c("newtons_laws","Newton's laws of motion","motion","Objects keep moving unless a force acts, force equals mass times acceleration, and every push has an equal push back.",["motion"],
  "In a crash, an unbelted passenger flies forward even though nothing pushed them. Why?",
  [L("health.injury_prevention",A,"Why seat belts and helmets work."),L("crit.models_and_assumptions",P,"Newton's laws are a model that holds within limits.")],["OpenStax College Physics"])
c("gravity_and_weight","Gravity and weight","motion","Gravity pulls all objects at the same rate; weight is the force of gravity on your mass.",["newtons_laws"],
  "A bowling ball and a tennis ball dropped together land at almost the same time. Why doesn't the heavier one fall faster?",
  [L("health.bones_and_muscles",A,"Bones strengthen in response to weight-bearing load.")],["OpenStax College Physics","NASA"])
c("friction","Friction","motion","Friction resists sliding; gripping (static) friction is stronger than sliding friction.",["newtons_laws"],
  "Why do antilock brakes usually stop a car faster on dry pavement than locked, skidding wheels?",
  [L("health.injury_prevention",A,"Slips and falls are a friction problem.")],["OpenStax College Physics","NHTSA"])
c("momentum_and_collisions","Momentum and collisions","motion","Stopping a moving object takes force over time; spreading the stop over more time means less force.",["newtons_laws"],
  "Car crumple zones wreck the car. Why do they save the people inside?",
  [L("health.injury_prevention",A,"Airbags, helmets, and bending your knees on landing."),L("pf.auto_insurance",A,"Why modern cars are expensive to repair but safer.")],["OpenStax College Physics","IIHS"])
c("center_of_mass_and_torque","Leverage, torque, and balance","motion","A force's turning effect grows with distance from the pivot, which explains levers, tipping, and back strain.",["newtons_laws"],
  "How can a 4-foot pry bar let you lift something you couldn't budge by hand, and why should you lift boxes close to your body?",
  [L("health.bones_and_muscles",A,"Lifting far from the body multiplies spine load."),L("home.ladder_and_tool_safety",A,"Ladders tip when your weight leaves the base.")],["OpenStax College Physics","OSHA"])
c("work_and_energy","Energy and its conservation","energy","Energy changes form (motion, height, heat, chemical) but is never created or destroyed.",["newtons_laws"],
  "A roller coaster has no engine after the first hill. Where does its speed come from?",
  [L("health.metabolism_and_energy_balance",A,"Food energy follows the same accounting."),L("crit.claims_and_evidence",A,"'Free energy' devices violate conservation.")],["OpenStax College Physics"])
c("kinetic_energy","Kinetic energy and speed","energy","Energy of motion grows with the square of speed, so doubling speed quadruples it.",["work_and_energy"],
  "Going from 30 to 60 mph doubles your speed. Why does it roughly quadruple your braking distance?",
  [L("pf.auto_insurance",A,"Speed drives crash severity and claims."),L("health.injury_prevention",A,"Why small speed increases matter so much for pedestrians.")],["OpenStax College Physics","NHTSA"])
c("energy_and_power","Power, watts, and kilowatt-hours","energy","Power is energy per second (watts); your utility bills you for energy in kilowatt-hours.",["work_and_energy"],
  "A 1,500-watt space heater and a 10-watt LED bulb. What does each actually cost per hour?",
  [L("pf.fixed_vs_variable",A,"Reading and cutting your electric bill."),L("home.energy_efficiency",A,"Which appliances actually use the energy."),L("health.metabolism_and_energy_balance",P,"A resting body runs at roughly 100 watts.")],["U.S. Energy Information Administration","OpenStax College Physics"],["Electricity prices"])
c("density","Density","fluids","Density is mass per volume; it decides what floats, what sinks, and how layers separate.",["units_and_measurement"],
  "Oil floats on water. Why does that make water a terrible way to put out a grease fire?",
  [L("home.fire_safety",A,"Grease fires and why lids, not water, put them out.")],["OpenStax College Physics","NFPA"])
c("pressure","Pressure","fluids","Pressure is force spread over area; the same push can be gentle or piercing.",["newtons_laws"],
  "Why does a nail go into wood point-first but not head-first?",
  [L("health.blood_pressure",A,"Blood pressure is a fluid pressure."),L("home.water_supply_and_pressure",A,"Household water pressure.")],["OpenStax College Physics"])
c("buoyancy","Buoyancy","fluids","An object floats when it displaces water weighing as much as it does.",["density","pressure"],
  "Why does a steel ship float when a steel bolt sinks?",
  [L("health.body_composition",A,"Underwater weighing measures body fat with buoyancy.")],["OpenStax College Physics"])
c("atmospheric_pressure","Air pressure","fluids","The air above us presses on everything with about 14.7 pounds per square inch at sea level.",["pressure"],
  "Why can't a suction pump lift water more than about 33 feet?",
  [L("health.lungs_and_breathing",A,"Breathing works by changing pressure in the chest."),L("home.drain_and_vent_system",A,"Plumbing vents keep air pressure from siphoning traps dry.")],["OpenStax College Physics","NOAA"])
c("fluid_flow","Fluid flow in pipes","fluids","Flow depends on pressure difference and pipe size; narrow or long pipes cut flow sharply.",["pressure"],
  "Why does your shower lose pressure when someone flushes a toilet?",
  [L("home.water_supply_and_pressure",A,"Why pipe size and layout matter."),L("health.heart_and_circulation",A,"Narrowed arteries cut blood flow the same way.")],["OpenStax College Physics"])
c("temperature_and_heat","Temperature vs. heat","heat","Temperature is how hot something is; heat is energy transferred, which depends on how much stuff there is.",["work_and_energy"],
  "Sparkler sparks are over 1,000°C, yet they barely hurt when they land on your skin. Why?",
  [L("health.burns_and_heat_illness",A,"Burn severity depends on heat delivered, not just temperature.")],["OpenStax College Physics"])
c("heat_transfer","Conduction, convection, and radiation","heat","Heat moves by direct contact, by moving fluids, and by light; insulation slows all three.",["temperature_and_heat"],
  "A metal bench and a wooden bench sit in the same cold air. Why does the metal feel colder?",
  [L("home.insulation_and_air_sealing",A,"How insulation and air sealing cut heat loss."),L("home.windows",A,"Windows lose heat all three ways."),L("health.body_temperature",A,"How the body sheds heat.")],["OpenStax College Physics","U.S. Department of Energy"])
c("phase_changes","Phase changes and hidden heat","heat","Melting, boiling, and evaporating absorb large amounts of heat without changing temperature.",["temperature_and_heat"],
  "Sweating cools you down. Why does it stop working on humid days?",
  [L("health.burns_and_heat_illness",A,"Heat stroke risk rises with humidity."),L("home.heat_pumps_and_ac",A,"Air conditioners move heat by evaporating refrigerant."),L("home.ventilation_and_humidity",A,"Humidity and condensation in a house.")],["OpenStax College Physics","National Weather Service"])
c("thermal_expansion","Thermal expansion and freezing water","heat","Most materials expand when heated, but water expands when it freezes, which bursts pipes and cracks rock.",["temperature_and_heat"],
  "Why do water pipes burst when they freeze?",
  [L("home.frozen_pipes",A,"Preventing burst pipes in winter."),L("home.roofing",A,"Ice dams form from freeze-thaw cycles on roofs.")],["OpenStax College Physics","American Red Cross"])
c("heat_engines","Engines and wasted heat","heat","Any engine that turns heat into motion must waste some heat; most car engines lose the majority of fuel energy.",["work_and_energy","heat_transfer"],
  "Why does a gas car engine waste most of its fuel's energy as heat?",
  [L("econ.externalities",A,"Burning fuel creates pollution costs outside the sale."),L("home.furnaces",A,"Furnace efficiency ratings measure how much heat goes up the flue.")],["OpenStax College Physics","U.S. Department of Energy (fueleconomy.gov)"])
c("heat_pumps_and_refrigeration","Heat pumps and refrigeration","heat","Heat pumps don't make heat, they move it, so they can deliver several times more heat than the electricity they use.",["phase_changes","heat_engines"],
  "A heat pump can deliver 3 units of heat for every 1 unit of electricity. Isn't that free energy?",
  [L("home.heat_pumps_and_ac",A,"How home heat pumps and AC work."),L("home.energy_efficiency",A,"Why heat pumps cut heating bills.")],["U.S. Department of Energy"])
c("charge_and_current","Charge and current","electricity","Electric current is moving charge, measured in amps.",["units_and_measurement"],
  "Why do you get a shock touching a doorknob after walking across carpet in winter?",
  [L("health.nervous_system",A,"Nerves signal with electrical charge.")],["OpenStax College Physics"])
c("voltage","Voltage","electricity","Voltage is the push that drives current; current flows only where there's a voltage difference and a path.",["charge_and_current"],
  "A bird sits on a high-voltage power line and is fine. Why?",
  [L("home.electrical_safety_limits",A,"Why touching one live wire while grounded is deadly.")],["OpenStax College Physics"])
c("resistance_and_ohms_law","Resistance and Ohm's law","electricity","Current equals voltage divided by resistance, so lower resistance means more current.",["voltage"],
  "Why is a wet hand far more dangerous near electricity than a dry one?",
  [L("home.gfci_and_afci",A,"Why bathrooms and kitchens need GFCI outlets."),L("health.electric_shock",A,"Skin resistance and shock severity.")],["OpenStax College Physics","OSHA"])
c("circuits","Series and parallel circuits","electricity","In series, one break stops everything; in parallel, each path works on its own, as in your house.",["resistance_and_ohms_law"],
  "When one bulb on an old string of Christmas lights burned out, the whole string went dark. Why doesn't that happen in your house?",
  [L("home.circuits_and_amperage",A,"How household circuits are laid out.")],["OpenStax College Physics"])
c("electrical_power_and_heating","Electrical power and overheating","electricity","Power equals voltage times current, and current through resistance makes heat, which is why wires have limits.",["circuits","energy_and_power"],
  "Why does a thin extension cord get warm with a space heater plugged in?",
  [L("home.electrical_load",A,"Why circuits and cords have amp ratings."),L("home.fire_safety",A,"Overloaded cords are a fire risk.")],["OpenStax College Physics","NFPA","U.S. Consumer Product Safety Commission"])
c("grounding_and_faults","Short circuits and grounding","electricity","A ground wire gives stray current an easy path so a breaker trips instead of you becoming the path.",["electrical_power_and_heating"],
  "What is the third, round prong on a plug actually for?",
  [L("home.grounding_and_outlets",A,"Grounded outlets and why they matter."),L("home.service_panel_and_breakers",A,"Breakers trip on fault current.")],["OpenStax College Physics","OSHA"])
c("electric_shock","Electric shock and the body","electricity","Current through the body, especially across the heart, is what injures; voltage matters because it drives that current.",["resistance_and_ohms_law"],
  "People say current kills, not voltage. Then why do the warning signs say 'High Voltage'?",
  [L("health.electric_shock",A,"What shock does to the heart and how to respond.")],["OSHA","NIOSH"])
c("magnetism_and_induction","Magnetism and induction","electricity","Moving magnets make current and current makes magnetism, which runs motors, generators, and transformers.",["charge_and_current"],
  "Power plants burn coal, split atoms, or catch wind. Why do nearly all of them end up spinning a magnet?",
  [L("home.heat_pumps_and_ac",A,"Compressor and fan motors."),L("health.medical_imaging",A,"MRI machines use powerful magnets.")],["OpenStax College Physics","U.S. Energy Information Administration"])
c("ac_vs_dc","AC vs. DC","electricity","Alternating current switches direction many times a second, which lets transformers change voltage for efficient transmission.",["magnetism_and_induction"],
  "Why does your house run on alternating current when batteries use direct current?",
  [L("home.service_panel_and_breakers",A,"How 120 and 240 volts arrive at your panel.")],["OpenStax College Physics","U.S. Department of Energy"])
c("waves","Waves","waves","Waves carry energy without carrying matter; frequency, wavelength, and amplitude describe them.",["units_and_measurement"],
  "Why does a passing ambulance siren drop in pitch?",
  [L("health.medical_imaging",A,"Ultrasound uses sound waves to image the body.")],["OpenStax College Physics"])
c("sound_and_decibels","Sound and decibels","waves","Decibels are logarithmic: each 10 dB is ten times the sound energy, though it sounds only about twice as loud.",["waves"],
  "90 decibels sounds only about twice as loud as 80. Why does it damage your hearing so much faster?",
  [L("health.hearing",A,"Noise-induced hearing loss."),L("crit.exponential_growth",F,"Logarithmic scales compress exponential differences.")],["NIOSH","OpenStax College Physics"])
c("light_and_em_spectrum","Light and the electromagnetic spectrum","waves","Radio, microwaves, visible light, UV, and X-rays are all the same kind of wave at different frequencies.",["waves"],
  "Radio waves, light, and X-rays are the same thing. What's actually different about them?",
  [L("home.windows",A,"Low-E coatings block infrared but pass visible light.")],["NASA","OpenStax College Physics"])
c("ionizing_radiation","Ionizing vs. non-ionizing radiation","waves","Only high-frequency radiation (UV, X-rays, gamma) has enough energy per photon to damage DNA directly.",["light_and_em_spectrum"],
  "Why can X-rays and sunlight damage DNA when Wi-Fi and microwave ovens can't?",
  [L("health.skin_and_sun",A,"UV and skin cancer."),L("health.medical_imaging",A,"Radiation dose from scans."),L("home.radon",A,"Radon is the leading source of radiation exposure in many homes."),L("crit.evaluating_sources",A,"Sorting real radiation risks from myths.")],["U.S. EPA","National Cancer Institute","FDA"])
f.finish(sys.argv[1])
