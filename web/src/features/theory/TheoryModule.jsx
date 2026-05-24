import { useEffect, useState } from 'react';
import { getTheoryModule } from '../../lib/theory';
import { isBlockCollapsedByDefault, collapseHintForTitle } from '../../lib/blockCollapse';
import { fetchFrameworkProgress, recordFrameworkVisit, setFrameworkLearned } from '../../lib/db';
import { FRAMEWORK_IDS } from '../../lib/theory';
import { ModuleHeader } from '../../components/ModuleHeader';
import { PlaceholderState } from '../../components/PlaceholderState';
import { CoachBox } from '../../components/CoachBox';
import { Collapsible } from '../../components/Collapsible';
import { FrameworkQuiz } from './FrameworkQuiz';
import { useProgress } from '../../hooks/useProgress';

function BlockContent({ block }) {
  if (block.type === 'tree') {
    return (
      <div className="tree">
        {block.nodes.map((node, j) => (
          <div className="tree-node" key={j}>
            <div className={`tree-node-accent${node.accent === 'gold' ? ' tree-node-accent--strong' : ''}`} />
            <div>
              <div className="tree-node-label">{node.label}</div>
              <div className="tree-node-sub">{node.sub}</div>
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (block.type === 'prose') {
    return <div className="card-body prose-block">{block.body}</div>;
  }
  if (block.type === 'list') {
    return (
      <ul className="card-body list-disc">
        {block.items.map((item, k) => (
          <li key={k}>{item}</li>
        ))}
      </ul>
    );
  }
  if (block.type === 'steps') {
    return (
      <ol className="card-body steps-list">
        {block.steps.map((step, k) => (
          <li key={k}>{step}</li>
        ))}
      </ol>
    );
  }
  if (block.type === 'compare') {
    return (
      <div className="compare-grid">
        <div className="compare-col">
          <div className="card-body">{block.left}</div>
        </div>
        <div className="compare-col">
          <div className="card-body">{block.right}</div>
        </div>
      </div>
    );
  }
  if (block.type === 'links') {
    return (
      <ul className="card-body link-list">
        {block.links.map((link, k) => (
          <li key={k}>
            <a href={link.url} target="_blank" rel="noreferrer">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    );
  }
  return null;
}

function TheoryBlocks({ blocks }) {
  if (!blocks?.length) return null;
  return blocks.map((block, i) => {
    const title = block.title ?? 'Section';
    const collapsed = isBlockCollapsedByDefault(block);
    const variant = /mistake|probe|practice prompt|pro tip|walkthrough|hint|scripts/i.test(title)
      ? 'spoiler'
      : 'card';

    return (
      <Collapsible
        key={`${title}-${i}`}
        title={title}
        defaultOpen={!collapsed}
        hint={collapsed ? collapseHintForTitle(title) : undefined}
        variant={variant}
      >
        <BlockContent block={block} />
      </Collapsible>
    );
  });
}

export function TheoryModule({ id }) {
  const content = getTheoryModule(id);
  const { refresh } = useProgress();
  const [learned, setLearned] = useState(false);
  const [saving, setSaving] = useState(false);
  const trackProgress = FRAMEWORK_IDS.includes(id);
  const hasBlocks = content.blocks?.length > 0;
  const isOutline = content.placeholder && hasBlocks;

  useEffect(() => {
    recordFrameworkVisit(id);
    if (!trackProgress) return;
    fetchFrameworkProgress(id).then((row) => {
      if (row) setLearned(row.marked_learned);
    });
  }, [id, trackProgress]);

  const toggleLearned = async () => {
    if (!trackProgress) return;
    setSaving(true);
    const next = !learned;
    try {
      await setFrameworkLearned(id, next);
      setLearned(next);
      refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  if (!hasBlocks) {
    return (
      <div className="theory-page">
        <ModuleHeader tag={content.tag} title={content.title} subtitle={content.subtitle} />
        <PlaceholderState
          title="Content not added yet"
          message="This module is wired in the app — add a JSON file when you're ready."
          hint={`content/theory/${id}.json`}
        />
        <Collapsible title="Ask the Coach" defaultOpen variant="plain">
          <CoachBox
            buildUserPrompt={(q) =>
              `I'm preparing for MBB interviews and studying ${content.title}. My question: ${q}`
            }
          />
        </Collapsible>
      </div>
    );
  }

  return (
    <div className="theory-page">
      <ModuleHeader tag={content.tag} title={content.title} subtitle={content.subtitle} />
      {isOutline && (
        <div className="outline-banner">Outline — expand with your own notes in content/theory/{id}.json</div>
      )}
      {trackProgress && (
        <button
          type="button"
          className={`mark-learned ${learned ? 'mark-learned--on' : ''}`}
          onClick={toggleLearned}
          disabled={saving}
        >
          {learned ? '✓ Marked as learned' : '○ Mark as learned'}
        </button>
      )}
      <TheoryBlocks blocks={content.blocks} />
      <FrameworkQuiz key={id} moduleId={id} />
      <Collapsible title="Ask the Coach" defaultOpen variant="plain" className="coach-collapse">
        <CoachBox
          buildUserPrompt={(q) =>
            `I'm studying ${content.title} for MBB consulting interviews. My question: ${q}`
          }
        />
      </Collapsible>
    </div>
  );
}
