// SSCU Enhanced Care course (UHNM Surgical Special Care Unit), started 12 Dec 2026.
// Built from the SSCU Enhanced Care Competency Framework v2 (reviewed Sept 2026), one spoke per framework section.
// Each skill = one competency area. "Read" lists the framework points the nurse must be able to discuss with an assessor,
// "Summary" gives the key points, then a short quiz.
// The summaries and quizzes are a FIRST DRAFT by Claude: they must be checked by an SSCU nurse educator before use.
// Teaching notes and videos are still to be written.
import type { Question, Section, Skill } from './content';

export type EcMark = 'arrow' | 'bowel' | 'monitor' | 'clipboard' | 'lungs' | 'heart';
type Group = { heading: string; points: string[] };
type EcSkill = { title: string; groups: Group[]; summary: string[]; quiz: Question[] };
export type EcSpoke = {
  name: string; // on the cog
  title: string; // in the top box
  mark: EcMark;
  color: string;
  deep: string;
  border: string;
  line: string;
  light: string;
  skills: EcSkill[];
};

const NOTE =
  'Draft outline. Teaching notes for this competency are still to be written. For now, use these points to guide your reading, and talk them through with an experienced practitioner, who can sign you off. If you don’t know a point yet, that’s a good thing: look it up, and ask yourself why.';

/* ======================= 1. ERAS ======================= */

const ERAS: EcSkill[] = [
  {
    title: 'Adequate nutrition',
    groups: [
      { heading: 'Clinical assessment', points: ['How would you conduct a comprehensive post-operative nutritional assessment?', 'What lab results and clinical indicators might identify nutritional deficits or intolerance to feeding?', 'How might you recognise post-operative ileus and delayed gastric emptying? Which patients are at risk?'] },
      { heading: 'Implementation and monitoring', points: ['How is early oral intake implemented safely in SSCU?', 'How would you monitor a patient’s tolerance to early oral intake or enteral feeding?', 'How would you monitor a patient’s tolerance to TPN?', 'When would you refer for an initial or further dietetic review? When would you refer to SaLT?'] },
      { heading: 'Education', points: ['What education might you give patients and relatives about nutrition after major surgery?'] },
    ],
    summary: ['Nutrition is one of the three pillars of ERAS.', 'Assess intake, weight, labs and gut function every day.', 'Watch for ileus: distension, vomiting, high aspirates, no flatus.', 'Refer to the dietitian early; to SaLT if swallowing is a concern.'],
    quiz: [
      { q: 'Which of these suggests post-operative ileus?', options: ['Abdominal distension, vomiting and high NG aspirates', 'Passing flatus and tolerating diet', 'A soft, non-tender abdomen', 'Normal bowel sounds and appetite'], answer: 0, why: 'Ileus stops gut motility, so fluid and gas build up.' },
      { q: 'A patient on TPN needs close monitoring of which of these?', options: ['Hair growth', 'Blood glucose and electrolytes', 'Visual acuity', 'Peak flow'], answer: 1, why: 'TPN can cause hyperglycaemia and electrolyte shifts, including refeeding syndrome.' },
      { q: 'When would you refer to SaLT?', options: ['A patient with nausea only', 'A patient who wants a different menu', 'A patient with concerns about swallowing safety', 'Every patient on day 1'], answer: 2, why: 'Speech and language therapists assess swallowing and aspiration risk.' },
    ],
  },
  {
    title: 'Early mobilisation',
    groups: [
      { heading: 'Clinical assessment and implementation', points: ['How would you assess whether a patient is safe to mobilise after surgery? How would you monitor their tolerance?', 'How do you reduce the risks of early mobilisation?', 'If a patient cannot get out of bed, what other options do you have?', 'What do you do to help a patient stick to their mobility and breathing exercises?'] },
      { heading: 'Education', points: ['What education might you give patients and relatives about mobilisation and exercises after major surgery?', 'How might you promote patient engagement with mobility and exercises?'] },
    ],
    summary: ['Mobilising early reduces chest infection, VTE and deconditioning.', 'Check observations, pain, lines and drains before you start.', 'Sitting out, bed exercises and chest physio still count if walking isn’t possible.', 'Set goals with the patient and explain why it matters.'],
    quiz: [
      { q: 'Which complication does early mobilisation help prevent?', options: ['Venous thromboembolism', 'Hypocalcaemia', 'Anastomotic leak', 'Hyperkalaemia'], answer: 0, why: 'Moving reduces venous stasis, as well as chest complications.' },
      { q: 'Before mobilising a patient, which is most important to check?', options: ['Their menu choice', 'Observations, pain control, and lines and drains secured', 'Their next of kin', 'Their weight'], answer: 1, why: 'A safe start needs stable observations, good analgesia and secure attachments.' },
      { q: 'A patient can’t get out of bed yet. What can you still do?', options: ['Nothing until they can stand', 'Bed rest only', 'Bed exercises, sitting upright and breathing exercises', 'Wait for physio on Monday'], answer: 2, why: 'Mobilisation is a spectrum; something is better than nothing.' },
    ],
  },
  {
    title: 'Multimodal analgesia: assessment',
    groups: [
      { heading: 'Clinical assessment and implementation', points: ['How would you carry out a comprehensive pain assessment?', 'How would you judge how well a patient’s analgesia is working?', 'How would you assess a patient with an epidural?', 'How exactly do epidural and local anaesthetic infusions work?', 'When would you re-escalate to the acute pain team?'] },
    ],
    summary: ['Multimodal means several drugs and methods together, to reduce opioid use.', 'Assess pain at rest and on movement or coughing, not just at rest.', 'For an epidural: block height, motor block, pressure areas, site and blood pressure.', 'Escalate a failing or one-sided block, or worsening motor block.'],
    quiz: [
      { q: 'Why is pain assessed on coughing or movement, not just at rest?', options: ['It is quicker', 'Pain that stops coughing and moving causes complications', 'It is only needed for epidurals', 'Patients prefer it'], answer: 1, why: 'Analgesia must let the patient breathe deeply, cough and mobilise.' },
      { q: 'A new dense motor block in a patient with an epidural should prompt what?', options: ['Urgent escalation: it may be an epidural haematoma or abscess', 'Increase the epidural rate', 'Reassurance only', 'Review in the morning'], answer: 0, why: 'Rising motor block can mean spinal cord compression, which is an emergency.' },
      { q: 'What does "multimodal" analgesia mean?', options: ['Opioids only, at high dose', 'One drug given by several routes', 'Combining drugs and techniques that work in different ways', 'Analgesia only when asked'], answer: 2, why: 'Combining approaches improves pain control and reduces opioid side effects.' },
    ],
  },
  {
    title: 'Analgesia: safety and education',
    groups: [
      { heading: 'Monitoring and safety', points: ['How would you recognise and respond to local anaesthetic toxicity?', 'How would you recognise and respond to an opioid overdose?'] },
      { heading: 'Patient education', points: ['What education would you give patients about post-operative pain management?', 'How would you teach patients about PCA use, breathing exercises, and non-drug strategies such as heat, positioning and cognitive techniques?'] },
    ],
    summary: ['LA toxicity: perioral tingling, tinnitus, confusion, seizures, arrhythmias. Stop the infusion and call for help.', 'Opioid overdose: sedation, slow breathing and pinpoint pupils.', 'Know where the reversal agents and LA toxicity guidance are kept.', 'Only the patient presses their PCA button.'],
    quiz: [
      { q: 'Which is an early sign of local anaesthetic toxicity?', options: ['Rash on the back', 'Perioral tingling and tinnitus', 'High urine output', 'Hiccups'], answer: 1, why: 'Early central nervous system signs come before seizures and arrhythmias.' },
      { q: 'Which triad suggests opioid toxicity?', options: ['Fever, rash, joint pain', 'Tachycardia, sweating, dilated pupils', 'Sedation, slow breathing, pinpoint pupils', 'Thirst, polyuria, weight loss'], answer: 2, why: 'Opioids depress consciousness and breathing and constrict the pupils.' },
      { q: 'Who should press the PCA button?', options: ['Only the patient', 'Relatives, when the patient sleeps', 'The nurse at every set of observations', 'Anyone at the bedside'], answer: 0, why: 'If the patient is too drowsy to press it, they don’t get more: that’s the safety feature.' },
    ],
  },
  {
    title: 'ERAS: teamwork, leadership and governance',
    groups: [
      { heading: 'Interprofessional teamwork', points: ['What priorities do the SSCU oesophagectomy and pancreaticoduodenectomy ERAS pathways set out?', 'How do you work with the MDT to make sure ERAS is put into practice?', 'How do you take part in local governance, incident review and continuous quality improvement?'] },
      { heading: 'Leadership and governance', points: ['How do you promote and advocate ERAS within SSCU, especially for newer members of staff?', 'How do you see yourself as a leader in SSCU? Are there traits you want to develop?'] },
    ],
    summary: ['Know the local ERAS pathways for oesophagectomy and Whipple’s.', 'ERAS is a team effort: nursing, surgeons, anaesthetists, dietitians, physios.', 'Report incidents and use them to improve.', 'Lead by example for newer staff.'],
    quiz: [
      { q: 'Which three areas does the SSCU framework place at the heart of ERAS?', options: ['Nutrition, early mobilisation and multimodal analgesia', 'Fasting, bed rest and opioids', 'Antibiotics, catheters and drains', 'Imaging, bloods and ECGs'], answer: 0, why: 'These are the three ERAS pillars in the framework.' },
      { q: 'Why report incidents, even minor ones?', options: ['To find someone to blame', 'Learning and quality improvement', 'It is optional', 'Only for serious harm'], answer: 1, why: 'Governance is about spotting patterns and improving care.' },
      { q: 'Who delivers ERAS?', options: ['The surgeon alone', 'The dietitian alone', 'The whole multidisciplinary team', 'The patient alone'], answer: 2, why: 'Every profession has a part, and the patient is central.' },
    ],
  },
];

