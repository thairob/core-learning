import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cmlib import *
f=Field('econ','Economics',{"core":"Core ideas","markets":"How markets work","market_failures":"When markets fail","work_firms":"Work and companies","money":"Money, banking, and inflation","macro":"The whole economy","government":"Government and the economy","global":"Trade and the world","behavior":"Behavior and financial markets"})
c=f.c
c("scarcity","Scarcity","core","Wants exceed resources, so every person, company, and country has to choose.",[],
  "Why can't a rich country just print enough money to make everyone rich?",
  [L("pf.budgeting",A,"A budget is scarcity made personal.")],["Khan Academy (Economics)","Federal Reserve Education"])
c("opportunity_cost","Opportunity cost","core","The real cost of anything is the best alternative you gave up to get it.",["scarcity"],
  "College tuition is $20,000 a year. Why do economists say a year of college costs more than that?",
  [L("pf.budgeting",A,"Every budget line has an opportunity cost."),L("pf.time_value_of_money",A,"Money spent now gives up what it could have earned.")],["Khan Academy (Economics)"])
c("incentives","Incentives","core","People respond to rewards and penalties, often in ways rule-makers didn't intend.",["scarcity"],
  "In 1902, officials in Hanoi paid a bounty for every rat tail. Soon tailless rats were running around the city. What went wrong?",
  [L("health.habit_formation",P,"Rewards shape personal habits the same way they shape markets.")],["Khan Academy (Economics)","Michael Vann, The Great Hanoi Rat Hunt (2019)"])
c("marginal_thinking","Thinking at the margin","core","Good decisions compare the extra benefit of one more unit against its extra cost.",["opportunity_cost"],
  "Why is water, which keeps you alive, cheap while diamonds are expensive?",
  [L("crit.expected_value",P,"Both compare extra gains against extra costs.")],["Khan Academy (Economics)"])
c("sunk_costs","Sunk costs","core","Money already spent and unrecoverable shouldn't drive future decisions, though it usually does.",["marginal_thinking"],
  "You paid $100 for a concert ticket, then got sick. Should the $100 affect whether you go?",
  [L("crit.cognitive_biases",F,"The sunk cost fallacy is a well-documented bias."),L("pf.money_psychology",A,"People hold losing investments to avoid 'wasting' what they paid.")],["Khan Academy (Economics)"])
c("comparative_advantage","Specialization and comparative advantage","core","Trade helps both sides even when one is better at everything, because each gives up less to make what it trades.",["opportunity_cost"],
  "A lawyer types faster than her assistant. Why should she still hire one?",
  [L("pf.employer_retirement_plans",P,"Same logic behind paying a fund to diversify for you.")],["Khan Academy (Economics)"])
c("flows_vs_stocks","Flows vs. stocks","core","A flow is measured per period (income, deficit); a stock is a total at a moment (wealth, debt).",["scarcity"],
  "A country can cut its deficit while its debt keeps growing. How?",
  [L("pf.cash_flow",A,"Your monthly cash flow is a flow."),L("pf.net_worth",A,"Your net worth is a stock."),L("home.water_supply_and_pressure",P,"Flow rate vs. tank volume is the same distinction.")],["Federal Reserve Education"])
c("supply_and_demand","Supply and demand","markets","Prices rise when buyers want more than sellers offer and fall when the reverse is true.",["incentives"],
  "Why do plane tickets for the day before Thanksgiving cost so much more than the week after?",
  [L("pf.stocks",A,"Stock prices are set by buyers and sellers."),L("crit.correlation_vs_causation",A,"Price and quantity move together for different reasons depending on which side shifted.")],["Khan Academy (Economics)","OpenStax Principles of Economics"])
c("equilibrium_and_shortages","Equilibrium, shortages, and surpluses","markets","Prices move toward the point where quantity supplied equals quantity demanded; shortages and gluts signal a price that's off.",["supply_and_demand"],
  "Why did stores run out of toilet paper in 2020 when the factories were still running?",
  [L("crit.cognitive_biases",A,"Panic buying spreads through social proof.")],["OpenStax Principles of Economics"])
c("elasticity","Elasticity","markets","How much buyers change their purchases when price changes; necessities barely budge, luxuries swing widely.",["supply_and_demand"],
  "When gas prices jump 30%, why do people barely drive less, at least at first?",
  [L("pf.fixed_vs_variable",A,"Hard-to-cut expenses are the inelastic part of your budget."),L("health.risk_factors",A,"Cigarette taxes work better on teens, whose demand is more elastic.")],["OpenStax Principles of Economics"])
