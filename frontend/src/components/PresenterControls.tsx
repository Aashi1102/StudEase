import { KeyRound } from 'lucide-react';
import { useState } from 'react';
import { usePresenterKey } from '../context/PresenterKeyContext';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';
import { Field, Input } from './ui/field';

export function PresenterControls({ label = 'Presenter key' }: { label?: string }) {
  const { presenterKey, setPresenterKey, active } = usePresenterKey();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(presenterKey ?? '');

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setDraft(presenterKey ?? '');
          setOpen(true);
        }}
        className="inline-flex items-center gap-1.5 text-xs text-ink-400 underline decoration-line underline-offset-2 hover:text-ink-600"
      >
        <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
        {active ? 'Presentation mode on' : label}
      </button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Presentation controls"
        description="For the live demonstration only. With a valid presenter key, new requests are marked as synthetic, and you can move their status through the five stages."
      >
        <div className="space-y-4">
          <Field
            id="presenter-key"
            label="Presenter key"
            hint="This key is set by the university in the backend environment. It is kept in this browser session only."
          >
            <Input
              id="presenter-key"
              type="password"
              autoComplete="off"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Enter the demonstration key"
            />
          </Field>

          <p className="text-xs leading-relaxed text-ink-400">
            Do not use presentation mode for a real student request. Status changes made here are labelled
            as demonstrations; they are not departmental responses.
          </p>

          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => {
                setPresenterKey(draft);
                setOpen(false);
              }}
            >
              Save key
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setPresenterKey(null);
                setDraft('');
                setOpen(false);
              }}
            >
              Turn off
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