/* ======================= 2. Anatomy, physiology and surgical implications ======================= */

const ANATOMY: EcSkill[] = [
  {
    title: 'Upper GI tract',
    groups: [
      { heading: 'Anatomy and disease', points: ['Describe upper GI anatomy in detail.', 'What is Barrett’s oesophagus?', 'Which cancers mainly affect the oesophagus?'] },
      { heading: 'After surgery', points: ['Describe the physiological changes after oesophagectomy and gastrectomy (partial and total).', 'Why do patients need chest drains after oesophagectomy? Describe the care in detail.', 'Why may post-op upper GI patients have problems with aspirates, gut motility and nutrition?', 'Why may they need increasing respiratory and cardiovascular support?'] },
    ],
    summary: ['Barrett’s: the lower oesophagus lining changes after long-term reflux, and can lead to adenocarcinoma.', 'Oesophageal cancers: adenocarcinoma and squamous cell carcinoma.', 'Oesophagectomy usually enters the chest, so chest drains are needed.', 'Watch for leak, chest complications, AF and poor gastric emptying.'],
    quiz: [
      { q: 'Barrett’s oesophagus is a risk factor for which cancer?', options: ['Oesophageal adenocarcinoma', 'Gastric lymphoma', 'Hepatocellular carcinoma', 'Pancreatic cancer'], answer: 0, why: 'The changed lining (metaplasia) can progress to adenocarcinoma.' },
      { q: 'Why do patients have chest drains after oesophagectomy?', options: ['To give feed', 'Because the chest is opened during the operation', 'To measure blood pressure', 'To drain the bladder'], answer: 1, why: 'Most approaches go through the chest, so air and fluid need draining.' },
      { q: 'Which arrhythmia is common after oesophagectomy and can be an early sign of a leak?', options: ['Complete heart block', 'Ventricular tachycardia', 'Atrial fibrillation', 'Sinus bradycardia'], answer: 2, why: 'New AF should prompt a search for a leak or chest complication.' },
    ],
  },
  {
    title: 'Lower GI tract',
    groups: [
      { heading: 'Anatomy', points: ['Describe the anatomy of the lower GI tract and its main vessels.'] },
      { heading: 'Procedures', points: ['Describe the physiological changes after right and left hemicolectomy, total colectomy, small bowel resection, Hartmann’s procedure, anterior resection and abdominoperineal resection (APR).'] },
      { heading: 'Stomas and assessment', points: ['How are ileostomies and colostomies managed, and their complications such as retraction, necrosis, high output and prolapse?', 'Outline how you’d carry out a simple abdominal assessment.'] },
    ],
    summary: ['Know which vessels supply which part of the bowel.', 'Hartmann’s leaves an end colostomy and a rectal stump; APR removes the anus too.', 'High-output ileostomy risks dehydration and low magnesium and potassium.', 'A dark or black stoma needs urgent review.'],
    quiz: [
      { q: 'What is the main risk of a high-output ileostomy?', options: ['Dehydration and electrolyte loss', 'Constipation', 'Hypercalcaemia', 'Weight gain'], answer: 0, why: 'Small bowel content is liquid and rich in salts.' },
      { q: 'A stoma looks dusky and black. What does that suggest?', options: ['Normal healing', 'Necrosis: escalate urgently', 'Prolapse', 'High output'], answer: 1, why: 'A healthy stoma is pink and moist; black means poor blood supply.' },
      { q: 'What does a Hartmann’s procedure leave?', options: ['A loop ileostomy', 'A primary anastomosis', 'An end colostomy and a rectal stump', 'No stoma'], answer: 2, why: 'The bowel is not rejoined at the first operation.' },
    ],
  },
  {
    title: 'Hepato-pancreato-biliary (HPB)',
    groups: [
      { heading: 'Anatomy and physiology', points: ['Describe the anatomy and physiology of the liver (including its blood supply), gallbladder, biliary tree and pancreas (including its exocrine and endocrine functions).'] },
      { heading: 'Procedures', points: ['Describe the physiological changes after pancreaticoduodenectomy (Whipple’s and PPPD).', 'What do ERCP and MRCP involve?', 'Why do we give octreotide?', 'What is a pancreatic fistula?'] },
      { heading: 'Conditions', points: ['What is the difference between cholelithiasis, choledocholithiasis, cholecystitis, cholangitis and pancreatitis?'] },
    ],
    summary: ['The pancreas makes digestive enzymes (exocrine) and insulin and glucagon (endocrine).', 'ERCP is an endoscopic procedure that can treat; MRCP is a scan only.', 'Octreotide reduces pancreatic secretions, to lower the risk of fistula.', 'Cholangitis is infection of the bile ducts and can make a patient very unwell quickly.'],
    quiz: [
      { q: 'Why is octreotide given after pancreatic surgery?', options: ['To reduce pancreatic secretions', 'To treat pain', 'To raise blood pressure', 'As an antibiotic'], answer: 0, why: 'Less pancreatic juice means less risk of a fistula.' },
      { q: 'What is the difference between ERCP and MRCP?', options: ['They are the same', 'ERCP is endoscopic and can treat; MRCP is a scan only', 'MRCP removes stones', 'ERCP is a blood test'], answer: 1, why: 'ERCP can remove stones and place stents.' },
      { q: 'Stones in the common bile duct are called what?', options: ['Cholecystitis', 'Cholelithiasis', 'Choledocholithiasis', 'Pancreatitis'], answer: 2, why: 'Cholelithiasis means stones in the gallbladder.' },
    ],
  },
  {
    title: 'Vascular',
    groups: [
      { heading: 'Anatomy', points: ['Describe the anatomy of the arterial and venous systems: the aorta and its branches, carotid, femoral, popliteal and peripheral vessels.'] },
      { heading: 'Procedures and complications', points: ['Show understanding of the vascular operations seen in SSCU: AAA repair (open and EVAR), endarterectomy, bypass grafts such as femoral-popliteal, and amputation.', 'Show understanding of their complications, such as bleeding, graft occlusion and renal impairment after AAA repair.', 'How would you assess distal perfusion after limb revascularisation?', 'What is compartment syndrome?', 'Why might a patient need a lumbar drain after EVAR?'] },
    ],
    summary: ['Check distal perfusion: colour, warmth, capillary refill, pulses (Doppler), sensation and movement.', 'Compartment syndrome: pain out of proportion, worse on passive stretch. Escalate urgently.', 'Lumbar drains protect the spinal cord after extensive aortic repair.', 'AAA repair can cause renal impairment: watch urine output.'],
    quiz: [
      { q: 'What is an early sign of compartment syndrome?', options: ['Pain out of proportion, worse on passive stretch', 'An absent pulse', 'A warm, pink limb', 'Itching'], answer: 0, why: 'Pulses are often still present early; loss of pulses is a late sign.' },
      { q: 'Why might a lumbar drain be used after complex EVAR?', options: ['To give analgesia', 'To lower spinal fluid pressure and protect the spinal cord', 'To drain urine', 'To measure blood pressure'], answer: 1, why: 'It improves spinal cord blood flow and reduces the risk of paraplegia.' },
      { q: 'After AAA repair, falling urine output should make you think of what?', options: ['Overhydration only', 'Normal recovery', 'Renal impairment or bleeding', 'Ileus'], answer: 2, why: 'The renal arteries arise near the aneurysm, and bleeding reduces kidney perfusion.' },
    ],
  },
  {
    title: 'Head and neck',
    groups: [
      { heading: 'Anatomy', points: ['Show your knowledge of upper airway anatomy and other structures in the neck: nerves, muscles and vessels.'] },
      { heading: 'Procedures and complications', points: ['Show understanding of radical neck dissection, thyroidectomy and parathyroidectomy, glossectomy and mandibulectomy, and laryngectomy.', 'Recognise their complications: low calcium after thyroidectomy, haematoma, swallowing problems and airway compromise.', 'Outline the post-op priorities for head and neck patients.', 'Describe in depth the difference between a tracheostomy and a laryngectomy, and how each changes post-op care.'] },
    ],
    summary: ['A neck haematoma can block the airway quickly: know your local emergency plan.', 'Low calcium after thyroidectomy: tingling around the mouth and in the fingers, cramps.', 'Laryngectomy patients breathe only through the neck: they cannot be oxygenated via the mouth.', 'Airway first, always.'],
    quiz: [
      { q: 'Which problem can follow thyroidectomy because the parathyroids are affected?', options: ['Hypercalcaemia', 'Hypocalcaemia', 'Hyperkalaemia', 'Hypoglycaemia'], answer: 1, why: 'The parathyroid glands control calcium and can be bruised or removed.' },
      { q: 'A laryngectomy patient desaturates. Where do you give oxygen?', options: ['Via the neck stoma', 'Via a face mask over the mouth', 'Via nasal cannulae', 'Via the mouth and nose'], answer: 0, why: 'After laryngectomy, the upper airway is no longer connected to the lungs.' },
      { q: 'What is the most dangerous early complication of neck surgery?', options: ['A mild sore throat', 'Constipation', 'A haematoma compressing the airway', 'Hiccups'], answer: 2, why: 'It can obstruct the airway within minutes.' },
    ],
  },
  {
    title: 'Urology, renal and electrolytes',
    groups: [
      { heading: 'Anatomy and procedures', points: ['Describe the anatomy and physiology of the urinary tract.', 'Describe nephrectomy, cystectomy, urostomy, nephrostomy and ureteric stents.'] },
      { heading: 'Acute kidney injury', points: ['Outline pre-renal, renal and post-renal causes of AKI.', 'Discuss how kidney function is assessed.', 'Why might AKI follow hypovolaemia, sepsis or contrast?'] },
      { heading: 'Electrolytes', points: ['Why is electrolyte monitoring crucial?', 'What can electrolyte imbalances lead to?', 'Which imbalances do we see most often in SSCU, and why?'] },
    ],
    summary: ['AKI causes are pre-renal (poor perfusion), renal (kidney damage) or post-renal (blockage).', 'Assess with urine output, creatinine and urea, and trends against baseline.', 'Potassium and magnesium imbalances can cause dangerous arrhythmias.', 'Check for a blocked catheter before anything else when urine output drops.'],
    quiz: [
      { q: 'Hypovolaemia causing AKI is which type?', options: ['Pre-renal', 'Renal', 'Post-renal', 'None'], answer: 0, why: 'The kidneys aren’t getting enough blood flow.' },
      { q: 'Why is potassium so closely monitored?', options: ['It affects hair growth', 'High or low levels can cause dangerous arrhythmias', 'It only affects the kidneys', 'It causes ileus only'], answer: 1, why: 'Potassium is vital to the heart’s electrical activity.' },
      { q: 'Urine output suddenly drops to zero. What do you check first?', options: ['The patient’s diet', 'The ECG', 'Whether the catheter is blocked', 'The temperature'], answer: 2, why: 'A blocked catheter is a quick, common, fixable cause.' },
    ],
  },
];

