import { PageIntro } from '../components/layout/PageShell';
import { Alert } from '../components/ui/alert';
import { Link } from 'react-router-dom';

export default function PrivacyPage() {
  return (
    <div>
      <PageIntro
        eyebrow="Privacy and data"
        title="Exactly what StudEase stores, and why"
        description="StudEase is designed to collect as little as possible. This page describes the behaviour of this build, so you can decide what to share."
      />

      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div className="space-y-8">
            <section className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-lg">Your check-in</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                Your free text and intensity rating are sent to the StudEase server to choose one of eight
                support categories. The text is processed in memory. It is not written to the database, not
                written to application logs, and not stored in your browser. The intensity rating is used only
                to shape the recommendation and is not saved.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                When Gemini is configured, the text is sent to Google&apos;s Gemini API from the server for
                classification. When it is not configured, or the call fails, local keyword rules classify the
                text instead. The AI only receives text and returns a category, a secondary category, a
                confidence score and up to five tags. It never returns or chooses a department.
              </p>
            </section>

            <section className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-lg">If you create a request</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-xs uppercase tracking-[0.06em] text-ink-400">
                      <th className="py-2 pr-4 font-medium">Data</th>
                      <th className="py-2 pr-4 font-medium">Where</th>
                      <th className="py-2 font-medium">Why</th>
                    </tr>
                  </thead>
                  <tbody className="text-ink-600">
                    <tr className="border-b border-line">
                      <td className="py-2.5 pr-4">Department and support category</td>
                      <td className="py-2.5 pr-4">PostgreSQL</td>
                      <td className="py-2.5">So staff can see which team holds the request</td>
                    </tr>
                    <tr className="border-b border-line">
                      <td className="py-2.5 pr-4">Request ID (for example CC-4821)</td>
                      <td className="py-2.5 pr-4">PostgreSQL</td>
                      <td className="py-2.5">A human-readable reference for you and the department</td>
                    </tr>
                    <tr className="border-b border-line">
                      <td className="py-2.5 pr-4">BCrypt hash of the tracking code</td>
                      <td className="py-2.5 pr-4">PostgreSQL</td>
                      <td className="py-2.5">Lets you open the request without storing the code itself</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4">Status and timestamps</td>
                      <td className="py-2.5 pr-4">PostgreSQL</td>
                      <td className="py-2.5">Shows progress through the five stages</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-600">
                Each request is kept for 180 days by default, then deleted by a scheduled job. The retention
                window is a configuration value for the university.
              </p>
            </section>

            <section className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-lg">Browser storage</h2>
              <ul className="mt-2 space-y-2 text-sm leading-relaxed text-ink-600">
                <li>
                  <strong className="font-medium text-ink">Calm view:</strong> one localStorage flag for your
                  visual preference.
                </li>
                <li>
                  <strong className="font-medium text-ink">My plan:</strong> the teams and next steps you saved.
                  It never contains concern text or a tracking code.
                </li>
                <li>
                  <strong className="font-medium text-ink">Presenter key:</strong> an optional sessionStorage
                  value for the live demonstration only.
                </li>
                <li>No advertising, analytics or tracking cookies are used.</li>
              </ul>
            </section>

            <section className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-lg">Security controls in this build</h2>
              <ul className="mt-2 grid gap-2 text-sm leading-relaxed text-ink-600 sm:grid-cols-2">
                <li>Server-side validation on every endpoint</li>
                <li>Parameterised database access through JPA</li>
                <li>Secure random tracking codes, BCrypt storage</li>
                <li>Rate limits on public and tracking endpoints</li>
                <li>Content Security Policy and security headers</li>
                <li>Restricted CORS origins</li>
                <li>Secrets only in backend environment variables</li>
                <li>No sensitive text in logs</li>
                <li>Demonstration endpoint behind an operator key</li>
                <li>Request size limits</li>
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-ink-400">
                No system is perfectly secure. This build has not had an independent penetration test, and
                &ldquo;anonymous&rdquo; here means no account or name is required, not that a request can never
                be linked to you by other means.
              </p>
            </section>

            <section className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-lg">Your choices</h2>
              <ul className="mt-2 space-y-2 text-sm leading-relaxed text-ink-600">
                <li>You can use the whole portal, including the message composer, without creating a request.</li>
                <li>You can clear My plan at any time from the My plan page.</li>
                <li>
                  To have a request removed, contact your university&apos;s data protection officer with the
                  Request ID. StudEase cannot verify identity on its own, so it does not offer self-service
                  deletion of a request.
                </li>
                <li>Free-text concerns are not stored, so there is no concern history to delete.</li>
              </ul>
            </section>
          </div>

          <aside className="space-y-4 self-start lg:sticky lg:top-6">
            <Alert tone="caution" title="Demonstration catalogue">
              Every department in this build is illustrative. Waiting times, fees, hours and contact details are
              placeholders and must be verified by the university.
            </Alert>
            <div className="rounded-lg border border-line bg-white p-5 text-sm text-ink-600">
              <p className="font-medium text-ink">Urgent help</p>
              <p className="mt-1.5 leading-relaxed">
                StudEase is not an emergency service and does not monitor requests in real time.
              </p>
              <Link to="/urgent" className="mt-3 inline-flex font-medium text-accent hover:underline">
                Open urgent help
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
