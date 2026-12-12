# SSCU Enhanced Care app: where it's up to (12 Dec 2026)

Forked from the Damage Control Surgery app, so it has the same design and engine as Chase Surgical. The other spokes are still in the code but switched off (`DCS_ONLY` in App.tsx).

The content comes from the UHNM SSCU Enhanced Care Competency Framework v2 (reviewed by Joseph Molyneaux, Sept 2026).

## Done (outline)
- Six spokes on the cog, one for each section of the framework (`enhancedCare.ts`):
  1. ERAS (rising arrow): 5 skills
  2. Anatomy and physiology (bowel): 6 skills: UGI, LGI, HPB, vascular, head and neck, urology/renal/electrolytes
  3. Enhanced care (monitor): 4 skills
  4. Post-op assessment (clipboard): 3 skills
  5. Airway and breathing (lungs): 6 skills
  6. Circulation (heart): 7 skills
- 31 skills in all, opening one after another within each spoke. Each skill:
  - **Read: The competency.** Every point from the framework, word for word or very close, grouped under the framework's own subheadings. One page for each subheading, ticked off as it is read.
  - **Summary.** 3–4 key points: Claude's DRAFT.
  - **Quiz.** 3 questions: Claude's DRAFT. 80% pass mark, as in Chase Surgical.
- App name "SSCU Enhanced Care", bundle id `uk.co.chasesurgical.enhancedcare`, and its own progress file, so it installs alongside the other apps
- Placeholder logo and icon (monitor trace roundel)

## To do
1. **Clinical check.** An SSCU nurse educator must check every summary and quiz question.
2. **Assessor sign-off.** The framework needs two signatures for each point: self-assessment (the nurse) and competency achieved (an assessor: surgeon, ANP/ACCP, PDN, or experienced Band 6). The app currently signs a skill off when the quiz is passed. To decide how the assessor signs:
   - on the nurse's phone (assessor types name, role and date), or
   - an assessor code or PIN, or
   - export a PDF logbook for the paper portfolio.
3. **Self-assessment.** Could add "confident / need to develop" for each point ("know what you know, know what you don't").
4. **Teaching notes** for each competency, to replace the "draft outline" note.
5. **Videos**: none yet; a video stop can be added to any skill.
6. Logbook and certificate for the full course.
7. Name, logo and Trust branding (UHNM approval).
8. New EAS project (`npx eas-cli@latest init`) and an App Store Connect record, for private distribution.