/* ======================= 3. Enhanced care ======================= */

const ENHANCED: EcSkill[] = [
  {
    title: 'Enhanced care and referral to SSCU',
    groups: [
      { heading: 'What enhanced care is', points: ['Define enhanced care in terms of enhanced observation and the level of organ support delivered.', 'Outline the SSCU referral process.'] },
    ],
    summary: ['Enhanced care sits between the ward and critical care.', 'More observation and some organ support, with clear limits.', 'Know who can refer to SSCU, and how.'],
    quiz: [
      { q: 'Where does enhanced care sit?', options: ['Between ward care and critical care', 'Below ward care', 'It is the same as ICU', 'Only in theatres'], answer: 0, why: 'More observation and support than a ward, less than critical care.' },
      { q: 'What mainly defines an enhanced care patient?', options: ['Their age', 'The level of observation and organ support they need', 'Their operation', 'Their length of stay'], answer: 1, why: 'It is defined by need, not by diagnosis.' },
      { q: 'Who should you know about for SSCU referrals?', options: ['Nobody; patients arrive by chance', 'Only the patient', 'The local referral process and who can refer', 'The hospital switchboard only'], answer: 2, why: 'Knowing the process avoids delay.' },
    ],
  },
  {
    title: 'Escalation and onward referral',
    groups: [
      { heading: 'Escalation', points: ['What escalation strategies do we have in SSCU? Outline your options if one fails.', 'How would you communicate and hand over in an emergency?'] },
      { heading: 'Onward referral', points: ['When would you refer to CCOT?', 'When would you refer to RIC or RAC?', 'When would you refer to palliative care services in SSCU?'] },
    ],
    summary: ['Always have a plan B if your first escalation doesn’t work.', 'Use a structured handover such as SBAR in an emergency.', 'Know your triggers for CCOT, RIC or RAC, and palliative care.'],
    quiz: [
      { q: 'What is SBAR?', options: ['Situation, Background, Assessment, Recommendation', 'A drug chart', 'A type of oxygen mask', 'An early warning score'], answer: 0, why: 'A structured way to hand over quickly and clearly.' },
      { q: 'You escalate a deteriorating patient and get no response. What next?', options: ['Wait an hour', 'Use your next escalation option', 'Document it and do nothing more', 'Ask the family'], answer: 1, why: 'Escalation should have fallback options.' },
      { q: 'Referral to palliative care in SSCU is right when…', options: ['Never in a surgical unit', 'Only after death', 'Goals of care are changing towards comfort, or symptoms are complex', 'Only for cancer patients'], answer: 2, why: 'Palliative care can support patients and families alongside active treatment, too.' },
    ],
  },
  {
    title: 'Arterial lines and CVADs: the risks',
    groups: [
      { heading: 'Risks', points: ['What are the risks of arterial lines and, especially, central venous access devices (CVADs)?'] },
    ],
    summary: ['Arterial lines: bleeding, disconnection, ischaemia, accidental drug injection.', 'CVADs: infection, air embolism, thrombosis, bleeding, misplacement.', 'Never inject drugs into an arterial line.', 'Clear labelling and ANTT reduce the risks.'],
    quiz: [
      { q: 'An arterial line disconnects. What is the main danger?', options: ['Rapid blood loss', 'Hypothermia', 'Infection only', 'No danger'], answer: 0, why: 'Arterial pressure can cause major blood loss quickly.' },
      { q: 'Which is a serious risk specific to central lines?', options: ['Hiccups', 'Air embolism', 'Hypocalcaemia', 'Ileus'], answer: 1, why: 'Air can be drawn into a central vein, especially when the patient sits up.' },
      { q: 'Should drugs be given through an arterial line?', options: ['Yes, any drug', 'Only antibiotics', 'Never', 'Only at night'], answer: 2, why: 'It can cause serious harm to the limb beyond.' },
    ],
  },
  {
    title: 'Reflecting on your practice',
    groups: [
      { heading: 'Reflection', points: ['Reflect on how you assess SSCU patients. Are there areas you want to develop? Put what you want to improve into practice.', 'Are there clinical skills relevant to SSCU that you want to develop or understand better? Put them into practice.'] },
    ],
    summary: ['Know what you know, and know what you don’t.', 'Reflect regularly, and turn reflection into action.', 'Agree a development plan with your assessor.'],
    quiz: [
      { q: 'What is the point of reflection?', options: ['To learn and change practice', 'To fill in paperwork', 'To criticise colleagues', 'It is optional'], answer: 0, why: 'Reflection only counts if it changes what you do.' },
      { q: 'The framework says not knowing a point is…', options: ['A failure', 'A good thing: something to look up', 'A reason to stop', 'Irrelevant'], answer: 1, why: '“Know what you don’t know” is part of the framework.' },
      { q: 'Which question does the framework ask you to keep asking?', options: ['When?', 'Who?', 'Why?', 'How much?'], answer: 2, why: 'Why do patients deteriorate? Why be cautious with fluids?' },
    ],
  },
];

