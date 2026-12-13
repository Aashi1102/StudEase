import { Mail, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { composeMessage } from '../lib/composeMessage';
import type { Department } from '../types/api';
import { CopyButton } from './CopyButton';
import { Alert } from './ui/alert';
import { Button, buttonStyles } from './ui/button';
import { Field, Input, Textarea } from './ui/field';

interface MessageComposerProps {
  department: Department;
  categoryLabel: string;
  requestId?: string;
}

export function MessageComposer({ department, categoryLabel, requestId }: MessageComposerProps) {
  const initial = useMemo(
    () => composeMessage({ department, categoryLabel, requestId }),
    [department, categoryLabel, requestId],
  );
  const [subject, setSubject] = useState(initial.subject);
  const [body, setBody] = useState(initial.body);
  const [edited, setEdited] = useState(false);

  useEffect(() => {
    setSubject(initial.subject);
    setBody(initial.body);
    setEdited(false);
  }, [initial]);

  const verifiedContact = department.verificationStatus === 'VERIFIED' && Boolean(department.contactEmail);
  const mailto = verifiedContact
    ? `mailto:${department.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    : undefined;
  const fullMessage = `${subject}\n\n${body}`;

  return (
    <section aria-labelledby="composer-heading" className="rounded-lg border border-line bg-white">
      <div className="border-b border-line px-5 py-4">
        <h2 id="composer-heading" className="text-lg">
          Help me say it
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-600">
          A first message for {department.name}. It stays generic: change every line until it sounds like you. Send it
          from your own email, so the department can reply to you.
        </p>
      </div>

      <div className="space-y-4 px-5 py-5">
        <Field id="composer-subject" label="Subject">
          <Input
            id="composer-subject"
            value={subject}
            onChange={(event) => {
              setSubject(event.target.value);
              setEdited(true);
            }}
            maxLength={120}
          />
        </Field>

        <Field
          id="composer-body"
          label="Message"
          hint={edited ? 'Edited by you. Nothing has been sent.' : 'Auto-prepared from your check-in. Nothing has been sent.'}
        >
          <Textarea
            id="composer-body"
            value={body}
            onChange={(event) => {
              setBody(event.target.value);
              setEdited(true);
            }}
            rows={12}
            maxLength={4000}
            className="font-sans text-[13.5px]"
          />
        </Field>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton value={fullMessage} label="Copy message" variant="primary" size="md" />
          {mailto ? (
            <a href={mailto} className={buttonStyles({ variant: 'outline', size: 'md' })}>
              <Mail className="h-4 w-4" aria-hidden="true" /> Open in email app
            </a>
          ) : (
            <Button variant="outline" size="md" disabled title="Available only when the university verifies the email address">
              <Mail className="h-4 w-4" aria-hidden="true" /> Email link not available
            </Button>
          )}
          <Button
            variant="ghost"
            size="md"
            onClick={() => {
              setSubject(initial.subject);
              setBody(initial.body);
              setEdited(false);
            }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset
          </Button>
        </div>

        <Alert tone="info">
          <strong className="font-medium">You stay in control.</strong> StudEase never sends email. The
          message is created in your browser; copy it, or open your own email app. Your name and student number
          identify you to the department; leave them out if you want to stay anonymous. Do not include details
          you do not want stored in your mailbox.
        </Alert>

        {!verifiedContact ? (
          <p className="text-xs leading-relaxed text-ink-400">
            The email address for this department is a placeholder in the demonstration catalogue, so the
            email link stays off until the university verifies it. You can still copy the message and send it
            through the channel your university publishes.
          </p>
        ) : null}
      </div>
    </section>
  );
}
