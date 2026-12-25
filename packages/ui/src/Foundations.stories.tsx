import styles from "./Foundations.module.css";

export default { title: "Foundations/Tokens" };

const colours = [
  "steel",
  "trough",
  "ink",
  "surface",
  "grain",
  "task",
  "bug",
  "story",
  "muted",
  "line",
  "border",
  "focus",
];
const sizes = ["page", "name", "column", "body", "small"];
const spacing = [1, 2, 3, 4, 5, 6, 8];

export function Colours() {
  return (
    <div className={styles.samples}>
      {colours.map((name) => (
        <div key={name}>
          <span className={styles[name]} />
          {name}
        </div>
      ))}
    </div>
  );
}

export function Typography() {
  return (
    <div className={styles.samples}>
      {sizes.map((size) => (
        <div key={size} className={styles[size]}>
          Hopper — {size}
        </div>
      ))}
    </div>
  );
}

export function Spacing() {
  return (
    <div className={styles.samples}>
      {spacing.map((step) => (
        <div key={step}>
          <span className={styles[`step${step}`]} />
          space-{step}
        </div>
      ))}
    </div>
  );
}