c("price_controls","Price ceilings and floors","markets","Caps and minimums on prices can protect buyers or sellers but often cause shortages or surpluses.",["equilibrium_and_shortages"],
  "Rent control is meant to make housing affordable. Why do most economists think it shrinks the housing supply?",
  [L("crit.evaluating_sources",A,"Separating economists' consensus from contested claims.")],["OpenStax Principles of Economics","IGM Forum (Chicago Booth expert panels)"])
c("competition_and_monopoly","Competition and monopoly","markets","Competition pushes prices toward cost; firms with market power can charge more and produce less.",["supply_and_demand"],
  "Why is your internet bill so much higher in towns with only one provider?",
  [L("pf.index_funds_and_fees",A,"Competition among index funds drove fees down.")],["OpenStax Principles of Economics","FTC"])
c("externalities","Externalities","market_failures","Costs or benefits that land on people outside a deal, like pollution or vaccination, get over- or under-produced.",["supply_and_demand","incentives"],
  "Why does your neighbor's flu shot protect you?",
  [L("health.vaccines",A,"Herd immunity is a positive externality."),L("phys.heat_engines",A,"Burning fuel creates pollution no one in the sale pays for.")],["OpenStax Principles of Economics"])
c("public_goods","Public goods and the commons","market_failures","Goods nobody can be excluded from tend to be underfunded, and shared resources tend to be overused.",["externalities"],
  "Why do fisheries collapse even though every fisher would be better off if they lasted?",
  [L("crit.decision_making_under_uncertainty",P,"Individually rational choices can add up badly.")],["OpenStax Principles of Economics"])
c("information_asymmetry","Information asymmetry","market_failures","When one side knows more, markets break down: used-car 'lemons,' adverse selection, and moral hazard.",["supply_and_demand"],
  "Why does a car lose so much value the moment you drive it off the lot?",
  [L("pf.insurance_basics",A,"Insurers face adverse selection and moral hazard."),L("pf.choosing_health_plans",A,"Why health insurance markets need mandates or subsidies to work."),L("home.home_inspection",A,"Inspections close the gap between what the seller and buyer know.")],["OpenStax Principles of Economics"])
c("game_theory","Cooperation and the prisoner's dilemma","market_failures","Situations where each side's best move leaves both worse off, and how repetition and rules fix that.",["incentives"],
  "Two gas stations across the street from each other keep cutting prices until neither makes money. Why don't they stop?",
  [L("crit.decision_making_under_uncertainty",F,"Choosing when the outcome depends on what others do.")],["Stanford Encyclopedia of Philosophy","OpenStax Principles of Economics"])
c("corporations_and_profit","Companies and profit","work_firms","Profit is revenue minus all costs; it signals where resources are valued and rewards owners for risk.",["competition_and_monopoly"],
  "Amazon reported little or no profit for years while growing huge. Why did investors keep buying?",
  [L("pf.stocks",A,"Stock prices reflect expected future profits.")],["OpenStax Principles of Economics","Investor.gov (SEC)"])
c("labor_markets","Labor markets and wages","work_firms","Wages are prices for work, set mostly by how productive and how scarce a worker's skills are.",["supply_and_demand"],
  "Why do nurses earn less than software engineers when nursing is arguably more vital?",
  [L("pf.gross_vs_net",A,"Your gross pay is your price in the labor market.")],["Bureau of Labor Statistics","OpenStax Principles of Economics"])
c("human_capital","Human capital","work_firms","Skills, education, and health are investments that raise future earnings, with real costs and uneven returns.",["labor_markets","opportunity_cost"],
  "On average college graduates earn far more. Does that mean college causes higher pay for everyone?",
  [L("pf.student_loans",A,"Borrowing for education is a bet on human capital."),L("crit.confounding_variables",F,"Graduates differ from non-graduates in more than their degree."),L("health.exercise_and_fitness",P,"Health is also capital that pays off over decades.")],["Bureau of Labor Statistics","Federal Reserve Bank of New York"])
c("money","What money is","money","Money works because it's a medium of exchange, unit of account, and store of value, backed by trust.",["comparative_advantage"],
  "A $100 bill costs only pennies to print. Why is it worth $100?",
  [L("pf.bank_accounts",A,"Most money today exists only as bank records.")],["Federal Reserve Education","Bureau of Engraving and Printing"])
