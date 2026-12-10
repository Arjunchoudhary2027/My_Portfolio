import { useState } from 'react';
import { Award, ExternalLink, Eye, GraduationCap } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatMonthYear } from '../../utils/format';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import Modal from '../ui/Modal';

export default function Education() {
  const { data } = usePortfolio();
  const { education, certifications, profile: p } = data;
  const [preview, setPreview] = useState(null);

  // Falls back to the profile's education fields when no education records exist yet
  const records = education.length ? education : p.college || p.school || p.degree ? [{ _id: 'profile', institution: p.college, school: p.school, degree: p.degree, schoolYear: p.schoolYear, graduationYear: p.graduationYear, coursework: [] }] : [];
  if (!records.length && !certifications.length) return null;

  return (
    <section id="education" className="section" aria-labelledby="edu-title">
      <div className="container-x">
        <SectionHeading id="edu-title" title="Education and certifications" />
        <div className="grid gap-10 lg:grid-cols-2">
          {records.length > 0 && (
            <div>
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold"><GraduationCap className="h-5 w-5 text-violet" aria-hidden="true" /> Education</h3>
              <div className="space-y-4">
                {records.map((e) => (
                  <Reveal key={e._id} className="card p-5">
                    <p className="font-display text-lg font-bold">{e.degree}</p>
                    <p className="text-muted">{e.institution}{e.department ? `, ${e.department}` : ''}</p>
                    {e.school && <p className="text-muted">School: {e.school}</p>}
                    <p className="mt-1 text-sm text-muted">{[e.academicYear, e.schoolYear && ` Passing year ${e.schoolYear}`, e.graduationYear && `Graduating ${e.graduationYear}`].filter(Boolean).join(' · ')}</p>
                    {e.description && <p className="mt-3 text-sm text-muted">{e.description}</p>}
                    {e.coursework?.length > 0 && (<><p className="mt-3 text-sm font-medium">Relevant coursework</p><ul className="mt-1.5 flex flex-wrap gap-1.5">{e.coursework.map((c) => <li key={c} className="chip">{c}</li>)}</ul></>)}
                  </Reveal>
                ))}
              </div>
            </div>
          )}
          {certifications.length > 0 && (
            <div>
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold"><Award className="h-5 w-5 text-cyan" aria-hidden="true" /> Certifications and courses</h3>
              <div className="space-y-4">
                {certifications.map((c) => (
                  <Reveal key={c._id} className="card flex items-start justify-between gap-3 p-5">
                    <div className="min-w-0">
                      <p className="font-display font-bold">{c.title}</p>
                      <p className="text-sm text-muted">{c.issuer}{c.issueDate ? ` · ${formatMonthYear(c.issueDate)}` : ''}</p>
                      <span className="chip mt-2">{c.type}</span>
                      {c.credentialId && <p className="mt-2 font-mono text-xs text-muted">ID: {c.credentialId}</p>}
                    </div>
                    <div className="flex shrink-0 flex-col gap-2">
                      {c.image?.url && <button className="btn-outline btn-sm" onClick={() => setPreview(c)}><Eye className="h-4 w-4" /> Preview</button>}
                      {c.credentialUrl && <a className="btn-outline btn-sm" href={c.credentialUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /> Verify</a>}
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <Modal open={Boolean(preview)} onClose={() => setPreview(null)} title={preview?.title || 'Certificate'} wide>
        {preview?.image?.url && <img src={preview.image.url} alt={`${preview.title} certificate`} className="max-h-[70vh] w-full rounded-xl object-contain" />}
      </Modal>
    </section>
  );
}
