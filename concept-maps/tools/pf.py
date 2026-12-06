import sys
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cmlib import *
units={"cash_flow":"Cash flow basics","banking":"Banking and the time value of money","debt":"Debt and credit","protection":"Protection and insurance","investing":"Investing","tax_retirement":"Taxes and retirement","big_decisions":"Big decisions and guarding your money"}
pf=Field('pf','Personal finance',units)
pf.c("gross_vs_net","Gross vs. net pay","cash_flow","Your salary is not your paycheck: taxes, benefits, and retirement contributions come out first.",[],
  "You got a $60,000 offer. Why is your first paycheck nowhere near $2,500?",
  [L("econ.labor_markets",F,"Why wages are what they are.")],["IRS","CFPB"],["Payroll tax rates and wage base"])
pf.c("cash_flow","Cash flow","cash_flow","Money in minus money out each month is the number that decides whether you save or sink.",["gross_vs_net"],
  "Two people both earn $80k. One is broke every month, one saves $1,000. What single number separates them?",
  [L("econ.flows_vs_stocks",F,"Flows (per month) vs. stocks (totals) is a core economics distinction.")],["CFPB"])
pf.c("net_worth","Net worth","cash_flow","Assets minus liabilities: a snapshot of where you stand, separate from how much you earn.",["cash_flow"],
  "A doctor with a $900k house and a renter teacher: who is wealthier? You can't tell yet. Why not?",
  [L("econ.flows_vs_stocks",F,"Net worth is a stock; cash flow is the flow that changes it."),L("crit.misleading_comparisons",A,"Income and wealth get confused in headlines.")],["CFPB","Federal Reserve (Survey of Consumer Finances)"])
pf.c("budgeting","Budgeting as a plan","cash_flow","A budget is a plan for money before you spend it; methods like 50/30/20 or zero-based are just formats.",["cash_flow"],
  "If you had to find $300 a month by Friday, where would you look first, and how would you know?",
  [L("econ.opportunity_cost",F,"Every dollar assigned to one thing is a dollar not available for another."),L("econ.behavioral_biases",F,"Mental accounting explains why separate 'buckets' work.")],["CFPB"])
pf.c("fixed_vs_variable","Fixed vs. variable expenses","cash_flow","Big recurring costs (housing, car, insurance) matter far more than small daily ones.",["budgeting"],
  "Cutting a daily $6 coffee saves about $2,000 a year. Is that where the real money is?",
  [L("home.energy_efficiency",A,"Heating and cooling are among the largest variable household bills."),L("phys.energy_and_power",F,"Your electric bill is priced in kilowatt-hours, a unit of energy.")],["CFPB","U.S. Energy Information Administration"])
pf.c("emergency_fund","Emergency fund","cash_flow","A cash buffer (commonly 3 to 6 months of essential expenses) keeps surprises from becoming debt.",["cash_flow","fixed_vs_variable"],
  "Your car needs a $1,200 repair tomorrow. What's the most expensive way to pay for it?",
  [L("crit.probability_over_time",F,"An unlikely event in any one month becomes likely over years."),L("home.component_lifespans",A,"Water heaters and furnaces fail on fairly predictable schedules.")],["CFPB"])
pf.c("sinking_funds","Sinking funds","cash_flow","Saving monthly for expenses you know are coming but that arrive irregularly.",["emergency_fund"],
  "Your roof will need replacing someday and your car will need tires. Are those emergencies?",
  [L("home.component_lifespans",A,"Roof, HVAC, and appliance lifespans tell you how much to set aside.")],["CFPB"])
pf.c("bank_accounts","Bank accounts and deposit insurance","banking","Checking vs. savings vs. high-yield savings, and how FDIC/NCUA insurance protects deposits.",["cash_flow"],
  "Your bank fails overnight. What happens to the $10,000 in your checking account?",
  [L("econ.banking_system",F,"Why banks pay interest at all: they lend your deposits out.")],["FDIC","NCUA"],["FDIC coverage limit (currently $250,000 per depositor, per bank, per ownership category)"])
pf.c("interest_apr_apy","Interest, APR, and APY","banking","Interest is the price of using money over time; APY includes compounding, APR usually doesn't.",["bank_accounts"],
  "Two accounts both say 5%. One pays you more. How?",
  [L("econ.interest_rates",F,"What sets interest rates in the economy.")],["CFPB","FDIC"])
pf.c("compound_interest","Compound interest","banking","Earning interest on interest makes growth exponential; the Rule of 72 estimates doubling time.",["interest_apr_apy"],
  "Would you rather have $1 million today, or a penny that doubles every day for 30 days?",
  [L("crit.exponential_growth",F,"Humans systematically underestimate exponential growth."),L("health.bacterial_growth",P,"Same doubling math explains how infections spread.")],["Investor.gov (SEC)"])