/* ======================= 4. Post-operative assessment and early recognition of deterioration ======================= */

const ASSESS: EcSkill[] = [
  {
    title: 'The post-operative ABCDE assessment',
    groups: [
      { heading: 'Assessment', points: ['Carry out a full post-operative ABCDE assessment, including wounds, drains and stomas, taking the specific post-operative plan into account.'] },
    ],
    summary: ['Work through A, B, C, D, E every time, and treat as you go.', 'Include wounds, drains, stomas, lines and catheters.', 'Read the operation note and post-op plan.', 'Look at trends, not single readings.'],
    quiz: [
      { q: 'In ABCDE, what does E stand for?', options: ['Exposure', 'Electrolytes', 'Escalation', 'ECG'], answer: 0, why: 'Exposure: look at the whole patient, including wounds and drains.' },
      { q: 'Why read the operation note during your assessment?', options: ['It is not needed', 'It tells you what to expect and what to look for', 'Only for the doctors', 'To check spelling'], answer: 1, why: 'The procedure tells you the likely complications.' },
      { q: 'Which is more useful?', options: ['A single blood pressure', 'One temperature', 'Trends in observations over time', 'Yesterday’s weight only'], answer: 2, why: 'Trends show deterioration early.' },
    ],
  },
  {
    title: 'Sepsis and haemorrhage: the trends',
    groups: [
      { heading: 'Recognising deterioration', points: ['Which trends in observations suggest sepsis? Which suggest haemorrhage?'] },
    ],
    summary: ['Both cause a rising heart rate and, later, a falling blood pressure.', 'Sepsis: often fever (or low temperature), fast breathing, confusion, rising lactate.', 'Haemorrhage: pale, cool, narrowing pulse pressure, drain output, falling Hb.', 'Blood pressure often falls late: don’t wait for it.'],
    quiz: [
      { q: 'Which often comes first in both sepsis and bleeding?', options: ['Rising heart rate', 'Low blood pressure', 'Bradycardia', 'High urine output'], answer: 0, why: 'Tachycardia is an early compensating sign.' },
      { q: 'A falling blood pressure in a bleeding patient is…', options: ['An early sign', 'A late sign', 'Normal after surgery', 'Not important'], answer: 1, why: 'Compensation keeps the pressure up until a lot of blood is lost.' },
      { q: 'Which points more towards haemorrhage than sepsis?', options: ['Fever', 'Warm peripheries', 'Increasing blood in the drain', 'Rash'], answer: 2, why: 'Visible blood loss points to bleeding.' },
    ],
  },
  {
    title: 'Complications by specialty',
    groups: [
      { heading: 'General', points: ['Show understanding of, and be able to recognise, general complications after surgery, such as sepsis and haemorrhage.'] },
      { heading: 'By specialty', points: ['HPB: bile or pancreatic leaks, high or low blood glucose.', 'Upper and lower GI: ileus, leak, peritonitis, stoma problems.', 'Vascular: graft occlusion, ischaemia, bleeding, compartment syndrome.', 'Head and neck: airway swelling, haematoma, flap necrosis, low calcium.'] },
    ],
    summary: ['Each specialty has its own complications to look for.', 'A leak often shows as tachycardia, fever and pain before anything else.', 'Check the drain fluid: colour, volume and amount.', 'Escalate early if something doesn’t fit the expected recovery.'],
    quiz: [
      { q: 'After a Whipple’s, what might cloudy or milky drain fluid suggest?', options: ['A pancreatic leak or chyle', 'Normal healing', 'Dehydration', 'Hypocalcaemia'], answer: 0, why: 'Changes in drain fluid can be the first sign of a leak.' },
      { q: 'Which is a head and neck complication from the framework?', options: ['Graft occlusion', 'Flap necrosis', 'Ileus', 'Pancreatic fistula'], answer: 1, why: 'Reconstructive flaps need regular checks of colour and blood supply.' },
      { q: 'Which might suggest an anastomotic leak?', options: ['Improving pain', 'Passing flatus', 'New tachycardia, fever and worsening abdominal pain', 'Falling white cell count'], answer: 2, why: 'These are classic early signs.' },
    ],
  },
];

