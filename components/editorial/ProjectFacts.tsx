import styles from './project-facts.module.css';

export default function ProjectFacts({ fields }: { fields: ReadonlyArray<readonly [string, string]> }) {
  return (
    <dl id="project-facts" className={styles.facts}>
      {fields.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