pf.c("inflation_real_returns","Inflation and real returns","banking","Inflation shrinks what money buys; the real return is your return minus inflation.",["compound_interest"],
  "Your savings grew 1% last year, and you still lost money. How?",
  [L("econ.inflation",F,"What causes inflation and how it's measured (CPI)."),L("econ.nominal_vs_real",F,"Adjusting numbers for inflation before comparing them.")],["Bureau of Labor Statistics","Investor.gov (SEC)"])
pf.c("time_value_of_money","Time value of money","banking","A dollar today is worth more than a dollar later because it can earn a return in the meantime.",["compound_interest","inflation_real_returns"],
  "Someone offers you $1,000 now or $1,100 in a year. Which is bigger?",
  [L("econ.interest_rates",F,"Interest rates are the market price of waiting."),L("econ.opportunity_cost",F,"Waiting costs you what the money could have earned.")],["Investor.gov (SEC)"])
pf.c("how_loans_work","How loans work","debt","Principal, interest rate, term, and amortization: why early payments are mostly interest.",["interest_apr_apy"],
  "On a 30-year mortgage, why does your first payment go mostly to interest?",
  [L("crit.framing_effects",A,"Loan offers lead with the monthly payment, which hides total cost.")],["CFPB"])
pf.c("good_vs_bad_debt","Costly vs. productive debt","debt","Judge debt by its interest rate against what it buys: high-rate consumer debt rarely pays off.",["how_loans_work","compound_interest"],
  "Is borrowing for school the same as borrowing for a vacation?",
  [L("econ.human_capital",F,"Education as an investment in future earnings."),L("crit.expected_value",F,"Weighing likely payoff against a certain cost.")],["CFPB","Federal Student Aid"])
pf.c("credit_cards","How credit cards work","debt","Grace periods, high APRs, and why paying only the minimum keeps you in debt for years.",["how_loans_work"],
  "You owe $5,000 at 22% and pay only the minimum. Roughly how long until it's gone?",
  [L("econ.behavioral_biases",F,"Anchoring: the minimum payment becomes the 'normal' payment.")],["CFPB"],["Typical credit card APRs"])
pf.c("debt_payoff","Paying off debt: avalanche vs. snowball","debt","Highest rate first saves the most money; smallest balance first can help motivation. Know the trade.",["good_vs_bad_debt","credit_cards"],
  "Pay off your smallest debt first or your most expensive one? The math and the psychology disagree.",
  [L("econ.behavioral_biases",F,"Why quick wins can change behavior."),L("health.habit_formation",P,"Same reward loop that makes exercise habits stick.")],["CFPB"])
pf.c("credit_reports","Credit reports","debt","Your credit report is the raw record lenders see; you can check it free and dispute errors.",["credit_cards"],
  "An FTC study found about 1 in 5 people had an error on at least one credit report. How would you even know?",
  [L("crit.claims_and_evidence",A,"Disputing an error means documenting evidence.")],["CFPB","FTC","AnnualCreditReport.com"],["How often free reports are available"])
pf.c("credit_scores","Credit scores","debt","Scores predict repayment from payment history, utilization, credit age, mix, and new credit.",["credit_reports"],
  "Closing an old, paid-off credit card can lower your credit score. Why?",
  [L("crit.correlation_vs_causation",F,"Scores use patterns that predict default; they don't measure character."),L("crit.base_rates",A,"Lenders price risk from group default rates.")],["CFPB","myFICO (Fair Isaac)"])
pf.c("car_loans","Car loans","debt","Longer terms lower the payment but raise total cost, and fast depreciation can leave you owing more than the car is worth.",["how_loans_work","credit_scores"],
  "Same car, same rate. Why does a 72-month loan cost more than a 48-month one if the payment is lower?",
  [L("crit.framing_effects",A,"Monthly payment framing hides total cost.")],["CFPB"],["Typical auto loan rates"])
pf.c("student_loans","Student loans","debt","Federal and private loans differ in protections, repayment options, and forgiveness; borrow against expected earnings.",["how_loans_work","good_vs_bad_debt"],
  "A federal and a private student loan can carry the same rate. Why is one much safer to owe?",
  [L("econ.human_capital",F,"Education as an investment in future earnings.")],["Federal Student Aid","CFPB"],["Federal loan rates","Repayment and forgiveness plans (changed in 2025)"])
