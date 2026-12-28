const testRows = [
  ['HbA1c (3 Months Sugar)','hba1c',299,500,'No Fasting Required','Diabetes'],
  ['Blood Sugar - Fasting (FBS)','fasting-blood-sugar',79,90,'8-10 Hours Fasting Required','Diabetes'],
  ['Blood Sugar - PP (Post Meal)','post-prandial-blood-sugar',79,90,'2 Hours After Meal','Diabetes'],
  ['Blood Sugar - Random (RBS)','random-blood-sugar',79,90,'No Fasting Required','Diabetes'],
  ['Thyroid Profile (T3, T4, TSH)','thyroid-profile-t3-t4-tsh',249,550,'No Fasting Required','Thyroid'],
  ['TSH (Thyroid Stimulating Hormone)','tsh',149,250,'No Fasting Required','Thyroid'],
  ['Free Thyroid Profile (FT3, FT4, TSH)','thyroid-profile-extended',399,700,'No Fasting Required','Thyroid'],
  ['Complete Blood Count (CBC)','complete-blood-count-cbc',199,360,'No Fasting Required','Hematology'],
  ['ESR (Erythrocyte Sedimentation Rate)','esr',119,150,'No Fasting Required','Hematology'],
  ['C-Reactive Protein (CRP)','crp',219,250,'No Fasting Required','Infection'],
  ['Widal Test (Typhoid)','widal-test',129,200,'No Fasting Required','Infection'],
  ['Malaria Antigen','malaria-antigen',349,600,'No Fasting Required','Infection'],
  ['Dengue (NS1 / IgG / IgM)','dengue-ns1-antigen',599,800,'No Fasting Required','Infection'],
  ['Lipid Profile (Cholesterol)','lipid-profile',399,800,'10-12 Hours Fasting Required','Heart'],
  ['Liver Function Test (LFT)','liver-function-test-lft',349,650,'8-10 Hours Fasting Recommended','Liver'],
  ['Kidney Function Test (KFT)','kidney-function-test-kft',349,550,'No Fasting Required','Kidney'],
  ['Serum Creatinine','creatinine',119,150,'No Fasting Required','Kidney'],
  ['Serum Uric Acid','uric-acid',129,170,'No Fasting Required','Kidney'],
  ['Vitamin D (25-Hydroxy)','vitamin-d-total',599,1200,'No Fasting Required','Vitamins'],
  ['Vitamin B12','vitamin-b12',399,800,'No Fasting Required','Vitamins'],
  ['Iron Profile','iron-studies',349,550,'8-10 Hours Fasting Recommended','Hematology'],
  ['Ferritin','ferritin',249,300,'No Fasting Required','Hematology'],
  ['Total Calcium','calcium',139,190,'No Fasting Required','Vitamins'],
  ['Electrolytes (Sodium, Potassium)','electrolytes',229,350,'No Fasting Required','Kidney'],
  ['Urine Routine Examination','urine-routine-examination',99,120,'No Fasting Required','Kidney'],
  ['Urine Culture & Sensitivity','urine-culture',399,700,'No Fasting Required','Kidney'],
  ['Beta hCG (Pregnancy Confirmation)','beta-hcg',349,600,'No Fasting Required','Women wellness'],
  ['Blood Group (ABO & Rh)','blood-group-rh-factor',119,150,'No Fasting Required','Hematology']
]
const testImageFor = name => {
  const value = name.toLowerCase()
  if (/thyroid|tsh|hcg/.test(value)) return '/images/thyroid-women.svg'
  if (/dengue|malaria|widal|crp/.test(value)) return '/images/fever-dengue.svg'
  if (/vitamin|calcium/.test(value)) return '/images/vitamins-bone.svg'
  if (/liver|urine/.test(value)) return '/images/urine-liver.svg'
  if (/hba1c|sugar|lipid|kidney|creatinine|uric acid|electrolytes/.test(value)) return '/images/diabetes-heart.svg'
  return '/images/blood-test.svg'
}
export const tests = testRows.map(([name, slug, sellingPrice, mrp, preparation, category]) => ({
  name, slug, category, shortDescription: `${name} diagnostic test. Check your result with a qualified doctor.`, sampleType: /Urine/.test(name) ? 'Urine' : 'Blood', preparation, fastingRequired: preparation.toLowerCase().includes('fasting required'), reportTAT: '3-18 Hours', imageUrl: testImageFor(name), homeCollection: true, mrp, sellingPrice, discountPercent: Math.round((mrp - sellingPrice) / mrp * 100), status: 'active'
}))