c("banking_system","How banks create money","money","Banks lend out most deposits, which creates new money and is why bank runs are dangerous.",["money"],
  "If everyone tried to withdraw their deposits on the same day, why would even a healthy bank fail?",
  [L("pf.bank_accounts",A,"Deposit insurance exists to stop bank runs."),L("crit.probability_over_time",P,"Rare runs still happen over enough years.")],["Federal Reserve Education","FDIC"])
c("interest_rates","Interest rates","money","An interest rate is the price of borrowing, set by supply and demand for loans plus risk and expected inflation.",["banking_system","opportunity_cost"],
  "Why does a risky borrower pay 25% while the U.S. government pays around 4%?",
  [L("pf.interest_apr_apy",A,"The rates you earn and pay come from here."),L("pf.mortgage_basics",A,"Mortgage rates track long-term interest rates."),L("pf.bonds",A,"Rate changes move bond prices.")],["Federal Reserve Education"],["Current Treasury yields and typical loan rates"])
c("inflation","Inflation","money","A general rise in prices, measured by indexes like the CPI, caused when spending outpaces what the economy can produce.",["money","supply_and_demand"],
  "A movie ticket averaged about $4.35 in 1995. Did movies get better, or did the dollar get worse?",
  [L("pf.inflation_real_returns",A,"Inflation erodes savings."),L("crit.averages_and_spread",F,"CPI is an average basket; your personal inflation can differ.")],["Bureau of Labor Statistics","Federal Reserve Education"],["Current inflation rate"])
c("nominal_vs_real","Nominal vs. real values","money","Adjusting dollar figures for inflation before comparing across time.",["inflation"],
  "The highest-grossing movie ever, adjusted for inflation, isn't the one with the biggest box-office number. Why?",
  [L("pf.inflation_real_returns",A,"Real returns are nominal returns minus inflation."),L("crit.misleading_comparisons",F,"Unadjusted dollar comparisons across decades mislead.")],["Bureau of Labor Statistics"])
c("hyperinflation_and_deflation","Hyperinflation and deflation","money","Runaway inflation destroys savings and trust; falling prices can stall spending and worsen debt burdens.",["inflation"],
  "In 2009 Zimbabwe issued a 100 trillion dollar note, and it was soon nearly worthless. How does a currency collapse like that?",
  [L("crit.exponential_growth",F,"Hyperinflation is exponential growth in prices.")],["Federal Reserve Education","IMF"])
c("gdp","GDP and what it measures","macro","Gross domestic product is the market value of everything produced in a year; useful, but it misses a lot.",["flows_vs_stocks"],
  "If you hire someone to clean your house, GDP goes up. If you clean it yourself, it doesn't. Does that make sense?",
  [L("crit.misleading_comparisons",A,"Total GDP vs. GDP per person tell different stories.")],["Bureau of Economic Analysis"])
c("economic_growth","Economic growth and productivity","macro","Long-run living standards rise almost entirely from producing more per hour of work.",["gdp","human_capital"],
  "An average American today is many times richer than one in 1900. Where did that wealth come from?",
  [L("crit.exponential_growth",F,"Small growth rates compound into huge differences."),L("phys.heat_engines",A,"Engines and electricity drove the biggest productivity jumps.")],["Bureau of Labor Statistics","OpenStax Principles of Economics"])
c("unemployment","Unemployment","macro","Who counts as unemployed, the different types, and why some unemployment is normal.",["labor_markets","gdp"],
  "Someone who stopped looking for work isn't counted as unemployed. Why does that matter?",
  [L("crit.misleading_comparisons",A,"How a definition changes the headline number."),L("pf.emergency_fund",A,"Job loss is the main emergency the fund covers.")],["Bureau of Labor Statistics"])
c("business_cycle","The business cycle and recessions","macro","Economies alternate between expansions and recessions, and the timing is very hard to predict.",["gdp","unemployment"],
  "Economists are notoriously bad at predicting recessions. Why?",
  [L("pf.market_volatility",A,"Stock markets swing with the cycle, often ahead of it."),L("crit.uncertainty_and_ranges",F,"Forecasts come with wide uncertainty.")],["National Bureau of Economic Research","Bureau of Economic Analysis"])
c("central_banks","The Federal Reserve","government","The Fed sets short-term interest rates and acts as lender of last resort, independent of elected officials by design.",["banking_system","interest_rates"],
  "Why is the Fed designed so that the President can't easily tell it what to do?",
  [L("pf.mortgage_basics",A,"Fed decisions ripple into mortgage rates.")],["Federal Reserve Board"])
