// @ts-nocheck
import React from 'react';
import { useHistory } from 'react-router-dom';
import { useAuthOrganizationId } from '@/hooks/state';
import { useSetupProgress } from './useSetupProgress';

/**
 * "Get set up": a short list at the bottom of the sidebar, never in the way (Benextai Documents' SetupCard, ported).
 * Disappears when every step is done or when the user hides it (remembered per organization).
 * Never a locked door: every step opens its page. A step that normally comes after another only says so.
 */
const hideKey = (orgId) => `bx-setup-hidden:${orgId ?? ''}`;
const readHidden = (orgId) => {
  try {
    return localStorage.getItem(hideKey(orgId)) === '1';
  } catch {
    return false;
  }
};

const Check = () => (
  <svg
    viewBox="0 0 24 24"
    width="9"
    height="9"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const Close = () => (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
  >
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export function SetupCard() {
  const history = useHistory();
  const orgId = useAuthOrganizationId();
  const [hidden, setHidden] = React.useState(() => readHidden(orgId));
  const progress = useSetupProgress({ enabled: !hidden });

  React.useEffect(() => setHidden(readHidden(orgId)), [orgId]);

  if (hidden || !progress.ready || progress.complete) return null;

  const hide = () => {
    setHidden(true);
    try {
      localStorage.setItem(hideKey(orgId), '1');
    } catch {
      /* hidden for this visit only */
    }
  };
  const open = (step) => history.push(step.to);

  return (
    <div className="sidebar__setup" aria-label="Get set up">
      <div className="bx-setup__head">
        <b>Get set up</b>
        <span>
          {progress.doneCount} of {progress.total}
        </span>
        <button
          type="button"
          className="bx-setup__x"
          title="Hide"
          aria-label="Hide this list"
          onClick={hide}
        >
          <Close />
        </button>
      </div>
      <div className="bx-setup__bar">
        <i
          style={{ width: `${(progress.doneCount / progress.total) * 100}%` }}
        />
      </div>
      {progress.steps.map((s) => (
        <button
          key={s.id}
          type="button"
          className={`bx-setup__step${s.done ? ' is-done' : ''}${!s.done && s.blockedBy.length ? ' is-later' : ''}`}
          disabled={s.done}
          title={
            !s.done && s.blockedBy.length
              ? `${s.why} Usually after: ${s.blockedBy[0].label.toLowerCase()}.`
              : s.why
          }
          onClick={() => open(s)}
        >
          <span className="bx-setup__tick">{s.done ? <Check /> : null}</span>
          {s.label}
          {!s.done && s.blockedBy.length > 0 && (
            <small className="bx-setup__after">
              after:{' '}
              {s.blockedBy[0].label.replace(
                /^(Add|Create|Name|Upload) (a |an |your )?/i,
                '',
              )}
            </small>
          )}
        </button>
      ))}
    </div>
  );
}