const packageRows = [
  ['Basic Full Body Checkup (Super-1)','basic-full-body-checkup',649,1499,'55+ Parameters','Blood','10-12 Hours Fasting Required','Ideal for routine annual health screening. Covers essential blood sugar, thyroid, liver, kidney, iron, and cholesterol markers to detect early health imbalances.',['Blood Sugar - Fasting (FBS)','Complete Blood Count (CBC)','ESR (Erythrocyte Sedimentation Rate)','Lipid Profile (Cholesterol)','Thyroid Profile (T3, T4, TSH)','Liver Function Test (LFT)','Kidney Function Test (KFT)','Iron Profile']],
  ['Smart Full Body Checkup (Super-2)','smart-full-body-checkup',749,1799,'57+ Parameters','Blood','10-12 Hours Fasting Required','Our most booked preventive health checkup. Includes all basic organ function tests plus HbA1c for a 3-month average blood sugar assessment.',['Blood Sugar - Fasting (FBS)','Complete Blood Count (CBC)','ESR (Erythrocyte Sedimentation Rate)','Lipid Profile (Cholesterol)','Thyroid Profile (T3, T4, TSH)','Liver Function Test (LFT)','Kidney Function Test (KFT)','Iron Profile','HbA1c (3 Months Sugar)']],
  ['Complete Full Body Checkup (Super-3)','complete-full-body-checkup',1249,2999,'70+ Parameters','Blood + Urine','10-12 Hours Fasting Required','A comprehensive full-body checkup covering vital organs along with Vitamin D, Vitamin B12, and Urine Routine to evaluate energy, immunity, and bone health.',['Blood Sugar - Fasting (FBS)','Complete Blood Count (CBC)','ESR (Erythrocyte Sedimentation Rate)','Lipid Profile (Cholesterol)','Thyroid Profile (T3, T4, TSH)','Liver Function Test (LFT)','Kidney Function Test (KFT)','Iron Profile','HbA1c (3 Months Sugar)','Vitamin B12','Vitamin D (25-Hydroxy)','Urine Routine Examination']],
  ['Fever Profile','fever-profile',899,1530,'40+ Parameters','Blood + Urine','No Fasting Required','Designed for persistent or seasonal fever to help identify common infections like typhoid, malaria, and internal inflammation.',['Complete Blood Count (CBC)','Malaria Antigen','Widal Test (Typhoid)','C-Reactive Protein (CRP)','Urine Routine Examination']],
  ['Diabetes & Heart Care Package','diabetes-heart-care-package',999,2540,'35+ Parameters','Blood + Urine','10-12 Hours Fasting Required','Specially curated for diabetic and heart-conscious individuals to monitor 3-month blood sugar, cholesterol levels, and early kidney health.',['HbA1c (3 Months Sugar)','Blood Sugar - Fasting (FBS)','Lipid Profile (Cholesterol)','Kidney Function Test (KFT)','Urine Microalbumin','Urine Routine Examination']],
  ['Women Wellness / PCOD Package','women-wellness-pcod-package',999,2700,'36+ Parameters','Blood','8-10 Hours Fasting Required (Recommended Day 2 or Day 3 of periods)','Tailored for women experiencing irregular periods, weight fluctuations, fatigue, or hormonal concerns—covering thyroid, PCOD hormones, and iron levels.',['Complete Blood Count (CBC)','Thyroid Profile (T3, T4, TSH)','LH (Luteinising Hormone)','Prolactin','Total Testosterone','Blood Sugar - Fasting (FBS)','Iron Profile']],
  ['Senior Citizen Full Body Package','senior-citizen-full-body-package',1699,2999,'73+ Parameters','Blood + Urine','10-12 Hours Fasting Required','Complete head-to-toe health screening for elders (45+ years), including vital organs, vitamins, bone calcium, uric acid, and joint inflammation markers.',['Blood Sugar - Fasting (FBS)','Complete Blood Count (CBC)','ESR (Erythrocyte Sedimentation Rate)','Lipid Profile (Cholesterol)','Thyroid Profile (T3, T4, TSH)','Liver Function Test (LFT)','Kidney Function Test (KFT)','Iron Profile','HbA1c (3 Months Sugar)','Vitamin B12','Vitamin D (25-Hydroxy)','Urine Routine Examination','Total Calcium','Serum Uric Acid','Rheumatoid Factor (RA Factor Quantitative)']],
  ['Vitamin & Bone Care Package','vitamin-bone-care-package',999,2390,'4 Essential Tests','Blood','No Fasting Required','Recommended for fatigue, body ache, hair fall, or joint weakness—checks essential Vitamin D, Vitamin B12, Calcium, and Phosphorus levels.',['Vitamin D (25-Hydroxy)','Vitamin B12','Total Calcium','Serum Inorganic Phosphorus']],
  ['Dengue / Monsoon Fever Panel','dengue-monsoon-fever-panel',1499,2599,'42+ Parameters','Blood + Urine','No Fasting Required','Complete seasonal fever screening covering Dengue (NS1/IgG/IgM), Malaria, Typhoid, CBC platelet count, and CRP infection markers.',['Complete Blood Count (CBC)','Malaria Antigen','Widal Test (Typhoid)','C-Reactive Protein (CRP)','Urine Routine Examination','Dengue (NS1 / IgG / IgM)']]
]
const packageImageFor = slug => {
  if (slug === 'fever-profile' || slug === 'dengue-monsoon-fever-panel') return '/images/fever-dengue.svg'
  if (slug === 'diabetes-heart-care-package') return '/images/diabetes-heart.svg'
  if (slug === 'women-wellness-pcod-package') return '/images/thyroid-women.svg'
  if (slug === 'senior-citizen-full-body-package') return '/images/senior-citizen.svg'
  if (slug === 'vitamin-bone-care-package') return '/images/vitamins-bone.svg'
  return '/images/full-body.svg'
}
export const packages = packageRows.map(([name, slug, sellingPrice, mrp, parameterCount, sampleType, preparation, description, includedTestNames], index) => ({ name, slug, sellingPrice, mrp, parameterCount, sampleType, preparation, description, includedTestNames, includedTests: includedTestNames.map(testName => ({ name: testName })), reportTAT: '3-18 Hours', imageUrl: packageImageFor(slug), discountPercent: Math.round((mrp-sellingPrice)/mrp*100), status: 'active', featured: slug === 'smart-full-body-checkup', displayOrder: index + 1 }))

export const testBySlug = slug => tests.find(item => item.slug === slug)
export const packageBySlug = slug => packages.find(item => item.slug === slug)