pf.c("mortgage_basics","Mortgage basics","debt","Fixed vs. adjustable rates, 15- vs. 30-year terms, and how small rate changes move the payment.",["how_loans_work","credit_scores","time_value_of_money"],
  "Why does a 1-point rise in mortgage rates cut how much house people can afford by tens of thousands of dollars?",
  [L("econ.interest_rates",F,"How Federal Reserve policy and bond markets move mortgage rates.")],["CFPB"],["Current mortgage rates"])
pf.c("home_buying_costs","Down payments, PMI, and closing costs","debt","The cash needed to buy a home goes well beyond the down payment; under 20% down usually adds mortgage insurance.",["mortgage_basics"],
  "You saved 10% for a down payment. Why might you still need thousands more at closing, plus an extra monthly fee?",
  [L("home.home_inspection",A,"Knowing what you're actually buying before you borrow.")],["CFPB"],["PMI and loan program rules"])
pf.c("insurance_basics","How insurance works","protection","Pooling risk: pay a small certain cost to avoid a large uncertain one. Insure catastrophes, not small losses.",["emergency_fund"],
  "Insurers profit on average, so buying insurance loses money on average. Why is it still smart?",
  [L("crit.expected_value",F,"Insurance has negative expected value but reduces ruin risk."),L("crit.law_of_large_numbers",F,"Why pooling makes losses predictable for the insurer.")],["NAIC"])
pf.c("health_plan_terms","Health insurance cost sharing","protection","Premium, deductible, copay, coinsurance, and out-of-pocket max: who pays what, and when.",["insurance_basics"],
  "A plan with a lower premium can cost you more in a bad year. How?",
  [L("health.preventive_care",A,"Many plans cover preventive care at no cost; knowing that changes behavior.")],["HealthCare.gov","CMS"],["Out-of-pocket maximum limits"])
pf.c("choosing_health_plans","Choosing a health plan and HSAs","protection","Networks, plan types, and how high-deductible plans unlock a Health Savings Account.",["health_plan_terms"],
  "An HSA has a triple tax break that no other account offers. Why can't everyone open one?",
  [L("health.preventive_care",A,"Plan choice depends on how much care you expect to use."),L("crit.expected_value",F,"Comparing plans by expected yearly cost, not premium alone.")],["HealthCare.gov","IRS"],["HSA contribution limits","HDHP deductible thresholds"])
pf.c("home_renters_insurance","Homeowners and renters insurance","protection","Property vs. liability coverage, replacement cost vs. actual cash value, and exclusions like floods.",["insurance_basics"],
  "Your basement floods after a storm. Standard homeowners policies usually won't pay. Why not?",
  [L("home.water_damage",A,"Sudden pipe bursts vs. gradual leaks vs. floods are treated differently."),L("home.roofing",A,"Roof age and condition affect coverage and claims.")],["NAIC","FEMA (National Flood Insurance Program)"])
pf.c("auto_insurance","Auto insurance","protection","Liability, collision, and comprehensive coverage, and why state minimums rarely cover a serious crash.",["insurance_basics"],
  "Your policy pays up to the state minimum for injuries you cause. The hospital bills come to $200,000. Who pays the rest?",
  [L("phys.kinetic_energy",F,"Crash energy grows with the square of speed, which is why speed drives injury and claim size."),L("crit.expected_value",A,"Weighing higher premiums against rare huge liabilities.")],["NAIC","Insurance Information Institute"],["State minimum coverage amounts"])
pf.c("life_insurance","Life insurance","protection","Term vs. whole life, and sizing coverage to the income your dependents would lose.",["insurance_basics","time_value_of_money"],
  "Whole life builds cash value and never expires. Why is term usually the better fit for a young family?",
  [L("crit.expected_value",F,"Comparing what you pay against what the policy is likely to deliver."),L("health.lifespan_and_longevity",F,"Mortality rates by age set what insurance costs.")],["NAIC","Investor.gov (SEC)"])
pf.c("disability_insurance","Disability insurance","protection","Your ability to earn is your biggest asset, and losing it for months is more likely than most people think.",["insurance_basics"],
  "Working-age people are more likely to be unable to work for months than to die. Which one do most people insure?",
  [L("crit.base_rates",F,"Judging risk from actual frequencies, not vividness."),L("health.chronic_disease",A,"Most long disabilities come from illness, not accidents.")],["Social Security Administration","NAIC"])
pf.c("saving_vs_investing","Saving vs. investing","investing","Money needed soon belongs in safe accounts; money for the far future can take risk for higher returns.",["inflation_real_returns","emergency_fund"],
  "Why keep a house down payment in savings but retirement money in stocks?",
  [L("crit.risk_and_variance",F,"Risk as spread of outcomes, not just chance of loss.")],["Investor.gov (SEC)"])