c("monetary_policy","Monetary policy","government","Raising rates cools inflation and slows the economy; cutting rates does the opposite.",["central_banks","inflation","business_cycle"],
  "Why would the Fed deliberately try to slow down the economy?",
  [L("pf.bonds",A,"Rate hikes caused the 2022 bond losses."),L("health.hormones_and_feedback",P,"Same negative feedback loop the body uses for balance.")],["Federal Reserve Board"],["Current federal funds rate"])
c("taxes_and_incentives","Taxes and incentives","government","Taxes raise money but also change behavior, which is why tax breaks are used to encourage saving, housing, and more.",["incentives","elasticity"],
  "Why does the government give you a tax break for saving in a 401(k) but not in a savings account?",
  [L("pf.tax_brackets",A,"How income taxes are structured."),L("pf.employer_retirement_plans",A,"Tax breaks designed to encourage saving.")],["IRS","Tax Policy Center"])
c("government_budgets","Government budgets, deficits, and debt","government","Deficits add to the national debt; what matters is debt relative to the economy and the cost to service it.",["taxes_and_incentives","flows_vs_stocks"],
  "The U.S. has run deficits most years for decades. Why hasn't it gone bankrupt like a household would?",
  [L("pf.social_security",A,"Social Security's trust fund is part of the federal budget picture.")],["Congressional Budget Office","U.S. Treasury"],["Debt and deficit figures"])
c("fiscal_policy","Fiscal policy","government","Government spending and tax changes used to soften recessions, with debates over timing and size.",["government_budgets","business_cycle"],
  "In 2020 the government mailed checks to most households. What was that supposed to do?",
  [L("crit.correlation_vs_causation",A,"Hard to separate policy effects from everything else happening.")],["Congressional Budget Office"])
c("international_trade","International trade","global","Trade lets countries specialize, lowering prices overall while creating concentrated winners and losers.",["comparative_advantage"],
  "If trade makes countries richer overall, why do some towns get hollowed out by it?",
  [L("crit.averages_and_spread",A,"Average gains can hide big losses for some groups.")],["OpenStax Principles of Economics"])
c("tariffs","Tariffs","global","A tariff is a tax on imports, mostly paid through higher prices by buyers in the importing country.",["international_trade","taxes_and_incentives"],
  "When the U.S. puts a tariff on imported washing machines, who ends up paying it?",
  [L("pf.fixed_vs_variable",A,"Tariffs show up in the prices of everyday goods.")],["Congressional Budget Office","Federal Reserve research"],["Current tariff rates"])
c("exchange_rates","Exchange rates","global","The price of one currency in another, moved by trade, interest rates, and confidence.",["money","international_trade"],
  "Why does a stronger dollar make your vacation abroad cheaper but hurt American factories?",
  [L("pf.inflation_real_returns",P,"Both measure what a dollar can buy.")],["Federal Reserve Education","IMF"])
c("behavioral_biases","Behavioral economics","behavior","People are predictably irrational about money: loss aversion, present bias, mental accounting, and anchoring.",["opportunity_cost","incentives"],
  "Most people won't take a coin flip where they win $110 or lose $100. Why?",
  [L("crit.cognitive_biases",F,"The general psychology of biases."),L("pf.money_psychology",A,"Biases in personal money decisions."),L("health.habit_formation",P,"Present bias explains skipped workouts too.")],["Nobel Prize summaries (Kahneman 2002, Thaler 2017)"])
c("efficient_markets","Efficient markets","behavior","Public information gets priced in fast, so consistently beating the market is rare, though markets aren't perfectly rational.",["supply_and_demand","information_asymmetry"],
  "If a stock is obviously cheap, why hasn't someone already bought it?",
  [L("pf.index_funds_and_fees",A,"The case for index funds."),L("crit.survivorship_bias",F,"Why winners' track records mislead.")],["Investor.gov (SEC)","Nobel Prize summary (Fama, Shiller, Hansen 2013)"])
c("bubbles_and_crashes","Bubbles and crashes","behavior","Prices can detach from fundamentals when buyers expect to resell higher, and the reversal is usually sudden.",["efficient_markets","behavioral_biases"],
  "The Nasdaq fell about 78% from 2000 to 2002, and many of its hottest companies had never made a profit. Why were they priced so high?",
  [L("pf.investment_scams",A,"Hype cycles and scams use the same psychology."),L("crit.persuasion_red_flags",F,"Social proof drives bubbles.")],["Federal Reserve History","Investor.gov (SEC)"])
f.finish(sys.argv[1])
