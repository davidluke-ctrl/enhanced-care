// Builds the PDF completion certificate with a clear file name,
// then opens the share menu so trainees can save it or upload it to their portfolio (e.g. ISCP).
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { CERTIFICATE_LOGO } from './certificateLogo';
import { mediaOf, trackName } from './content';
import type { Skill } from './content';

export type CertificateDetails = {
  name: string;
  skill: Skill;
  score: number;
  total: number;
  date: Date;
};

// "Skill 3: Basic instruments and handling", or "Suturing and tying skills: Simple suture"
function skillLine(sk: Skill) {
  return sk.branch ? `${trackName(sk)}: ${sk.title}` : `Skill ${sk.number}: ${sk.title}`;
}

// "including the training video and assessment", "…the animated guide, training video and assessment"
function coveredLine(sk: Skill) {
  const { videos, animations } = mediaOf(sk);
  const parts: string[] = [];
  if (animations) parts.push('the animated guide');
  if (videos) parts.push(`${animations ? '' : 'the '}training video${videos > 1 ? 's' : ''}`);
  return parts.length ? `including ${parts.join(', ')} and assessment` : 'including the assessment';
}

// Keep names and titles safe inside the HTML
function esc(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatDate(d: Date) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// A4 landscape at 72 points per inch
const PAGE_W = 842;
const PAGE_H = 595;

export function certificateHtml(c: CertificateDetails) {
  const percent = Math.round((c.score / c.total) * 100);
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @page { size: ${PAGE_W}px ${PAGE_H}px; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; width: ${PAGE_W}px; height: ${PAGE_H}px; background: #ffffff; }
  body { font-family: -apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #111821; }
  .frame { position: absolute; inset: 22px; border: 3px solid #0B1622; }
  .inner { position: absolute; inset: 30px; border: 1px solid #9E1020; }
  .content { position: absolute; inset: 30px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 60px; }
  .logo { height: 118px; margin-bottom: 14px; }
  .eyebrow { font-size: 11px; letter-spacing: 4px; color: #2B2F7E; font-weight: 700; }
  h1 { margin: 8px 0 18px; font-family: Georgia, 'Times New Roman', serif; font-size: 34px; font-weight: 400; color: #0B1622; }
  .small { font-size: 13px; color: #556576; }
  .name { margin: 8px 0 10px; font-family: Georgia, 'Times New Roman', serif; font-size: 30px; font-style: italic; color: #111821; border-bottom: 1px solid #C9D3DD; padding: 0 40px 6px; }
  .skill { margin: 8px 0 4px; font-size: 19px; font-weight: 700; color: #0B1622; }
  .programme { font-size: 13px; color: #556576; }
  .meta { margin-top: 22px; display: flex; gap: 48px; font-size: 12px; color: #3A4450; }
  .meta b { display: block; font-size: 15px; color: #111821; margin-top: 3px; }
  .foot { position: absolute; bottom: 44px; left: 0; right: 0; text-align: center; font-size: 10px; letter-spacing: 1.5px; color: #8A99A8; }
</style>
</head>
<body>
  <div class="frame"></div>
  <div class="inner"></div>
  <div class="content">
    <img class="logo" src="${CERTIFICATE_LOGO}" />
    <div class="eyebrow">BASIC SURGICAL SKILLS PROGRAMME</div>
    <h1>Certificate of Completion</h1>
    <div class="small">This is to certify that</div>
    <div class="name">${esc(c.name)}</div>
    <div class="small">has successfully completed</div>
    <div class="skill">${esc(skillLine(c.skill))}</div>
    <div class="programme">${esc(coveredLine(c.skill))}</div>
    <div class="meta">
      <div>Assessment score<b>${c.score} / ${c.total} (${percent}%)</b></div>
      <div>Date completed<b>${formatDate(c.date)}</b></div>
    </div>
  </div>
  <div class="foot">CHASE SURGICAL · WWW.CHASESURGICAL.CO.UK</div>
</body>
</html>`;
}

// Make the PDF with a clear file name, e.g. Chase-Surgical-Skill-2-Scrubbing-and-gowning.pdf,
// or Chase-Surgical-Simple-suture.pdf for the branch skills. Returns its uri.
export async function createCertificate(c: CertificateDetails) {
  const { uri } = await Print.printToFileAsync({ html: certificateHtml(c), width: PAGE_W, height: PAGE_H });
  const title = c.skill.title.replace(/[^A-Za-z0-9 ]/g, '').trim().replace(/\s+/g, '-');
  const stem = c.skill.branch ? title : `Skill-${c.skill.number}-${title}`;
  try {
    const named = new File(Paths.cache, `Chase-Surgical-${stem}.pdf`);
    await new File(uri).move(named, { overwrite: true });
    return named.uri;
  } catch {
    return uri; // keep the original if renaming isn't possible
  }
}

// Open the phone's share menu for the PDF (Save to Files, Mail, AirDrop…)
export async function shareCertificateFile(uri: string, skillTitle: string) {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device');
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: `Certificate – ${skillTitle}`,
  });
}
