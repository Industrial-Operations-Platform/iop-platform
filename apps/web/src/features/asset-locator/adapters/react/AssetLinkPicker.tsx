import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Actions, Alert, Button, Dialog, Field, Input } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { LocatorApplication } from '../../application/locator';
import type { Asset, SearchResults } from '../../domain/models';

const visibleLimit = 8;
const assetLabel = (asset: Asset) => `${asset.code} — ${asset.name}`;
interface Registration {
  newKey: () => string;
  register: (code: string, key: string) => Promise<Asset>;
}
interface RegistrationRequest {
  code: string;
  key: string;
  register: Registration['register'];
}

/** A link changes only after an exact choice or explicitly confirmed registration. */
export function AssetLinkPicker({ application, value, asset, change, registration }: {
  application: Pick<LocatorApplication, 'search'>;
  value: string;
  asset?: Asset;
  change: (asset: Asset | null) => void;
  registration?: Registration;
}) {
  const id = useId(), root = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(''), [open, setOpen] = useState(false), [active, setActive] = useState(-1);
  const [result, setResult] = useState<SearchResults>(), [loading, setLoading] = useState(false), [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<RegistrationRequest>(), [creating, setCreating] = useState(false), [registrationError, setRegistrationError] = useState('');
  const request = useRef<RegistrationRequest | undefined>(undefined), submitting = useRef(false), mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    if (!open || !root.current) return;
    const inspector = root.current.closest<HTMLElement>('.locator-inspector-body');
    if (inspector) inspector.scrollTop += root.current.getBoundingClientRect().top - inspector.getBoundingClientRect().top;
  }, [open]);
  useEffect(() => {
    if (!open) return;
    let current = true;
    setResult(undefined); setLoading(true); setError(''); setActive(-1);
    const timer = setTimeout(() => {
      application.search(query.trim()).then(page => { if (current) setResult(page); })
        .catch(() => { if (current) setError(t('Registered asset suggestions could not be loaded. Try typing again.')); })
        .finally(() => { if (current) setLoading(false); });
    }, 200);
    return () => { current = false; clearTimeout(timer); };
  }, [application, query, open]);
  useEffect(() => { list.current?.children[active]?.scrollIntoView?.({ block: 'nearest' }); }, [active]);
  const choices = result?.results.slice(0, visibleLimit).map(item => item.asset) ?? [];
  const choose = (choice: Asset) => { input.current?.focus(); change(choice); setQuery(choice.code); setOpen(false); setActive(-1); };
  const canRegister = !!registration && !!query.trim() && !!result && result.total === 0 && !loading && !error;
  const askToRegister = () => {
    if (!registration || !canRegister) return;
    const code = query.trim();
    if (request.current?.code !== code) request.current = { code, key: registration.newKey(), register: registration.register };
    setRegistrationError(''); setConfirmation(request.current);
  };
  const confirmRegistration = async () => {
    if (!confirmation || submitting.current) return;
    submitting.current = true; setCreating(true); setRegistrationError('');
    try {
      const saved = await confirmation.register(confirmation.code, confirmation.key);
      if (!mounted.current) return;
      request.current = undefined; setConfirmation(undefined); choose(saved);
    } catch (exception) {
      if (mounted.current) setRegistrationError(exception instanceof Error ? exception.message : 'Asset registration failed. Retry or search for the code again.');
    } finally {
      submitting.current = false;
      if (mounted.current) setCreating(false);
    }
  };
  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') { event.preventDefault(); setOpen(false); setActive(-1); }
    else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); setOpen(true);
      if (choices.length) setActive(index => event.key === 'ArrowDown' ? (index + 1) % choices.length : (index <= 0 ? choices.length : index) - 1);
    } else if (open && event.key === 'Enter' && active >= 0 && choices[active]) {
      event.preventDefault(); choose(choices[active]);
    }
  };
  return <div ref={root} className="locator-asset-picker locator-fields" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { setOpen(false); setActive(-1); } }}>
    <Field>{t('Registered asset link')}<Input ref={input} role="combobox" aria-autocomplete="list" aria-expanded={open}
      aria-controls={id + '-options'} aria-describedby={id + '-hint'} aria-activedescendant={open && active >= 0 && choices[active] ? `${id}-${active}` : undefined}
      value={query} maxLength={160} autoComplete="off" placeholder={t('Type an equipment code or name')}
      onFocus={() => setOpen(true)} onKeyDown={keyDown} onChange={event => { setQuery(event.target.value); setOpen(true); setActive(-1); setResult(undefined); }}/></Field>
    <p id={id + '-hint'} className="locator-muted">{t('Choose a suggestion to link it. Typing keeps the current link unchanged.')}</p>
    {open && <>
      <div ref={list} id={id + '-options'} role="listbox" aria-label={t('Registered asset suggestions')} aria-busy={loading} className="locator-asset-options">
        {choices.map((choice, index) => <Button key={choice.id} id={`${id}-${index}`} role="option" aria-selected={choice.id === value} tabIndex={-1}
          variant={active === index ? 'primary' : 'secondary'} onMouseDown={event => event.preventDefault()} onClick={() => choose(choice)}>{assetLabel(choice)}</Button>)}
      </div>
      <p role="status" className="locator-muted">{loading ? t('Searching registered assets…') : error ? '' : !choices.length ? t('No registered assets match. Try another code or name.') : result && result.total > visibleLimit ? t('Showing the first 8 suggestions. Keep typing to narrow the matches.') : t('Choose a registered asset from the suggestions.')}</p>
      {error && <Alert>{error}</Alert>}
      {canRegister && <Actions><Button variant="secondary" onClick={askToRegister}>{t('Register and link asset')}</Button></Actions>}
    </>}
    <p className="locator-asset-current">{t('Linked asset: ')}{value ? asset ? assetLabel(asset) : value : t('Unlinked schematic component')}</p>
    {value && <Actions><Button variant="text" onClick={() => { change(null); setQuery(''); setOpen(false); }}>{t('Unlink asset')}</Button></Actions>}
    {confirmation && <Dialog title={t('Register missing asset?')} busy={creating} onClose={() => setConfirmation(undefined)}>
      <p>{t('Register equipment code {0} and link it to this component?', [confirmation.code])}</p>
      <p>{t('The asset will be saved immediately as unverified. Save the scene afterwards to keep the link. Physical placement remains provisional.')}</p>
      {registrationError && <Alert>{t(registrationError)}</Alert>}
      <Actions>
        <Button variant="secondary" disabled={creating} onClick={() => setConfirmation(undefined)}>{t('Cancel')}</Button>
        <Button disabled={creating} onClick={() => void confirmRegistration()}>{t(creating ? 'Registering asset…' : 'Confirm registration')}</Button>
      </Actions>
    </Dialog>}
  </div>;
}