/* ======================= 5. Airway and respiratory support ======================= */

const AIRWAY: EcSkill[] = [
  {
    title: 'Airway assessment',
    groups: [
      { heading: 'Assessment', points: ['Outline a full airway assessment of a patient with a normal airway, and when basic airway manoeuvres or adjuncts may be needed.', 'Show an effective airway assessment on a tracheostomy or laryngectomy patient.'] },
    ],
    summary: ['Look, listen and feel: is the patient talking? Any noisy breathing?', 'Basic manoeuvres: head tilt, chin lift, jaw thrust.', 'Adjuncts: oropharyngeal and nasopharyngeal airways.', 'Neck breathers: know whether the upper airway still connects.'],
    quiz: [
      { q: 'A patient is talking normally. What does that tell you about the airway?', options: ['It is patent for now', 'It is obstructed', 'Nothing', 'They need intubating'], answer: 0, why: 'Speech means air is moving through the airway.' },
      { q: 'Which manoeuvre is preferred if a cervical spine injury is suspected?', options: ['Head tilt', 'Jaw thrust', 'Neck flexion', 'Back blows'], answer: 1, why: 'Jaw thrust moves the neck least.' },
      { q: 'Snoring breathing in a drowsy patient suggests what?', options: ['Bronchospasm', 'Normal sleep only', 'Partial obstruction by the tongue or soft tissues', 'Pulmonary oedema'], answer: 2, why: 'Open the airway and find out why they are drowsy.' },
    ],
  },
  {
    title: 'Breathing assessment',
    groups: [
      { heading: 'Assessment', points: ['Carry out a full breathing assessment: SpO₂, respiratory rate, depth and work of breathing, chest symmetry. Assess, recognise and manage breathing problems, and auscultate.'] },
    ],
    summary: ['Respiratory rate is the most sensitive early sign of deterioration.', 'Look at work of breathing: accessory muscles, posture, speech.', 'Check symmetry, percuss and auscultate.', 'Know each patient’s target saturations.'],
    quiz: [
      { q: 'Which observation is often the earliest sign of deterioration?', options: ['Respiratory rate', 'Temperature', 'Weight', 'Blood glucose'], answer: 0, why: 'It rises early and is often missed.' },
      { q: 'Unequal chest movement after oesophagectomy might suggest what?', options: ['Normal recovery', 'Pneumothorax or effusion', 'Hypoglycaemia', 'Ileus'], answer: 1, why: 'Air or fluid on one side stops it expanding.' },
      { q: 'Target saturations for a patient at risk of hypercapnic respiratory failure are usually…', options: ['100%', '94–98%', '88–92%', 'Below 85%'], answer: 2, why: 'Too much oxygen can worsen CO₂ retention in these patients.' },
    ],
  },
  {
    title: 'Arterial blood gases',
    groups: [
      { heading: 'Interpretation', points: ['Interpret an ABG, telling apart the types of acidosis and alkalosis, and know the normal ranges for pO₂, pCO₂, pH and so on.'] },
    ],
    summary: ['pH 7.35–7.45; pCO₂ 4.7–6.0 kPa; HCO₃ 22–26 mmol/L (check local ranges).', 'Low pH: acidosis. High CO₂ means respiratory; low HCO₃ means metabolic.', 'Then look for compensation.', 'Lactate and base excess help with metabolic acidosis.'],
    quiz: [
      { q: 'pH 7.25, pCO₂ 8.5 kPa, HCO₃ 25. What is it?', options: ['Respiratory acidosis', 'Metabolic acidosis', 'Respiratory alkalosis', 'Normal'], answer: 0, why: 'Low pH with high CO₂ and normal bicarbonate.' },
      { q: 'pH 7.28, pCO₂ 4.0 kPa, HCO₃ 15. What is it?', options: ['Respiratory acidosis', 'Metabolic acidosis with respiratory compensation', 'Metabolic alkalosis', 'Normal'], answer: 1, why: 'Low bicarbonate is the cause; the low CO₂ is breathing compensating.' },
      { q: 'What is the normal range for pH?', options: ['7.0–7.2', '7.5–7.6', '7.35–7.45', '6.8–7.0'], answer: 2, why: 'Outside this range is acidosis or alkalosis.' },
    ],
  },
  {
    title: 'ARDS',
    groups: [
      { heading: 'Understanding', points: ['Understand what ARDS is and which patients are at risk of developing it.'] },
    ],
    summary: ['ARDS: acute, widespread inflammation of the lungs causing severe hypoxia.', 'Not caused by heart failure.', 'At risk: sepsis, pancreatitis, aspiration, massive transfusion, major surgery.', 'Recognise worsening oxygen needs early and escalate.'],
    quiz: [
      { q: 'Which SSCU patient is at risk of ARDS?', options: ['Severe pancreatitis', 'A simple hernia repair', 'A healthy day-case', 'A patient with a sprained ankle'], answer: 0, why: 'The inflammatory response in pancreatitis can damage the lungs.' },
      { q: 'What is the main problem in ARDS?', options: ['High blood glucose', 'Severe hypoxia from leaky, inflamed lungs', 'Low calcium', 'Bowel obstruction'], answer: 1, why: 'Fluid leaks into the alveoli and gas exchange fails.' },
      { q: 'ARDS is caused by…', options: ['Heart failure', 'Asthma only', 'A widespread inflammatory injury to the lungs', 'Dehydration'], answer: 2, why: 'By definition it is not explained by heart failure.' },
    ],
  },
  {
    title: 'Tracheostomy and laryngectomy care',
    groups: [
      { heading: 'Routine care', points: ['Show safe, evidence-based tracheostomy or laryngectomy care: suctioning, humidification and cuff pressure checks.', 'What equipment must be at the bedspace?', 'How do you help tracheostomy and laryngectomy patients communicate?'] },
    ],
    summary: ['Humidify: the nose and mouth no longer warm and moisten the air.', 'Suction only when needed, with the right size catheter.', 'Bedside: spare tubes (same size and one smaller), suction, oxygen, emergency algorithm and sign above the bed.', 'Plan communication: pen and paper, boards, speaking valves where appropriate.'],
    quiz: [
      { q: 'Why is humidification important?', options: ['The upper airway no longer warms and moistens the air', 'It lowers blood pressure', 'It prevents ileus', 'It is not important'], answer: 0, why: 'Without it, secretions become thick and can block the tube.' },
      { q: 'Which must be at the bedspace?', options: ['A spare tube one size larger only', 'Spare tubes (same size and one smaller), suction and oxygen', 'An ECG machine only', 'Nothing extra'], answer: 1, why: 'Emergency equipment must be immediately available.' },
      { q: 'Why check cuff pressure?', options: ['To measure blood pressure', 'For comfort only', 'Too high damages the trachea; too low allows aspiration', 'To check oxygen levels'], answer: 2, why: 'There is a safe range to keep to.' },
    ],
  },
  {
    title: 'Airway emergencies',
    groups: [
      { heading: 'Emergencies', points: ['Who do you escalate to, and how, in an airway emergency?', 'Show understanding of the NTSP emergency tracheostomy and laryngectomy algorithms.'] },
    ],
    summary: ['Call for airway help early: know your local emergency number.', 'The NTSP algorithms: call for help, apply oxygen to face and neck, check patency, remove the inner tube, try a suction catheter, then deflate the cuff.', 'Laryngectomy patients cannot be oxygenated through the mouth.', 'Bed-head signs tell you which type of airway the patient has.'],
    quiz: [
      { q: 'What does NTSP stand for?', options: ['National Tracheostomy Safety Project', 'National Trauma Surgery Programme', 'Nurse Training Support Plan', 'Neck Tube Safety Protocol'], answer: 0, why: 'They produced the UK emergency airway algorithms.' },
      { q: 'In a blocked tracheostomy, after calling for help and giving oxygen, what is an early step?', options: ['Wait for the doctor', 'Remove the inner tube', 'Give sedation', 'Lie the patient flat'], answer: 1, why: 'A blocked inner tube is a common, quickly fixed cause.' },
      { q: 'Where do you look to see what airway a patient has?', options: ['The drug chart', 'The patient’s shoes', 'The bed-head sign', 'The fluid chart'], answer: 2, why: 'It tells you if the upper airway is patent or not.' },
    ],
  },
];