pf.c("stocks","Stocks","investing","A stock is part ownership of a company; its value comes from expected future profits.",["saving_vs_investing"],
  "When you buy a share of a company, what do you actually own?",
  [L("econ.supply_and_demand",F,"Prices are set by buyers and sellers."),L("econ.corporations_and_profit",F,"Where company profits come from.")],["Investor.gov (SEC)","FINRA"])
pf.c("bonds","Bonds","investing","A bond is a loan to a company or government; when interest rates rise, existing bond prices fall.",["saving_vs_investing","interest_apr_apy"],
  "Bonds are called safe, yet the broad U.S. bond market lost about 13% in 2022. How?",
  [L("econ.interest_rates",F,"Why rate changes reprice every existing bond.")],["Investor.gov (SEC)","FINRA","TreasuryDirect"])
pf.c("diversification","Diversification","investing","Spreading money across many investments cuts the risk of any one failure without giving up much return.",["stocks","bonds"],
  "Many Enron employees held their retirement savings in Enron stock. What went wrong besides the fraud?",
  [L("crit.risk_and_variance",F,"Combining uncorrelated risks shrinks total variance."),L("crit.correlation_vs_causation",F,"Understanding correlation between assets.")],["Investor.gov (SEC)","FINRA"])
pf.c("index_funds_and_fees","Index funds and fees","investing","Low-cost index funds own the whole market; small annual fees compound into large losses.",["diversification","compound_interest"],
  "A 1% fee sounds tiny. Over 30 years it can eat about a quarter of your money. How?",
  [L("crit.survivorship_bias",F,"Why star fund managers' records look better than they are."),L("econ.efficient_markets",F,"Why beating the market consistently is hard.")],["Investor.gov (SEC)","SPIVA (S&P Dow Jones Indices)"])
pf.c("market_volatility","Market volatility and timing","investing","Markets drop often and recover unpredictably; trying to time them usually costs more than it saves.",["diversification"],
  "Missing a handful of the market's best days can sharply cut long-term returns. Why is timing so hard?",
  [L("crit.randomness_and_streaks",F,"Random sequences look patterned."),L("econ.business_cycle",F,"Recessions and recoveries drive big market moves.")],["Investor.gov (SEC)","FINRA"])
pf.c("asset_allocation","Asset allocation and rebalancing","investing","Your stock/bond mix should match your time horizon and tolerance for drops; rebalance to keep it.",["index_funds_and_fees","market_volatility"],
  "Why should a 25-year-old and a 60-year-old with the same savings invest differently?",
  [L("crit.risk_and_variance",A,"Matching variance to how long you can wait.")],["Investor.gov (SEC)"])
pf.c("tax_brackets","Marginal vs. effective tax rates","tax_retirement","Brackets tax each slice of income at its own rate, so a raise never lowers income-tax take-home pay.",["gross_vs_net"],
  "Can a raise leave you with less take-home pay because it 'bumps you into a higher bracket'?",
  [L("econ.taxes_and_incentives",F,"How taxes change behavior.")],["IRS"],["Bracket thresholds (adjusted yearly)"])
pf.c("employer_retirement_plans","401(k) plans and the employer match","tax_retirement","Workplace plans take contributions before tax, and the employer match is an instant return; vesting decides when it's yours.",["tax_brackets","asset_allocation"],
  "Your employer offers to match your 401(k). Where else can you get a guaranteed 50 to 100% return?",
  [L("econ.taxes_and_incentives",F,"Tax breaks exist to steer behavior toward saving.")],["IRS","U.S. Department of Labor","Investor.gov (SEC)"],["Contribution limits"])
pf.c("iras_roth_vs_traditional","IRAs: Roth vs. traditional","tax_retirement","Pay tax now (Roth) or later (traditional); the better choice depends on your tax rate now vs. in retirement.",["employer_retirement_plans"],
  "Pay tax now or pay it later: why does the right answer depend on what you'll earn decades from now?",
  [L("crit.uncertainty_and_ranges",F,"Deciding when future tax rates are unknown.")],["IRS","Investor.gov (SEC)"],["Contribution limits","Roth income limits"])
pf.c("social_security","Social Security","tax_retirement","Payroll taxes fund benefits based on your 35 highest-earning years; claiming age changes the check for life.",["gross_vs_net","inflation_real_returns"],
  "Claim Social Security at 62 or wait until 70, and the monthly check differs by roughly 75%. Why?",
  [L("health.lifespan_and_longevity",A,"Whether waiting pays off depends on how long you live."),L("econ.government_budgets",F,"How the program is funded and why its trust fund is projected to run short.")],["Social Security Administration"],["Full retirement age","Benefit formula and trust fund projections"])
