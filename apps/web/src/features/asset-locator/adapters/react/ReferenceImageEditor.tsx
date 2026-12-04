import { useEffect, useRef, useState } from 'react';
import { ActionIcon, Actions, Alert, Field, IconButton, Input, Select } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { LocatorApplication } from '../../application/locator';
import type { Reference } from '../../domain/models';
import { referenceUrl } from '../http/gateway';

export function ReferenceImageEditor({ application, references, value, group, canUpload, visible, pending, busy, imported, apply }: {
  application: LocatorApplication; references: Reference[]; value: string; group: string;
  canUpload: boolean; visible: boolean; pending: boolean; busy: (value: boolean) => void;
  imported: (reference: Reference) => void; apply: (referenceId: string, keepComponents: boolean) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null), alive = useRef(true), visit = useRef(0);
  const [candidate, setCandidate] = useState(value), [keep, setKeep] = useState(true), [file, setFile] = useState<File>();
  const [name, setName] = useState(''), [preview, setPreview] = useState(''), [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  useEffect(() => { setCandidate(value); }, [value]);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const cancel = () => { visit.current++; setFile(undefined); setName(''); setCandidate(value); setError(''); };
  const upload = async () => {
    if (!file || pending || !canUpload) return;
    if (!name.trim() || name.length > 160) { setError(t('Enter an image name with at most 160 characters.')); return; }
    const token = ++visit.current; busy(true); setUploading(true); setError('');
    try {
      const reference = await application.uploadReference({ name, group, bytes: new Uint8Array(await file.arrayBuffer()) });
      if (alive.current && token === visit.current) { imported(reference); setCandidate(reference.id); setFile(undefined); }
    } catch (error) { if (alive.current && token === visit.current) setError(t(error instanceof Error ? error.message : 'Reference image upload is unavailable.')); }
    finally { if (alive.current) { setUploading(false); busy(false); } }
  };
  const selected = references.find(reference => reference.id === candidate);
  return <div className="locator-fields locator-reference-editor">
    <Field>{t('Private reference')}<Select value={candidate} disabled={pending} onChange={event => { setCandidate(event.target.value); setFile(undefined); setError(''); }}>
      <option value="">{t('No reference — synthetic / manually authored')}</option>
      {references.filter(reference => reference.kind === 'schematic').map(reference => <option key={reference.id} value={reference.id}>{reference.group} / {reference.name}</option>)}
    </Select></Field>
    {visible && (preview || candidate) && <img className="locator-reference-preview" src={preview || referenceUrl(candidate)} alt={t('Reference image preview')}/>}
    {selected && !file && <p className="locator-muted">{selected.width} × {selected.height} px</p>}
    {canUpload && <>
      <Input hidden ref={fileInput} type="file" accept="image/png,.png" aria-label={t('Choose a PNG reference image')} onChange={event => {
        const selected = event.target.files?.[0]; event.target.value = ''; if (!selected) return;
        if (!selected.size || selected.size > 4194304 || (selected.type !== 'image/png' && !/\.png$/i.test(selected.name))) { setFile(undefined); setName(''); setError(t('Choose a valid static PNG up to 4 MiB and 16 megapixels.')); return; }
        setFile(selected); setName(selected.name); setError('');
      }}/>
      <Actions><IconButton label={t('Choose a PNG reference image')} disabled={pending} onClick={() => fileInput.current?.click()}><ActionIcon name="image"/></IconButton>
        {file && <IconButton label={t('Upload reference image')} disabled={pending} onClick={() => void upload()}><ActionIcon name="upload"/></IconButton>}
      </Actions>
      {file && <Field>{t('Image name')}<Input value={name} maxLength={160} disabled={pending} onChange={event => setName(event.target.value)}/></Field>}
      <p className="locator-muted">{t('PNG up to 4 MiB and 16 megapixels. Uploaded images remain in the private reference library.')}</p>
    </>}
    <Field>{t('Components on image replacement')}<Select disabled={pending} value={keep ? 'keep' : 'clear'} onChange={event => setKeep(event.target.value === 'keep')}>
      <option value="keep">{t('Keep components for manual alignment')}</option><option value="clear">{t('Start with an empty model')}</option>
    </Select></Field>
    <p className="locator-muted">{t('Review alignment and scale on the new image. Apply previews the change; save the scene to keep it.')}</p>
    <Actions>
      <IconButton label={t('Apply reference image')} disabled={pending || !!file || candidate === value} onClick={() => apply(candidate, keep)}><ActionIcon name="check"/></IconButton>
      <IconButton label={t('Cancel image preview')} disabled={!file && candidate === value && !error && !pending} onClick={cancel}><ActionIcon name="close"/></IconButton>
    </Actions>
    {error && <Alert>{error}</Alert>}
    {uploading && <p role="status">{t('Uploading reference image…')}</p>}
  </div>;
}