/* ======================= 6. Cardiovascular assessment and haemodynamic support ======================= */

const CARDIO: EcSkill[] = [
  {
    title: 'Circulation assessment',
    groups: [
      { heading: 'Assessment', points: ['Carry out a full circulation assessment: heart rate and rhythm, pulse, blood pressure, access, capillary refill, urine output, ECG and so on. Assess for, recognise and manage circulation problems.'] },
    ],
    summary: ['Look at the patient: colour, warmth, sweating.', 'Heart rate, rhythm, blood pressure, capillary refill (normally under 2 s).', 'Urine output is a window on perfusion.', 'Make sure you have working IV access.'],
    quiz: [
      { q: 'What is a normal central capillary refill time?', options: ['Under 2 seconds', '5 seconds', '10 seconds', 'Over 15 seconds'], answer: 0, why: 'Longer suggests poor perfusion.' },
      { q: 'Which is a sign of poor perfusion?', options: ['Warm, pink hands', 'Cool, mottled peripheries', 'Good urine output', 'Normal mental state'], answer: 1, why: 'The body shunts blood away from the skin.' },
      { q: 'Why is urine output useful?', options: ['It measures pain', 'It shows blood glucose', 'It reflects kidney perfusion', 'It is not useful'], answer: 2, why: 'Low urine output can be an early sign of poor perfusion.' },
    ],
  },
  {
    title: 'Third spacing, SIRS, shock and sepsis',
    groups: [
      { heading: 'Concepts', points: ['Show an understanding of: third spacing; the inflammatory response and SIRS; shock (hypovolaemic, distributive, obstructive, cardiogenic); sepsis; vasodilation and vascular permeability.'] },
    ],
    summary: ['After surgery, inflammation makes vessels leaky and fluid moves into the tissues: third spacing.', 'SIRS is the body-wide inflammatory response; sepsis is organ dysfunction from infection.', 'Four types of shock: hypovolaemic, distributive, obstructive, cardiogenic.', 'Sepsis is a distributive shock: vessels dilate and leak.'],
    quiz: [
      { q: 'Septic shock is which type of shock?', options: ['Distributive', 'Hypovolaemic', 'Obstructive', 'Cardiogenic'], answer: 0, why: 'Widespread vasodilation lowers blood pressure.' },
      { q: 'A tension pneumothorax causes which type of shock?', options: ['Hypovolaemic', 'Obstructive', 'Distributive', 'Cardiogenic'], answer: 1, why: 'It obstructs blood returning to the heart.' },
      { q: 'What is "third spacing"?', options: ['A third IV line', 'A type of ECG', 'Fluid moving out of the vessels into the tissues', 'Fluid in the bladder'], answer: 2, why: 'Leaky vessels after surgery let fluid out of the circulation.' },
    ],
  },
  {
    title: 'Vascular access devices and ANTT',
    groups: [
      { heading: 'Devices', points: ['Show understanding and safe use of the access devices seen in surgical HDU: PICC, midline, and CVCs (internal jugular, subclavian, femoral).', 'Show excellent ANTT with CVADs, and how to minimise the risk of air embolism.'] },
    ],
    summary: ['A midline ends in a peripheral vein; a PICC and CVC end centrally.', 'ANTT protects key parts and key sites from contamination.', 'Air embolism: clamp lines, use Luer locks, and lie the patient flat or head-down to remove a CVC.', 'Check line sites every shift.'],
    quiz: [
      { q: 'How should a patient be positioned when a CVC is removed from the neck?', options: ['Flat or slightly head-down', 'Sitting bolt upright', 'Standing', 'Any position'], answer: 0, why: 'This raises venous pressure and reduces the risk of air entry.' },
      { q: 'What does ANTT stand for?', options: ['Advanced Nursing Training Tool', 'Aseptic Non Touch Technique', 'Arterial Needle Test', 'Anti-Thrombosis Treatment'], answer: 1, why: 'It protects key parts and key sites from contamination.' },
      { q: 'Where does a midline catheter tip sit?', options: ['In the right atrium', 'In the superior vena cava', 'In a peripheral vein in the upper arm', 'In an artery'], answer: 2, why: 'It is not a central line.' },
    ],
  },
  {
    title: 'Lactate, perfusion and fluid balance',
    groups: [
      { heading: 'Perfusion', points: ['Show a good understanding of lactate and its significance.', 'How would you decide whether a patient is well perfused?'] },
      { heading: 'Fluids', points: ['Interpret trends in urine output and fluid balance. Understand why lower urine output may be accepted after surgery, and why patients may be kept relatively "dry", especially in the first 48 hours after oesophagectomy and Whipple’s.', 'What are the risks of giving too much fluid?', 'How would you assess whether a patient is fluid overloaded?'] },
    ],
    summary: ['A raised lactate often means tissues aren’t getting enough oxygen: find out why.', 'The stress response after surgery holds on to salt and water, so urine output falls.', 'Too much fluid causes oedema, poor healing, lung problems and anastomotic leak.', 'Overload: crackles, raised JVP, oedema, rising oxygen needs, positive balance.'],
    quiz: [
      { q: 'Why might patients be kept relatively "dry" after oesophagectomy?', options: ['Extra fluid can cause lung problems and swelling of the anastomosis', 'To save money', 'To avoid catheters', 'It has no benefit'], answer: 0, why: 'Fluid overload increases respiratory complications and leak risk.' },
      { q: 'A rising lactate usually suggests what?', options: ['Good recovery', 'Tissues not getting enough oxygen', 'Overhydration only', 'Low calcium'], answer: 1, why: 'It needs a cause found: bleeding, sepsis, ischaemia.' },
      { q: 'Which suggests fluid overload?', options: ['Dry mouth and thirst', 'Low JVP', 'Crackles, peripheral oedema and rising oxygen needs', 'High urine output with negative balance'], answer: 2, why: 'Excess fluid collects in the lungs and tissues.' },
    ],
  },
  {
    title: 'Arrhythmias',
    groups: [
      { heading: 'Recognition and management', points: ['Show understanding of recognising and managing arrhythmias: bradyarrhythmias (including types of heart block) and tachyarrhythmias (including fast AF and SVT).'] },
    ],
    summary: ['Use the Resuscitation Council (UK) brady- and tachyarrhythmia algorithms.', 'Look for adverse features: shock, syncope, myocardial ischaemia, heart failure.', 'After surgery, check potassium and magnesium and look for causes such as sepsis or a leak.', 'Know the types of heart block.'],
    quiz: [
      { q: 'Which is an adverse feature in an arrhythmia?', options: ['Shock', 'Mild anxiety', 'A normal blood pressure', 'Hunger'], answer: 0, why: 'Adverse features change how urgently and how it is treated.' },
      { q: 'In complete (third-degree) heart block…', options: ['Every P wave is followed by a QRS', 'P waves and QRS complexes are unrelated', 'The PR interval gets steadily longer', 'There are no P waves'], answer: 1, why: 'The atria and ventricles beat independently.' },
      { q: 'New fast AF after surgery. Which electrolytes should you check?', options: ['Sodium only', 'Calcium only', 'Potassium and magnesium', 'None'], answer: 2, why: 'Low potassium and magnesium make arrhythmias more likely.' },
    ],
  },
  {
    title: 'Vasopressors and inotropes',
    groups: [
      { heading: 'Drugs', points: ['Show understanding of vasopressors, inotropes, chronotropes and dromotropes.'] },
    ],
    summary: ['Vasopressors tighten blood vessels (e.g. noradrenaline).', 'Inotropes strengthen the heart’s contraction (e.g. dobutamine).', 'Chronotropes change heart rate; dromotropes change conduction speed.', 'Know what level of support your unit can give.'],
    quiz: [
      { q: 'A drug that mainly raises blood pressure by narrowing blood vessels is a…', options: ['Vasopressor', 'Diuretic', 'Dromotrope', 'Anticoagulant'], answer: 0, why: 'For example, noradrenaline.' },
      { q: 'An inotrope affects…', options: ['Heart rate only', 'The force of the heart’s contraction', 'Kidney function only', 'Blood glucose'], answer: 1, why: 'Positive inotropes make the heart pump harder.' },
      { q: 'A chronotrope affects…', options: ['Conduction speed', 'Contraction force', 'Heart rate', 'Vessel tone'], answer: 2, why: 'Dromotropes affect conduction speed.' },
    ],
  },
  {
    title: 'Disability and exposure',
    groups: [
      { heading: 'Assessment', points: ['Carry out a full D and E assessment, explaining why a thorough disability and exposure assessment matters.', 'Assess consciousness accurately with both ACVPU and GCS. Describe the conditions and other factors (drugs, toxins, surgery) that can affect consciousness.'] },
      { heading: 'Treatment', points: ['Know the reversal agents for opioids, benzodiazepines and others, with their dose and route.', 'How would you assess and manage a patient having a seizure?'] },
    ],
    summary: ['D: ACVPU or GCS, pupils, blood glucose, drugs. E: look at the whole patient.', 'New confusion counts: it is the C in ACVPU.', 'Naloxone reverses opioids; flumazenil reverses benzodiazepines (with caution).', 'Seizure: protect, time it, give oxygen, check glucose, follow the local algorithm.'],
    quiz: [
      { q: 'What does the C in ACVPU stand for?', options: ['New confusion', 'Cardiac arrest', 'Capillary refill', 'Coma'], answer: 0, why: 'New confusion is a sign of deterioration.' },
      { q: 'Which drug reverses opioids?', options: ['Flumazenil', 'Naloxone', 'Atropine', 'Adrenaline'], answer: 1, why: 'Flumazenil is for benzodiazepines.' },
      { q: 'Which simple check is essential in any patient with reduced consciousness?', options: ['Weight', 'Peak flow', 'Blood glucose', 'Urine dip'], answer: 2, why: 'Hypoglycaemia is common and quickly treated.' },
    ],
  },
];