pf.c("retirement_planning","How much is enough to retire","tax_retirement","Your target depends on spending, not salary; withdrawal rules of thumb like 4% are rough guides.",["iras_roth_vs_traditional","social_security","inflation_real_returns"],
  "How much do you need to stop working, and why is the answer about spending, not salary?",
  [L("health.lifespan_and_longevity",A,"Longer lives mean savings must last longer."),L("crit.uncertainty_and_ranges",F,"Plans should use ranges, not single numbers.")],["Social Security Administration","Investor.gov (SEC)"])
pf.c("rent_vs_buy","Renting vs. buying","big_decisions","Compare total costs (maintenance, taxes, insurance, transaction fees, lost returns), not rent vs. mortgage payment.",["home_buying_costs","time_value_of_money"],
  "People say rent is 'throwing money away.' Is it?",
  [L("home.maintenance_costs",A,"Owners pay for every repair; renters don't."),L("econ.opportunity_cost",F,"Down payment money could have been invested instead.")],["CFPB","HUD"])
pf.c("investment_scams","Investment scams","big_decisions","Guaranteed high returns, pressure to act fast, and unregistered sellers are the classic red flags.",["index_funds_and_fees"],
  "A friend's crypto 'opportunity' guarantees 2% a week. What should set off alarms?",
  [L("crit.persuasion_red_flags",F,"Urgency, authority, and social proof as manipulation tools."),L("crit.base_rates",F,"Legit investments almost never promise steady high returns.")],["Investor.gov (SEC)","FINRA BrokerCheck","FTC"])
pf.c("identity_theft","Identity theft and credit freezes","big_decisions","Stolen personal data lets criminals borrow in your name; a free credit freeze blocks most of it.",["credit_reports"],
  "Someone opens a credit card in your name. What one free step would have stopped it?",
  [L("crit.persuasion_red_flags",A,"Phishing uses the same pressure tactics as investment scams.")],["FTC (IdentityTheft.gov)","CFPB"])
pf.c("money_psychology","Money psychology","big_decisions","Loss aversion, present bias, and lifestyle creep explain most money mistakes better than lack of knowledge.",["budgeting","market_volatility"],
  "Why do raises so often vanish without making people feel richer?",
  [L("econ.behavioral_biases",F,"The research behind loss aversion and present bias."),L("health.habit_formation",P,"Same mechanisms behind diet and exercise lapses."),L("crit.cognitive_biases",F,"General catalog of thinking errors.")],["CFPB"])
pf.c("beneficiaries_and_wills","Beneficiaries and wills","big_decisions","Account beneficiary forms usually override a will, so both need to stay up to date.",["life_insurance","iras_roth_vs_traditional"],
  "Your will leaves everything to your sister, but your 401(k) goes to your ex. How?",
  [L("crit.cognitive_biases",A,"Status quo bias: forms filled out once and never revisited.")],["CFPB","FINRA"])

pf.interactives({
  "gross_vs_net":"jars","cash_flow":"jars","net_worth":"sort","budgeting":"jars","fixed_vs_variable":"sort",
  "emergency_fund":"choices","sinking_funds":"jars","bank_accounts":"choices","interest_apr_apy":"growth",
  "compound_interest":"growth","inflation_real_returns":"growth","time_value_of_money":"growth",
  "how_loans_work":"growth","good_vs_bad_debt":"sort","credit_cards":"growth","debt_payoff":"choices",
  "credit_reports":"sort","credit_scores":"jars","car_loans":"growth","student_loans":"choices",
  "mortgage_basics":"growth","home_buying_costs":"jars","insurance_basics":"choices","health_plan_terms":"jars",
  "choosing_health_plans":"choices","home_renters_insurance":"sort","auto_insurance":"sort","life_insurance":"choices",
  "disability_insurance":"choices","saving_vs_investing":"sort","stocks":"growth","bonds":"sort",
  "diversification":"growth","index_funds_and_fees":"growth","market_volatility":"growth","asset_allocation":"jars",
  "tax_brackets":"jars","employer_retirement_plans":"growth","iras_roth_vs_traditional":"choices",
  "social_security":"choices","retirement_planning":"growth","rent_vs_buy":"choices","investment_scams":"sort",
  "identity_theft":"choices","money_psychology":"choices","beneficiaries_and_wills":"choices",
})
pf.finish(sys.argv[1])
