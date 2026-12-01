import { useState, type FormEvent } from 'react';
import { apiFetch } from '../api/client';
import { messageOf, useLoad } from '../api/useLoad';
import { LoadState } from '../components/LoadState';
import type { Severity } from '../api/types';

const severities: Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const path = '/api/v1/admin/workflow';

interface Workflow {
  version: number;
  definitionJson: string;
}

interface Config {
  ackTimeoutMinutes: Record<Severity, number>;
  maxEscalationLevel: number;
  notifyReporter?: boolean;
}

export function WorkflowAdminPage() {
  const workflow = useLoad<Workflow>(path);
  const [notice, setNotice] = useState('');
  return (
    <section className="card">
      <h1>Incident workflow</h1>
      {notice && <p className="alert alert-ok" role="status">{notice}</p>}
      <LoadState load={workflow} what="workflow">
        {(value) => <WorkflowForm key={value.version} workflow={value} onSaved={(version) => {
          setNotice(`Active policy is version ${version}.`);
          workflow.reload();
        }} reload={workflow.reload} />}
      </LoadState>
    </section>
  );
}

function WorkflowForm({ workflow, onSaved, reload }: {
  workflow: Workflow; onSaved: (version: number) => void; reload: () => void;
}) {
  const [config, setConfig] = useState<Config>(() => JSON.parse(workflow.definitionJson) as Config);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await apiFetch<Workflow>(path, {
        method: 'PUT', body: { expectedVersion: workflow.version, config },
      });
      onSaved(result.version);
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save}>
      <p>Version {workflow.version}. Active incident runs retain their existing policy.</p>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {severities.map((severity) => (
        <div key={severity}>
          <label htmlFor={severity}>{severity} acknowledgement timeout (minutes)</label>
          <input id={severity} type="number" required min={1} max={1440}
            value={Number.isNaN(config.ackTimeoutMinutes[severity]) ? '' : config.ackTimeoutMinutes[severity]}
            onChange={(e) => setConfig({
              ...config, ackTimeoutMinutes: { ...config.ackTimeoutMinutes, [severity]: e.target.valueAsNumber },
            })} />
        </div>
      ))}
      <label htmlFor="escalation-limit">Maximum automatic escalations</label>
      <input id="escalation-limit" type="number" required min={0} max={10}
        value={Number.isNaN(config.maxEscalationLevel) ? '' : config.maxEscalationLevel}
        onChange={(e) => setConfig({ ...config, maxEscalationLevel: e.target.valueAsNumber })} />
      <label htmlFor="notify-reporter">Notify reporters when incidents are acknowledged or resolved</label>
      <input id="notify-reporter" type="checkbox" checked={config.notifyReporter ?? true}
        onChange={(e) => setConfig({ ...config, notifyReporter: e.target.checked })} />
      <div className="row" style={{ marginTop: '1rem' }}>
        <button className="btn" type="submit" disabled={busy}>Save workflow</button>
        <button className="btn btn-secondary" type="button" disabled={busy} onClick={reload}>Reload</button>
      </div>
    </form>
  );
}