/* ======================= The spokes ======================= */

export const EC_SPOKES: EcSpoke[] = [
  { name: 'ERAS', title: 'Enhanced Recovery After Surgery', mark: 'arrow', color: '#5FD08A', deep: '#143D26', border: '#2C6644', line: '#357A52', light: '#C2F2D4', skills: ERAS },
  { name: 'Anatomy and physiology', title: 'Anatomy, Physiology and Surgical Implications', mark: 'bowel', color: '#FF9F7A', deep: '#3D2016', border: '#66392A', line: '#80493A', light: '#FFD3C2', skills: ANATOMY },
  { name: 'Enhanced care', title: 'Enhanced Care', mark: 'monitor', color: '#4AA8FF', deep: '#0F2A45', border: '#244B70', line: '#2E5A85', light: '#BFE0FF', skills: ENHANCED },
  { name: 'Post-op assessment', title: 'Post-operative Assessment and Early Recognition of Deterioration', mark: 'clipboard', color: '#3DD6C6', deep: '#0E3B33', border: '#1F6157', line: '#287367', light: '#A9F1E8', skills: ASSESS },
  { name: 'Airway and breathing', title: 'Airway and Respiratory Support', mark: 'lungs', color: '#A98BFF', deep: '#231A45', border: '#3A2F66', line: '#4A3D80', light: '#D9CCFF', skills: AIRWAY },
  { name: 'Circulation', title: 'Cardiovascular Assessment and Haemodynamic Support', mark: 'heart', color: '#FF7A7A', deep: '#3D1616', border: '#663030', line: '#803A3A', light: '#FFCACA', skills: CARDIO },
];

// Skills are numbered 1101, 1102 … for spoke 1, 1201 … for spoke 2, and so on; shown as 1, 2 …
export const EC_BASE = 1000;
export const ecFirst = (spoke: number) => EC_BASE + (spoke + 1) * 100 + 1;
export const ecSpokeOf = (n: number) => Math.floor((n - EC_BASE) / 100) - 1;

const build = (sk: EcSkill, number: number): Skill => {
  const sections: Section[] = sk.groups.map((g, i) => ({
    heading: g.heading,
    blocks: [...(i === 0 ? [{ type: 'note' as const, text: NOTE }] : []), { type: 'bullets' as const, items: g.points }],
  }));
  return {
    number,
    branch: 'ec',
    title: sk.title,
    lesson: [
      { type: 'about', title: 'The competency', sections },
      { type: 'summary', points: sk.summary },
    ],
    quiz: sk.quiz,
  };
};

export const EC_SKILLS: Skill[] = EC_SPOKES.flatMap((sp, s) => sp.skills.map((sk, k) => build(sk, ecFirst(s) + k)));
